# Baseline: workspaces monorepo

| Folder | Holds | Source |
| ------ | ----- | ------ |
| `packages/*` | every workspace package; the default glob | [Bun](https://bun.sh/docs/install/workspaces), [pnpm](https://pnpm.io/workspaces) |
| `apps/` + `packages/` | "`apps/` for applications and services and `packages/` for everything else" | [Turborepo](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository) |
| `packages/<group>/*` | grouping folders are allowed, but `**` globs are not | Turborepo, same page |

Each workspace then follows the baseline of what it is: a Next.js app, an Ink CLI, an Effect service, and so on.
