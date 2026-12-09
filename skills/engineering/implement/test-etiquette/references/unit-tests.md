# Unit Tests

**A unit test shows that foundational code, the code other code derives from, gives the right result.** Call the real function or module; mock only true I/O seams, and only when the real unit still owns meaningful logic behind that seam. Never replay a component render or a full data flow here — that is the component or integration tier.

## What to unit-test

Foundational logic no higher tier can reasonably exercise: rules many features derive from (an undo
rule, an outbox, a sync or merge rule), engines (a tokenizer, a layout or pagination engine, a
geometry), crypto primitives, a resolution chain's order and fallback. Code another tier can show
working, or that no other code derives from, is not unit-tested.

## Standards

- Test **behavior** (inputs → outputs/branches/errors), not private implementation.
- Minimal fixtures; deterministic: time-dependent logic runs on a fake clock ([time.md](time.md)).
- One `describe` per unit; behavior-named `it`s (`"falls back to morphology for unknown words"`).
- Reset seam mocks between tests (`vi.clearAllMocks()` / `jest.clearAllMocks()`) when using them.
- **Isolation:** where test files share workers, module state one file leaves is there for the
  next. A test that needs fresh modules gets them itself (reset the module registry, then import);
  one that cannot runs isolated, under the repository's naming for that.

## Variation coverage

Cover the **input domains, edge cases, and error modes** the function supports — see [variation-coverage.md](variation-coverage.md) (logic row). E.g. a word classifier: known word, morphological fallback, unknown passthrough, empty/whitespace, casing.

## When a unit test fails

1. Expectation aligned with the function's contract/types?
2. Seam mocks set up correctly (returns, call counts), imported after mock hoisting?
3. Still failing against the real unit → switch to **code-etiquette** (low-risk fix vs list+defer).
