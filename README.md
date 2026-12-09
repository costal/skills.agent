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

1. Create `skills/<name>/SKILL.md`. Use a lowercase name of at most 64 characters, with words separated by single hyphens. The directory and frontmatter names must match.
2. Start the file with YAML frontmatter containing `name` and `description`. Describe what the skill does and when to use it; put the instructions below the frontmatter. Keep any scripts, references, or assets it needs in the same skill directory.
3. Run `npx skills add . --list` to check local discovery before pushing. When adding the first skill, replace the empty-collection note above with its name and install command.

## Save a third-party skill

Add its upstream link and a named install command to [THIRD_PARTY.md](THIRD_PARTY.md). Run the command in the project that will use the skill; use `npx skills update` there to refresh installed copies. CI checks the catalog weekly. If upstream drops a skill, update the entry to a verified successor or remove it.
