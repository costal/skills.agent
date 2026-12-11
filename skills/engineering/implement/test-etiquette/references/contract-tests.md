# Contract Tests

**A contract test shows that an API answers exactly as its contract says.** It locks the **HTTP surface** of a service — the request and response **shapes** and statuses each route promises — so the clients' network mocks stay honest. It asserts shape and status against the **contract's authoritative definition**, wherever the codebase keeps it: shared types the server and clients both import, or an OpenAPI document the clients generate from. It does **not** need live databases or third-party services: bindings are stubbed at the environment seam.

## Why this tier matters

The client tiers mock the API at the network. If those mocks drift from what the API actually returns, green tests lie. Contract tests pin the real API's shape to the same definition the mock handlers are built from, closing the drift gap.

## Pattern

Call the service's app in-process (most server frameworks expose a request function: Hono's `app.request`, Express via supertest, Fastify's `inject`):

```ts
import app from "../src/index";

const env = { DB: makeDbStub() /* no provider key: the no-provider path */ } as unknown as Env;

describe("contract: /translate", () => {
  it("returns { translation: string }", async () => {
    const res = await app.request("/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "zzz" }),
    }, env);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { translation: string };
    expect(typeof body.translation).toBe("string");
  });
});
```

## Standards

- One `describe` per route; assert **shape + status**, not live data.
- Derive expected shapes from the contract's authoritative definition — never hand-duplicate a shape that could drift.
- Keep the clients' mock handlers aligned with these expectations; a contract change updates the definition, the handlers and the tests together, in one change. Where clients generate their types from an OpenAPI document, that document is the one source and the clients consume it.
- Stub bindings (databases, service bindings) at the environment seam; do not reach real infrastructure.

## When a contract test fails

1. Did the route's shape change intentionally? → update the contract definition, the mock handlers, and the test together.
2. Unintentional shape drift → **code-etiquette** (an API route is a critical path: list + defer if structural).
