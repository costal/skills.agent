# Placement and dependencies

## The lowest level that serves all consumers

- **One consumer:** a module that only one consumer uses lives with that consumer.
- **Shared:** the top of a domain holds only what its parts share.
  - Placed too low, a consumer can't reach it.
  - Placed too high, the level fills with things it doesn't share.
- **New domains:** a domain is a function, not a convenience. Find the existing domain whose verb-family the code
  belongs to. A new domain is a structural decision for a plan.
- **Mechanisms:** a mechanism names none of its consumers. A folder that holds a shared mechanism (a lifecycle, a
  registry, a port) never imports the features that plug into it; they are wired at the one composition root.
- **Contracts** sit low and import nothing.
- **Persistence** stores state and never decides about it.
- **Entry points** (apps, CLIs, handlers) compose and present. The logic they call lives below them, and nothing imports an entry point.
- **`lib/`** waits for its second consumer.
- **`testing/`** is imported only by tests. Tests sit beside their module and take its name: `status.test.ts`
  beside `status.ts`.

## Dependency direction

- **The direction:** dependencies point toward the more general and more stable.
  - Entry points → features → shared mechanisms → persistence → contracts.
- **No cycles between domains.** If two domains import each other, one holds something that belongs lower, or in
  the other.
- **A client reaches another workspace only through its declared interface**, such as an API or a published package entry.
- **A composing module sits above what it composes.** No operation imports the report or the composition root
  that composes it.
- **A new cross-domain edge is a structural change.** It goes into a plan.

## Checks

- A project's lint (import-cycle and boundary rules) and typecheck catch dependency direction. Run whichever
  the project has.
