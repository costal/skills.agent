# Integration Tests

**An integration test shows that behavior crossing environments works:** the store and the network, storage and sync, a worker. That is the only thing it is useful for.

Integration tests wire **real units together** behind a mocked network boundary only. Build the **real store** the app builds, inject the feature's state and endpoints, render the real component (when UI), and let requests resolve through network-level handlers (msw or the like) built from the same types the API uses. No stubbing of the store, reducers, endpoints, or the layers between them.

## Mock boundary

| Layer | In an integration test |
|-------|------------------------|
| Store, slices, selectors | **real** — the app's own store factory |
| Data-fetching endpoints | **real** — exercised end-to-end |
| Network (the API) | **mocked at the network** — contract-backed handlers |
| Resolution and capability layers | **real** — set the client's kind; inject a fake only to simulate a platform engine |
| Worker / WASM | stub at the seam only when the test environment cannot run it |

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
- Reset network handlers and the store between tests (in the shared setup file).
- Assert the user-observable result of the wired flow, not intermediate calls.
- Keep handlers in one shared place so request and response shapes track the API contract — do not hand-write divergent inline handlers.

## Variation coverage

Per [variation-coverage.md](variation-coverage.md): cover the success path, each meaningful query/arg variation, and failure modes (network error, empty result, unauthorized) the flow can hit. Time-dependent flows follow [time.md](time.md).

## When an integration test fails

1. Handler shape matches the shared type / the API contract?
2. Store built fresh and state injected? Handlers reset between tests?
3. Still failing against the real wiring → **code-etiquette**.
