# Contributing

## Adding an authored skill

Use `skills/<domain>/<stage>/<name>/SKILL.md`. Each domain has its own ordered list of stages in [skills/lifecycles.yml](skills/lifecycles.yml). When adding a domain, list its stages in lifecycle order and create the corresponding folders.

1. Pick the **earliest stage in the domain's lifecycle where the skill applies**. The initial engineering lifecycle is `plan → implement → process`. For example, a design-review skill used during both planning and implementation belongs only at `skills/engineering/plan/design-review/SKILL.md`.
2. Give the skill a name unique across the repository: the CLI installs by name, regardless of domain or stage. Use a lowercase name of at most 64 characters, with words separated by single hyphens. The directory and frontmatter names must match.
3. Start the file with YAML frontmatter containing `name` and `description`. Describe what the skill does and when to use it; put the instructions below the frontmatter. Keep any scripts, references, or assets it needs in the same skill directory.
4. Run `npx skills add . --list` to check local discovery before pushing.

Evaluation assets under a skill's `evals/` folder are git-ignored: they stay local and are not shipped with the skill.

## Third-party catalog

Add an upstream link and a named install command to [THIRD_PARTY.md](THIRD_PARTY.md). Run the command in the project that will use the skill; use `npx skills update` there to refresh installed copies. CI checks the catalog weekly. If upstream drops a skill, update the entry to a verified successor or remove it.
