# Baseline: Effect

Sources: Effect's ai-docs, at https://github.com/Effect-TS/effect/tree/main/ai-docs/src

| Concern | Baseline | Source |
| ------- | -------- | ------ |
| services | One service per file, in a domain folder named for what it does, e.g. `src/db/Database.ts`. Its identifier includes the package and path, and its layers are statics on it. There are no `services/` or `layers/` folders. | `01_effect/03_services` |
| HTTP API | The API definitions are kept apart from the server, ideally in their own package, so that clients can share them. The fixtures use `api/` for contracts, `domain/` for models and errors, and `server/` for handlers. | `51_http-server/10_basics.ts`, lines 12–15 |
| command line (`effect/cli`) | Commands are values composed in code; no folder convention is documented. Use oclif.md's `commands/` shape. | `70_cli` |
| migrations | Files named `NNNN_name.ts`, loaded by `Migrator.fromGlob` or `fromFileSystem`. | `packages/effect/src/sql/Migrator.ts` |
| tests | Test layers are provided with `layer(...)` from `@effect/vitest`. | `09_testing` |
