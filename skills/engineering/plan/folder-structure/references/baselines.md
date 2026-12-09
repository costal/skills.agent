# Baselines

A baseline is the established structure a workspace already follows. Its kinds and names are the first authority.
The standard kinds (standard-kinds.md) fill only the gaps the baseline leaves. A baseline names kinds; it never
moves a module away from its only consumer (placement.md).

## Finding the baseline

Read the workspace's `package.json` dependencies, its config files and its tree. A workspace can follow several
baselines, one per concern. For example, an Ink CLI built on Effect follows the Ink CLI baseline for its UI and the
Effect baseline for its services.

| Signal | Baseline | Read |
| ------ | -------- | ---- |
| a `workspaces` field in the root `package.json`; folders called `packages/` or `apps/` | Bun/pnpm workspaces, Turborepo | [baselines/monorepo.md](baselines/monorepo.md) |
| `next` in dependencies; `next.config.*`; an `app/` or `pages/` folder | Next.js | [baselines/nextjs.md](baselines/nextjs.md) |
| `ink` in dependencies | Ink CLI | [baselines/ink-cli.md](baselines/ink-cli.md) |
| `@oclif/core` in dependencies; an `oclif` field in `package.json` | oclif CLI | [baselines/oclif.md](baselines/oclif.md) |
| `effect` in dependencies: services, layers, `effect/cli`, HttpApi, the SQL migrator | Effect | [baselines/effect.md](baselines/effect.md) |

## When the tree already departs from its baseline

- Record each departure as a debt.
- Move toward the baseline in the change that touches that code.
- Never copy a departure into new code.

## When no baseline matches

Use standard-kinds.md, and say in the change that no baseline applied.
