# Component Tests

**A component test shows that one component behaves correctly for the person using it.** It renders the **real component** and asserts what a user observes. Query by role, label or text (accessible queries), drive interaction as a user does (Testing Library's `user-event`, or the framework's equivalent), and let network calls resolve through a network-level mock (msw or the like) — never stub `fetch` or the data-fetching layer directly.

## Principles

- Render the real subject; mock only external seams (network, injected capability functions, time). Time follows [time.md](time.md).
- Assert **behavior and accessible output**, not implementation (no reaching into state, no snapshotting the whole tree to avoid assertions).
- Wrap store-connected components in the real store's provider — or test them as integration if they pull data.
- **A result a library decides runs where that library runs.** When a simulated DOM (happy-dom, jsdom) runs a library differently from a browser (a sanitizer, layout, a canvas), that test runs in a real browser (Vitest browser mode, Playwright component tests), under the repository's naming for browser tests.

## Pattern

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../src/components/Button";

describe("Button", () => {
  it("calls onClick once when enabled", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
```

For network-driven components, use the repository's shared network handlers and assert the rendered result for success **and** error/empty/loading.

## Variation coverage

Cover the UI variation set — see [variation-coverage.md](variation-coverage.md) (UI row): default, each prop/variant, interaction (click/type/keyboard), disabled/loading/error/empty states, and at least one accessibility assertion (role/name/focus). Stories are the durable home for visual variants, where the repository keeps them; component tests assert behavior.

## When a component test fails

1. Accessible query correct? Is the element actually rendered for that state?
2. Network handler registered and server started (setup file)? User events and `findBy*` awaited?
3. Still failing against the real component → **code-etiquette**.
