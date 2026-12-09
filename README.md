# skills.agent

A personal collection of agent skills by [costal](https://github.com/costal). Authored skills live in `skills/`. The [third-party catalog](THIRD_PARTY.md) records skills I've used, with commands to install maintained versions from their authors.

## Install an authored skill

The authored collection is currently empty. Once the first skill is on the public default branch, list what's available, then install by name:

```sh
npx skills add costal/skills.agent --list
npx skills add costal/skills.agent --skill <name>
```

Replace `<name>` with a listed skill. [skills.sh](https://skills.sh/docs/faq) indexes skills through CLI installs with telemetry enabled; there is no separate registry upload.

## Add an authored skill

Use `skills/<domain>/<stage>/<name>/SKILL.md`. Each domain has its own ordered list of stages in [skills/lifecycles.yml](skills/lifecycles.yml). When adding a domain, list its stages in lifecycle order and create the corresponding folders.

1. Pick the **earliest stage in the domain's lifecycle where the skill applies**. The initial engineering lifecycle is `plan → implement → process`. For example, a design-review skill used during both planning and implementation belongs only at `skills/engineering/plan/design-review/SKILL.md`.
2. Give the skill a name unique across the repository: the CLI installs by name, regardless of domain or stage. Use a lowercase name of at most 64 characters, with words separated by single hyphens. The directory and frontmatter names must match.
3. Start the file with YAML frontmatter containing `name` and `description`. Describe what the skill does and when to use it; put the instructions below the frontmatter. Keep any scripts, references, or assets it needs in the same skill directory.
4. Run `npx skills add . --list` to check local discovery before pushing. When adding the first skill, replace the empty-collection note above with its name and install command.

## Save a third-party skill

Add its upstream link and a named install command to [THIRD_PARTY.md](THIRD_PARTY.md). Run the command in the project that will use the skill; use `npx skills update` there to refresh installed copies. CI checks the catalog weekly. If upstream drops a skill, update the entry to a verified successor or remove it.
