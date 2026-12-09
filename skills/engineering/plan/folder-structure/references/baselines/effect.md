# Baseline: Effect

Sources: Effect's ai-docs, at https://github.com/Effect-TS/effect/tree/main/ai-docs/src

| Concern | What the example establishes | Source |
| ------- | ---------------------------- | ------ |
| Services | `src/db/Database.ts` illustrates keeping a service and its layers together under a domain name. Importers refer to the service in code; Effect does not discover it from `db/`, `services/` or `layers/`. | `01_effect/03_services` |
| HTTP API | Keep definitions importable by clients without pulling in server code. The fixtures use `api/` for contracts, `domain/` for models and errors, and `server/` for handlers. A separate contracts package can serve independent consumers. | `51_http-server/10_basics.ts` |
| Command line (`effect/cli`) | Commands are values composed in code. The registration matters; a `commands/` directory is optional. | `70_cli` |
| Migrations | `Migrator.fromGlob` parses numeric IDs and names from the supplied keys (e.g. `0001_bookings.ts`) and sorts by ID. Use the project's glob and loader; four-digit padding is a convention. | [Migrator](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/sql/Migrator.ts) |
| Tests | `layer(...)` from `@effect/vitest` provides layers to tests; it does not decide where tests are discovered. | `09_testing` |
