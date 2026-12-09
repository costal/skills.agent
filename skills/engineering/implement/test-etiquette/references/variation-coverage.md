# Behavioral Variation Coverage

A feature works correctly only when each of its behaviors does: each branch, state and failure its output has. Each behavior is shown once, at the tier whose question it answers. "It renders" or "returns 200" shows none of them. What the behaviors are depends on the kind of code.

## By kind

| Kind | Tier(s) | Variations to cover |
|------|---------|---------------------|
| **UI component** | component (+ stories) | default; **each prop/variant**; interaction (click/type/keyboard); **disabled / loading / error / empty** states; one a11y assertion (role/name/focus) |
| **Logic / library code** | unit | input domains; boundary/edge (empty, whitespace, casing, max/min); **error modes**; each branch; idempotency where relevant |
| **Resolution across platforms** (a capability or provider chosen per client) | unit + integration | each **client kind** × **provider**; a miss falling through to the next; registry set/unset |
| **Wired data flow** (data fetching + components) | integration | success; each meaningful **query/arg**; **failure** (network error, empty, unauthorized) |
| **API route** | contract | each **method**; valid + invalid **body** (400/422); **status codes** the route promises; bindings and keys present vs absent |
| **User journey** | bdd | the multi-step flow + at least one **divergent path** (offline, error, cancel) |

## How to enumerate

1. **Read the subject's signature/props/routes** — every parameter, prop, variant, method is a variation axis.
2. **Read the branches** — every `if`/`switch`/`??`/early-return is a behavior to cover (including the fall-through and echo branches).
3. **Read the states** — for UI: loading/error/empty/disabled; for data: success/failure/unauthorized.
4. Name each test after the variation: `"falls through to online when native yields nothing"`, not `"translate test 2"`.

## Examples

- A provider resolver — web → HTTP; desktop with native → native; desktop without native → HTTP; native yields nothing → online fall-through. (4 variations.)
- A `/translate` route — dictionary hit; third-party provider (key set); fallback service (key unset, binding present); echo (neither). (4 branch variations.)
- A `Button` — default; each `variant`/`size`; disabled (no onClick); icon-only accessible name.

A reviewer can map each behavior to the one test that shows it.
