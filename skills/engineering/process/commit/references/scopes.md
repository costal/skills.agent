# Scopes

A scope names the narrowest domain a change lives in, and a change spanning several domains omits it.

Read the scope from the repository itself, before writing the commit:

1. Look for the repository's own commit rules — a contribution guide, a `CONTRIBUTING.md`, or an ADR that lists scopes.
2. Otherwise, read recent commits that touched paths like the ones this change stages, and reuse the scope word they use for that domain.
3. When the staged paths cross several domains, omit the scope.

One project's scope table, shown only to illustrate how a scope maps to the paths it covers — never the scopes to use here. In it, `core/` stands for `packages/core/src/`. A domain the repository's table does not list yet takes the word the codebase already uses for it.

| Scope        | Maps to                                             |
|--------------|-----------------------------------------------------|
| `docs`       | `README.md`, `AGENTS.md`, `GLOSSARY.md`, `docs/` (outside the ADRs), the agent rules, skill text |
| `adr`        | `docs/adr/` (decision records)                      |
| `cli`        | `apps/cli/` (wiring, prompts, command families)     |
| `mcp`        | `apps/mcp/` (the agent's tools)                     |
| `clients`    | both clients at once                                |
| `rpc`        | `packages/contract/src/rpc/` (contracts, commands, client, endpoint) and `apps/daemon/src/rpc/` (server, subscriptions) |
| `daemon`     | `apps/daemon/` (the process, the handlers, the command registry and its composition, jobs) |
| `lifecycle`  | `core/lifecycle/` (transitions, Inputs, Freshness, Publication, recovery, attestation) |
| `pipeline`   | top-level `core/pipeline/` (the shared records, `records/`; gates and the lifecycle view, `status/`; build, render, reset; the graph, `graph/`) |
| `selection`, `projects`, `company`, `ecosystem`, `evidence`, `evaluation`, `record-entry` | that family under `core/pipeline/<family>/` (its operations); several families: comma-separated, e.g. `projects,evidence` |
| `ingestion`  | `core/ingestion/`, `core/adapters/`                 |
| `inference`  | `core/inference/`                                   |
| `validators` | `core/validators/` (checks), `packages/contract/src/schemas.ts` (the record schemas) |
| `submission` | `core/submission/`                                  |
| `storage`    | `core/storage/` (the store and its migrations, the history, the repositories, the career's records) |
| `testing`    | `core/testing/` (shared test support)               |
| `knowledge`  | `knowledge/` (`model/`, `domains/`, `resume-style/`: the software's knowledge) |
| `evals`      | `evals/` (the promptfoo suites, their fixtures and knowledge) |
