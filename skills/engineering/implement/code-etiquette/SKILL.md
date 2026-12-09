---
name: code-etiquette
description: Engineering etiquette for changing source. Use when fixing a bug, modifying source, or acting on a defect triaged from a failing test. Validate the issue with a test first; implement only low-risk, non-critical changes directly; LIST and defer critical-path or structural changes to a plan; never add a bypass or workaround. Pairs with test-etiquette (test quality) and the repository's own guardrails.
---

# Code Etiquette

## Philosophy

The same guardrail ethos as tests: **changes must fix the root cause — never accommodate a bad test, never bypass the system, never let a defect propagate.**

Three-step posture for any source change:

1. **Validate via a test first.** Reproduce the issue (or pin the intended behavior) with a failing test in the right tier before touching source. No test → no confirmed bug → no fix.
2. **Edit only low-risk, non-critical code directly.** Localized, behavior-correcting changes outside the critical paths proceed — the test should then pass unchanged.
3. **Defer critical and structural changes to a plan.** Anything in the critical paths, or any cross-cutting/structural change, is **listed** (with the report template) and handed to plan mode. Do not implement it inline.

**Never fix source to match a bad test. Never fix a test to match a source workaround.**

## Code rises into its abstraction

A change that brings a second instance of a concern lifts what they share into one abstraction as it
goes, each consumer plugging in its own state, and deletes the copies and their tests. How shared
concepts are recognized, abstracted by depth and placed is the software-engineering skill's
(abilities 3 to 5). What the permission model below defers is changing an
existing contract of a critical module (a signature, a shape, a schema), never the lift itself.

## What a change owns

- **A finding is judged on correctness.** A lint or review finding is checked against its rule's
  own documentation and recipe, and traced through concrete cases in the code. If the tool is right,
  the code is fixed; if the code is right, it stays and the reason is written at that spot. "It is
  deliberate", "the old tool allowed it" and keeping the change small are never reasons, and a guard
  that only quiets the warning is not a fix.
- **A defect found while working is fixed then,** in the active work, with a test that would have
  caught it, and reported as fixed. A report has no open items: each is fixed, traced to its cause,
  or named as another issue's planned scope. Only a structural change or a product decision is asked
  first.
- **What the change created, it fixes.** Names, copy (every language) and types the change left with
  an old meaning are swept and fixed in the same change, never reported as questions.
- **An own regression is fixed back to working.** A defect a recent change caused is traced to that
  change and repaired, committed like the change it repairs: no plan, issue or redesign around it,
  unless the repair needs a contract change.
- **"It didn't work" is a defect in what was built.** A report that a built feature does nothing is
  fixed on the path the report describes, never answered with new behavior or design questions.
  The exact symptom shown (the literal text on screen) is named, the real path driven end to end,
  and that symptom confirmed gone before it is called fixed.

---

## Critical paths (defer structural changes to a plan)

Critical = logic, state, contracts, and engines that propagate bugs widely. They are known **by
kind**, and the repository names its own as path globs:

- **Read the repository's list first.** Its rules or contribution docs may name the critical paths
  and the low-risk ones; that list decides.
- **With no list, classify by kind:** shared state and its stores; contracts others depend on
  (schemas, types, API routes, a data-fetching layer's endpoints); engines many features run
  through; process and trust boundaries (IPC bridges, workers, a server's request layer); and
  storage with its migrations. Say which kind a file falls under when you classify it.

Low-risk (edit directly with a covering test): presentational components, styles, copy, stories,
docs, and the tests themselves.

> A *trivial, localized* bug fix inside a critical path MAY proceed only if: it is fully covered by a test, changes no signature/type/shape/public contract, and adds no new abstraction. If in doubt, treat it as critical → list + defer.

---

## Permission model

| Change class | Direct write? | Action |
|--------------|:---:|--------|
| **Low-risk fix** — localized, non-critical, test-confirmed | ✅ | Implement; test passes unchanged |
| **Trivial fix in critical path** — no contract/signature/shape change | ⚠️ | Implement only if certain; else list |
| **Critical-path change** — alters contract/type/shape/engine behavior | ❌ | **List only** → plan |
| **Structural change** — a refactor across packages beyond the change, dep-graph, schema/migration | ❌ | **List only** → plan |
| **Bypass / workaround / test-only branch** | 🚫 | **Forbidden** — list only |

### Forbidden without exception (list, never implement to pass a test)

| Forbidden | Examples |
|-----------|----------|
| Bypasses | `if (env.NODE_ENV === 'test')` branches in source; feature flags added only to dodge a test |
| Contract loosening | accepting input the schema should reject; widening a return type to `any`/union to mask a real value |
| Layer violations | importing across the dependency edges the repository forbids (its guardrails and lint boundaries) |
| Test-driven seams | new hooks/DI/exports added solely because a test is hard to write |
| Silencing | `@ts-ignore`, `as any`, `as const` forcing a value into a type it should declare (deriving a type from its one source is fine), disabling a lint rule to push a change through |
| Unverified justification | a comment giving a reason to keep code a linter flags ("two cascades can reach the same table") that no code, data or library documentation shows; check the reason first, and if it does not hold, fix the code |

If the correct fix needs any of the above → **stop and list it.**

What each class covers, the test ↔ source flow and worked examples: [references/production-fix-etiquette.md](references/production-fix-etiquette.md).

---

## Workflow

```
- [ ] 1. Reproduce / pin the behavior with a test (right tier — see test-etiquette)
- [ ] 2. Confirm it is a real source defect (test-etiquette triage), not a test bug
- [ ] 3. Classify the fix against the critical paths + permission table
- [ ] 4. Low-risk & non-critical  -> implement; re-run the SAME test (no test edits to fit a workaround)
- [ ] 5. Critical / structural / bypass -> LIST with the report template; defer to a plan
- [ ] 6. Did the change bring a second instance of a concern? Lift what they share into its
       abstraction (software-engineering, ability 4); delete the copies and the tests they made
       redundant
- [ ] 7. Before finishing: run the repository's checks (its lint, boundaries and dead-code checks)
```

## Deferred-change report template

```markdown
## Deferred change (test confirmed; needs a plan)
### [Area] — [brief title]
- **Class**: critical-path | structural | forbidden-bypass
- **File(s)**: path(s)
- **Symptom**: what the test observed
- **Expected**: correct behavior (contract/design/type)
- **Root cause**: hypothesis
- **Proposed fix**: minimal root-cause change (no workaround)
- **Why deferred**: which critical path / structural reason it hits
```

---

## Related

- **test-etiquette** — fix test quality first; this skill governs the source change that follows.
- **The repository's guardrails** — its anti-drift rules and mechanical checks (boundaries, dead code).
- **commit** — `fix` for confirmed bug fixes; one logical change per commit.
