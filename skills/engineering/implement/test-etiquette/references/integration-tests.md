# Integration Tests

**An integration test shows that behavior crossing environments works:** storage and sync, a worker and its store, a component and its data source. That is the only thing it is useful for.

Integration tests wire **real units together** behind the narrowest seam that must be mocked: build the real units the way the code does, and mock only what cannot run in the test environment (typically the network). No stubbing of the units themselves or the layers between them.

## Mock boundary

What counts as a unit and where the seam lies is the code's own. In a client that fetches data and renders it, the seam is the network, and everything behind it is real:

| Layer | In an integration test |
|-------|------------------------|
| State store and its slices/selectors | **real** — the app's own store factory |
| Data-fetching endpoints | **real** — exercised end-to-end |
| Network (the API) | **mocked at the network** — contract-backed handlers |
| Resolution and capability layers | **real** — set the client's kind; inject a fake only to simulate a platform engine |
| Worker / WASM | stub at the seam only when the test environment cannot run it |

An integration with no UI and no network has no store to build and no handlers to write: its seam is whatever external resource it reads or writes, and that alone is stubbed.

## Pattern (data fetching + network handlers)

```tsx
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "../src/store"; // the app's own store factory
import { WordSuggestions } from "../src/WordSuggestions";

it("renders suggestions returned by the api", async () => {
  const store = makeStore();
  render(<Provider store={store}><WordSuggestions prefix="ca" /></Provider>);
  expect(await screen.findByText("cat")).toBeInTheDocument();
});
```

Drive **success, empty, and error** by overriding the handler per test (`server.use(...)` in msw).

## Standards

- One `describe` per flow under test; behavior-named scenarios.
- Reset the mocked seam and any shared state between tests (in the shared setup file).
- Assert the observable result of the wired flow, not intermediate calls.
- Where the seam is mocked at the network, keep the handlers in one shared place so request and response shapes track the API contract — do not hand-write divergent inline handlers.

## Variation coverage

Per [variation-coverage.md](variation-coverage.md): cover the success path, each meaningful query/arg variation, and failure modes (network error, empty result, unauthorized) the flow can hit. Time-dependent flows follow [time.md](time.md).

## When an integration test fails

1. Is the mocked seam shaped to what it really returns or accepts?
2. Are the real units built fresh and the seam reset between tests?
3. Still failing against the real wiring → **code-etiquette**.
