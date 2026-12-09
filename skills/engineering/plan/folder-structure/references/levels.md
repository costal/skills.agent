# Levels

| Level | Example | What it is |
| ----- | ------- | ---------- |
| Role | `apps/`, `packages/` | what a workspace is to the product: a deployable (an app, a CLI, a service), or a library the deployables build on |
| Workspace | `apps/web`, `packages/billing` | one package with its own manifest. It imports only what that manifest names, and its code is in `src/`. |
| Domain | `src/orders`, `src/payments` | a function the work serves, one verb-family each, named in the domain's own language |
| Module | `src/orders/refund.ts`, `src/notifier/` | a file or a folder |

The higher a level, the more abstract and shared; the deeper, the more specific.

A single-package project starts at the domain level.

Where each concern of a particular project lives is recorded in that project's architecture doc, if it has one.
Read it alongside this file.
