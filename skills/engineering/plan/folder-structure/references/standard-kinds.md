# Examples of folder roles

Use these examples when a proposed name or grouping is ambiguous. Compare what the
source groups, who uses it and whether the path does anything. A command loader can
give a filename public meaning; a CLI template can suggest a convenient layout; an
architecture pattern can explain a dependency without naming any directory at all.

The roles below are examples, not a list every module must fit. A local name can be
more precise: if `inputs/` contains question builders consumed by commands, the fact
that another project's inputs render widgets is no reason to move it into the UI.

## Workspaces

| Example | Where it helps | Source |
| ------- | -------------- | ------ |
| `packages/` | A root directory grouping workspace packages. The configured membership patterns determine which paths qualify. | [Bun](https://bun.sh/docs/install/workspaces), [pnpm](https://pnpm.io/workspaces) |
| `apps/` | A convention for distinguishing deployable apps and services from packages they consume. | [Turborepo](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository), [Nx](https://nx.dev/concepts/decisions/folder-structure) |
| Contracts package | API definitions that clients and a server need to import independently. The dependency boundary gives the split a purpose. | [Effect HttpApi](https://github.com/Effect-TS/effect/tree/main/ai-docs/src/51_http-server) |

## Command lines

| Example | Where it helps | Source |
| ------- | -------------- | ------ |
| Command modules | oclif's file-based discovery can map topic subdirectories to command IDs. Other CLIs group commands, e.g. `pkg/cmd` in gh, without implying the same discovery behavior. | [oclif](https://oclif.io/docs/topics), [gh](https://github.com/cli/cli/tree/trunk/pkg/cmd), [Shopify CLI](https://github.com/Shopify/cli/tree/main/packages/app/src/cli), Gemini CLI, Vercel CLI |
| `bin/` | The oclif template groups launchers at the package root; the declared executable path is what callers rely on. | [oclif template](https://github.com/oclif/hello-world) |
| `prompts/` | Shopify groups interactive question sequences under `src/cli/`, beside command and service modules. | [Shopify CLI](https://github.com/Shopify/cli/tree/main/packages/app/src/cli/prompts) |
| `prompter/` | gh groups a question interface, question kinds, implementations and a mock under `internal/`. This is useful when commands need to ask questions independently of how answers are collected. | [gh](https://github.com/cli/cli/tree/trunk/internal/prompter) |

## UI components

| Example | Where it helps | Source |
| ------- | -------------- | ------ |
| `components/` | Reusable components live at different scopes: the library in Ink, the CLI's UI in Gemini, the app in bulletproof-react. | [Ink](https://github.com/vadimdemedes/ink/tree/master/src), [Gemini CLI](https://github.com/google-gemini/gemini-cli/tree/main/packages/cli/src/ui), [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) |
| `components/ui/`, `components/views/` | bulletproof-react groups primitives under `ui/`; Gemini groups composed listings under `views/` beside `shared/`. These are two projects' choices. | [bulletproof-react](https://github.com/alan2207/bulletproof-react/tree/master/apps/react-vite/src/components), [Gemini CLI](https://github.com/google-gemini/gemini-cli/tree/main/packages/cli/src/ui/components) |
| Pages | Atomic Design describes a level of UI composition. It does not prescribe a `pages/` directory; a router may assign that name separate behavior. | [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/) |
| Input widgets | @inkjs/ui groups each widget with its state hook; Shopify keeps input components flat among other widgets. Both keep rendering concerns within the UI. | [@inkjs/ui](https://github.com/vadimdemedes/ink-ui/tree/main/source/components), [Shopify cli-kit](https://github.com/Shopify/cli/tree/main/packages/cli-kit/src/private/node/ui/components) |
| `hooks/`, `contexts/` | Shared hooks or contexts can sit beside components when several widgets consume them. | [Ink](https://github.com/vadimdemedes/ink/tree/master/src), Gemini CLI, Shopify cli-kit, bulletproof-react |

## Services and domain architecture

| Example | Where it helps | Source |
| ------- | -------------- | ------ |
| Handlers | Effect fixtures group HTTP implementations under `server/`; Gatsby CLI has `src/handlers/`. Both answer incoming work. | [Effect fixtures](https://github.com/Effect-TS/effect/tree/main/ai-docs/src/51_http-server/fixtures), [Gatsby CLI](https://github.com/gatsbyjs/gatsby/tree/master/packages/gatsby-cli/src) |
| `jobs/` | Rails generates background job classes in `app/jobs/`. The example applies to work dispatched to a job runner. | [Rails Active Job](https://guides.rubyonrails.org/active_job_basics.html) |
| Feature folders | bulletproof-react groups code by feature in `src/features/`. Nest feature modules and Nx scope libraries also group related behavior, with different rules for imports and exports. | [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md), [Nest](https://docs.nestjs.com/modules), Nx |
| Ports and adapters | A port describes an interaction; an adapter connects a UI or external system to it. The dependency direction matters, regardless of whether implementations live in `adapters/`. | [Cockburn](https://alistair.cockburn.us/hexagonal-architecture/) |
| Domain modules | Business concepts that belong together can take their name from the project's language, such as billing or order processing. | Evans, *DDD Reference*, “Modules” |

## Persistence

| Example | Where it helps | Source |
| ------- | -------------- | ------ |
| `migrations/` | Stores ordered schema changes. Discovery and ordering depend on the active tool: for example, Effect's `fromGlob` parses numbered filenames from the supplied glob entries. | [Effect Migrator](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/sql/Migrator.ts), [Prisma](https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate/migration-histories), Rails, Kysely |
| Repositories | The pattern exposes a collection-like interface for domain objects. If callers enqueue and dequeue work, `queue` may describe the module better even when both implementations use the same database. | [Fowler](https://martinfowler.com/eaaCatalog/repository.html), Evans |

## Tests, docs and shared code

| Example | Where it helps | Source |
| ------- | -------------- | ------ |
| `*.test.ts` | A test filename a runner can discover beside the module under test. Check the project's discovery patterns before moving or renaming it. | [Bun](https://bun.sh/docs/test/discovery), Vitest, Jest |
| `testing/`, `test-utils/` | Test helpers and mocks shared by test suites. Actual importers show whether a helper is test-only. | bulletproof-react, Shopify cli-kit |
| `fixtures/` | Sample inputs or implementations used by tests and examples. A fixture consumed by one suite can stay with it. | Rails, [Ink](https://github.com/vadimdemedes/ink/tree/master/test), Effect |
| `lib/` | In bulletproof-react this holds libraries preconfigured for the app; elsewhere the same name can mean something different. | [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) |
| `docs/`, `docs/adr/` | Repositories can keep numbered architecture decision records with other documentation. If an ADR tool is configured, its target directory matters to creation and lookup. | [Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions), [adr-tools](https://github.com/npryce/adr-tools), [MADR](https://adr.github.io/madr/) |

Other roles may have no useful analogue here. For evals, OpenAI Evals' `registry/`
is an example specific to that tool; a promptfoo project can locate cases through its
own configuration. For a project's `knowledge/` folder, what reads the material and
how it is maintained may explain the name better than any external source.
