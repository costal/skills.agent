# Baselines

A baseline is a layout the project already relies on. It may apply to just one concern.
For example, a workspace glob selects package directories; it says nothing about
where that package keeps its UI. These notes cover cases where a path decision turns on a
particular tool or convention.

| Local evidence | Relevant question |
| -------------- | ----------------- |
| Root workspace declarations (`workspaces` or `pnpm-workspace.yaml`) | [Will the package manager discover this package?](baselines/monorepo.md) |
| An active Next.js `app/` or `pages/` tree | [Will this path create or change a route?](baselines/nextjs.md) |
| Code rendering terminal UI with Ink | [How do comparable projects group widgets and their state?](baselines/ink-cli.md) |
| oclif command discovery or hook registration | [Will the CLI still find this command or hook?](baselines/oclif.md) |
| An Effect service, HttpApi definition or SQL migration loader | [What do consumers import, and which paths does the loader read?](baselines/effect.md) |

Distinguish a path a tool reads from a tree its generator happens to produce. Moving a
discovered file can change behavior; departing from a template may do nothing at all.
A dependency indicates which examples might apply. Its presence alone does not establish
how the project uses it.

Without a manifest, scripts, imports, registration code, nearby files or a project decision
can still establish a constraint or convention. Mixed strategies can be deliberate: a CLI
can discover commands by path while composing its UI by feature. Use the evidence for the
affected part. If there is no matching baseline, the module's purpose, consumers and local
vocabulary are enough to propose a home. [Examples of folder roles](standard-kinds.md)
can help when comparing alternatives.
