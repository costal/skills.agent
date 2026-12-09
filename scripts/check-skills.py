"""Check authored metadata and resolve the catalog's install commands without installing."""

import os
import re
import subprocess
from collections import defaultdict
from pathlib import Path

import yaml


def listed_skills(source):
    # --list and --json are mutually exclusive in this CLI version.
    result = subprocess.run(
        ["npx", "--yes", "skills@1.10.1", "add", source, "--list"],
        env={**os.environ, "NO_COLOR": "1"},
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    if result.returncode:
        raise SystemExit(f"Could not list {source}:\n{result.stdout}")
    output = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", result.stdout)
    return set(re.findall(r"^│    (\S+) *$", output, re.MULTILINE))


def check_folders(parent, declared):
    actual = {path.name for path in parent.iterdir() if path.is_dir()}
    if actual != set(declared):
        raise SystemExit(f"{parent}: lifecycles.yml declares {sorted(declared)}, found {sorted(actual)}")


def authored_directories():
    root = Path("skills")
    lifecycles = yaml.safe_load((root / "lifecycles.yml").read_text())
    if not isinstance(lifecycles, dict):
        raise SystemExit("skills/lifecycles.yml: expected a mapping of domains to stage lists")
    check_folders(root, lifecycles)
    for domain, stages in lifecycles.items():
        if not isinstance(stages, list) or not stages or not all(isinstance(s, str) for s in stages):
            raise SystemExit(f"{domain}: expected an ordered list of stage names")
        if len(set(stages)) != len(stages):
            raise SystemExit(f"{domain}: lifecycle contains duplicate stages")
        check_folders(root / domain, stages)
        for stage in stages:
            yield from (path for path in (root / domain / stage).iterdir() if path.is_dir())


def check_authored():
    directories = set(authored_directories())
    for file in Path(".").rglob("SKILL.md"):
        if file.parent not in directories:
            raise SystemExit(f"{file}: published definitions belong in skills/<domain>/<stage>/<name>/")
    expected = set()
    for directory in sorted(directories):
        name = directory.name
        if name in expected:
            raise SystemExit(f"{directory}: skill name {name!r} must be unique across domains and stages")
        if len(name) > 64 or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
            raise SystemExit(f"{directory}: invalid skill name")
        file = directory / "SKILL.md"
        if not file.is_file():
            raise SystemExit(f"{file}: missing skill definition")
        match = re.match(r"\A---\n(.*?)\n---(?:\n|$)", file.read_text(), re.DOTALL)
        metadata = yaml.safe_load(match[1]) if match else None
        if not isinstance(metadata, dict) or metadata.get("name") != name:
            raise SystemExit(f"{file}: frontmatter name must match {name!r}")
        description = metadata.get("description")
        if not isinstance(description, str) or not description.strip() or len(description) > 1024:
            raise SystemExit(f"{file}: description must contain 1 to 1024 characters")
        expected.add(name)
    if expected:
        found = listed_skills(".")
        if found != expected:
            raise SystemExit(f"CLI discovery mismatch: expected {sorted(expected)}, got {sorted(found)}")
    print(f"Authored skills: {len(expected)}")


def check_catalog():
    catalog = Path("THIRD_PARTY.md").read_text()
    sources = defaultdict(set)
    for row in catalog.splitlines():
        if not row.startswith("|") or row.startswith(("| Upstream skill |", "| ---")):
            continue
        command = re.search(r"`npx skills add ([\w.-]+/[\w.-]+) --skill ([a-z0-9 -]+)`", row)
        if not command:
            raise SystemExit(f"Missing named upstream install command: {row}")
        sources[command[1]].update(command[2].split())
    for source, expected in sources.items():
        missing = expected - listed_skills(source)
        if missing:
            raise SystemExit(f"{source} no longer lists: {', '.join(sorted(missing))}")
        print(f"{source}: verified {', '.join(sorted(expected))}")


if __name__ == "__main__":
    check_authored()
    check_catalog()
