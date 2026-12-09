# Source-fix etiquette (detail)

Companion to the code-etiquette SKILL: what each change class covers, how a failing test leads to a
source change, and one example per class. The permission table, the forbidden list and the report
template are in SKILL.md.

## What each class covers

### Low-risk fix (permitted)

Localized, behavior-correcting changes **outside** the critical paths:

- A presentational component renders the wrong text/state for a prop combination
- A class/style/copy fix; an empty/loading/error state not handled in a component
- A missing guard in non-critical UI code
- Test/fixture/story corrections

The covering test should pass **unchanged** after the fix. No signature changes to shared code.

### Critical-path change (list → plan)

Any non-trivial change inside the repository's critical paths: shared state, contract layers,
engines, process boundaries, the data and route layer. These propagate widely; list them, do not
edit inline.

### Structural change (list → plan)

Lifting what a change's second instance shares into its abstraction is not one: it is part of the
change (SKILL: "Code rises into its abstraction"). These are:

- Refactors spanning multiple packages
- Dependency-graph changes (new cross-package import edges)
- Schema, migration or API contract changes (new fields, renamed routes, status semantics)
- Store shape or data-fetching endpoint signature changes

## Coherent workflow (test ↔ source)

```
Test failing
  ├─ Test-quality issue?            -> fix the test (test-etiquette)
  └─ Source defect confirmed?
        ├─ Low-risk & non-critical  -> implement; re-run the SAME test
        └─ Critical / structural / bypass -> list only -> plan
```

- No edits to critical paths to shim around a non-critical bug — fix where the bug is, or list it.
- No bypass that lets bad code pass tests without fixing root cause.
- Re-run the same test after a low-risk fix; never modify the test to match a workaround.

| Class | Meaning |
|-------|---------|
| `low-risk` | Safe to implement directly in non-critical code |
| `critical-path` | Touches a critical path — list only |
| `structural` | Cross-cutting / architectural — list only |
| `forbidden-bypass` | Would require a workaround — list only; propose the proper fix |

## Examples

### ✅ Low-risk (implement)
A `Button` ignores `disabled` for its `icon` size. A test pins "disabled icon button does not fire
onClick". Fix the component's class or handler: a presentational component, so implement; the test
passes.

### ❌ Critical-path (list → plan)
A provider resolver returns the HTTP provider on desktop even when a native one is registered. The
root cause is in the contract layer every client resolves through → list with class
`critical-path`; defer to a plan.

### 🚫 Forbidden (list, never)
A contract test fails because an endpoint echoes its input when no provider is configured.
Temptation: special-case `NODE_ENV` to return a canned result. → list as `forbidden-bypass`; if the
echo IS the intended no-provider contract, fix the test expectation instead.

### ❌ Never — accommodate a bad test
A component test expects a label the design never specified. → fix the test, not the component.
