# Standard folder kinds

The established kinds a folder can be, across baselines: what each holds, and where its sources put it. Read this
for whatever the workspace's baseline (baselines.md) leaves open; the baseline comes first.

**Contents**
1. How to apply a reference
2. Workspaces
3. Command lines
4. UI components
5. Services and domain architecture
6. Persistence
7. Tests, docs and shared code
8. Where no standard exists

## 1. How to apply a reference

A reference fits only when **both** of these match:
- **What the folder holds:** the same kind of module the source puts there.
- **Where it sits:** the same place the source puts it, i.e. the same kind of workspace and the same level.

When several references fit, use the most applicable one:
1. the workspace's baseline (baselines.md) over a general reference;
2. then the closest match in both contents and placement;
3. then the most widely shared standing (W over 1 over concept).

If they still tie, or a reference pulls against a rule, the design principles decide (principles.md).

A name that collides with a standard kind's meaning (for example `inputs/` for functions, when "input widgets"
means UI components) is less applicable than an honest coined name.

A name borrowed for other contents, or used somewhere else, is a coined kind wearing a familiar name. It misleads
the reader, so treat it as coined and say why.

The **Standing** column says how far to trust a name:
- **W:** widely shared across several sources.
- **1:** one framework's or project's convention. It is still a precedent, but cite it.
- **concept:** the source names the idea, not a folder. The folder name is a community habit.

## 2. Workspaces

| Kind | Holds | Where the source applies it | Standing | Source |
| ---- | ----- | --------------------------- | -------- | ------ |
| `packages/` | workspace libraries | the repository root, one folder per package | W | [Bun](https://bun.sh/docs/install/workspaces), [pnpm](https://pnpm.io/workspaces) |
| `apps/` | deployables: applications and services | the repository root, beside `packages/` | W | [Turborepo](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository), [Nx](https://nx.dev/concepts/decisions/folder-structure) |
| a contracts package | the API definitions that a server and its clients both import | its own workspace package, apart from the server | 1 (the stack's own) | [Effect HttpApi](https://github.com/Effect-TS/effect/tree/main/ai-docs/src/51_http-server) |

## 3. Command lines

| Kind | Holds | Where the source applies it | Standing | Source |
| ---- | ----- | --------------------------- | -------- | ------ |
| `commands/` | one module per command; topics as subfolders, one or two deep | a CLI app's `src/` | W | [oclif](https://oclif.io/docs/topics), [gh `pkg/cmd`](https://github.com/cli/cli/tree/trunk/pkg/cmd), [Shopify CLI](https://github.com/Shopify/cli/tree/main/packages/app/src/cli), Gemini CLI, Vercel CLI |
| `bin/` | the executable entry points | a CLI package's root | W | [oclif template](https://github.com/oclif/hello-world) |
| `prompts/` | the interactive question sequences a command runs. Questions only: the logic lives in `services/`. | a CLI app's `src/cli/`, beside `commands/` and `services/` | 1 | [Shopify CLI](https://github.com/Shopify/cli/tree/main/packages/app/src/cli/prompts) |
| `prompter/` | one port for asking questions: its interface, its question kinds, several implementations and a mock | a CLI app's `internal/` | 1 | [gh `internal/prompter`](https://github.com/cli/cli/tree/trunk/internal/prompter) |

## 4. UI components

| Kind | Holds | Where the source applies it | Standing | Source |
| ---- | ----- | --------------------------- | -------- | ------ |
| `components/` | UI components, with their layers as subfolders | a UI app's `src/` (bulletproof-react); a CLI's `src/ui/` (Gemini CLI); a UI library's `src/` (Ink) | W | [Ink](https://github.com/vadimdemedes/ink/tree/master/src), [Gemini CLI](https://github.com/google-gemini/gemini-cli/tree/main/packages/cli/src/ui), [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) |
| `components/ui/` | primitive components | inside `components/` | 1 | [bulletproof-react](https://github.com/alan2207/bulletproof-react/tree/master/apps/react-vite/src/components) |
| `components/views/` | whole listings composed from shared components | inside `components/`, beside `shared/` | 1 | [Gemini CLI](https://github.com/google-gemini/gemini-cli/tree/main/packages/cli/src/ui/components) |
| pages | composed screens: the top level of a component hierarchy | a level in the hierarchy, not a framework's folder | concept | [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/) |
| input widgets | each input's component, with its state hook beside it | inside `components/`: one folder per widget (@inkjs/ui), or flat among the other components (Shopify) | W (as components) | [@inkjs/ui](https://github.com/vadimdemedes/ink-ui/tree/main/source/components), [Shopify cli-kit](https://github.com/Shopify/cli/tree/main/packages/cli-kit/src/private/node/ui/components) |
| `hooks/`, `contexts/` | shared hooks and contexts | beside `components/` | W | [Ink](https://github.com/vadimdemedes/ink/tree/master/src), Gemini CLI, Shopify cli-kit, bulletproof-react |

Input widgets are UI components. Functions that ask a question through a port are question kinds, not widgets: gh
keeps those inside `prompter/`.

## 5. Services and domain architecture

| Kind | Holds | Where the source applies it | Standing | Source |
| ---- | ----- | --------------------------- | -------- | ------ |
| handlers | what answers each request or command | Effect: `*ApiHandlers` modules in a server's `server/` folder. Gatsby: a CLI's `src/handlers/`. | W as a name; no framework generates the folder | [Effect fixtures](https://github.com/Effect-TS/effect/tree/main/ai-docs/src/51_http-server/fixtures), [Gatsby CLI](https://github.com/gatsbyjs/gatsby/tree/master/packages/gatsby-cli/src) |
| `jobs/` | background jobs run off the request path | an application's `app/jobs/` | 1 | [Rails](https://guides.rubyonrails.org/active_job_basics.html) |
| feature folders | everything one feature needs, with no imports between features | an app's `src/features/` (bulletproof-react); a feature module (Nest); a scope library (Nx) | W | [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md), [Nest](https://docs.nestjs.com/modules), Nx |
| ports and adapters | a purposeful interface, and the adapters that plug into it: driving adapters on the UI side, driven on the infrastructure side | wherever a seam is; no folders are named | concept | [Cockburn](https://alistair.cockburn.us/hexagonal-architecture/) |
| `adapters/` | driven adapters: wrappers over external systems and processes | inside the application, at the edge of the domain | concept (the folder is a habit) | [Cockburn](https://alistair.cockburn.us/hexagonal-architecture/) |
| domain modules | a cohesive set of the domain's concepts | the domain layer, named in the ubiquitous language | concept | Evans, *DDD Reference*, "Modules" |

## 6. Persistence

| Kind | Holds | Where the source applies it | Standing | Source |
| ---- | ----- | --------------------------- | -------- | ------ |
| `migrations/` | ordered schema changes. Effect's Migrator expects files named `NNNN_name.ts`. | beside the schema or store they migrate | W | [Effect Migrator](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/sql/Migrator.ts), [Prisma](https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate/migration-histories), Rails, Kysely |
| repositories | a collection-like interface for one aggregate root | the data-access layer; no ORM generates the folder | concept (pattern) | [Fowler](https://martinfowler.com/eaaCatalog/repository.html), Evans |

A module that keeps a single value, or one queried as a graph, is not a repository, even when it sits beside
repositories.

## 7. Tests, docs and shared code

| Kind | Holds | Where the source applies it | Standing | Source |
| ---- | ----- | --------------------------- | -------- | ------ |
| `*.test.ts` | a module's tests | beside the module | W | [Bun](https://bun.sh/docs/test/discovery), Vitest, Jest |
| `testing/` | test utilities and mocks, imported only by tests | an app's `src/` | W (also called `test-utils/`) | bulletproof-react, Shopify cli-kit |
| `fixtures/` | test data | under a test folder | W | Rails, [Ink](https://github.com/vadimdemedes/ink/tree/master/test), Effect |
| `lib/` | libraries preconfigured for the app | an app's `src/` | 1 | [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) |
| `docs/`, `docs/adr/` | documentation, and architecture decision records numbered `NNNN` | the repository root | W | [Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions), [adr-tools](https://github.com/npryce/adr-tools), [MADR](https://adr.github.io/madr/) |

## 8. Where no standard exists

- **The domain's own modules,** such as order processing, billing rules or validation. Name them in the
  domain's language.
- **Evals.** promptfoo prescribes no folders, and OpenAI Evals has its own `registry/`.
- **Knowledge folders,** such as the software's `knowledge/`.

Each of these keeps one name for one kind, said once in docs/architecture.md.
