# Baseline: workspaces monorepo

| Example | What affects placement | Source |
| ------- | ---------------------- | ------ |
| `packages/*` | An example membership glob. Check the root `workspaces` declaration for Bun or `pnpm-workspace.yaml` for pnpm, including any exclusions. | [Bun](https://bun.sh/docs/install/workspaces), [pnpm](https://pnpm.io/workspaces) |
| `apps/` + `packages/` | Turborepo recommends this split for deployables versus libraries and tooling. The names themselves do not establish package membership. | [Turborepo](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository) |
| `packages/<group>/*` | Turborepo supports grouping when the globs cover the member packages and the group is not itself a package. A package nested inside another is unsupported. | Turborepo, same page |

For a new package, the path must be discoverable under the active configuration. For a file
inside an existing package, its entry points, consumers and internal layout matter instead.
