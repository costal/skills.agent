# Contract Tests

**A contract test shows that an API answers exactly as its contract says.** It locks the **HTTP surface** of a service — the request and response **shapes** and statuses each route promises — so the clients' network mocks and types stay honest. It asserts shape and status against the **shared types**, the single source of truth for the real schema, the mock handlers and these tests. It does **not** need live databases or third-party services: bindings are stubbed at the environment seam.

## Why this tier matters

The client tiers mock the API at the network. If those mocks drift from what the API actually returns, green tests lie. Contract tests pin the real API's shape to the same types the mock handlers are built from, closing the drift gap.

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
- Derive expected shapes from the shared types — never hand-duplicate a shape that could drift.
- Keep the clients' mock handlers aligned with these expectations; a contract change updates types → handlers → tests together, in one change.
- Stub bindings (databases, service bindings) at the environment seam; do not reach real infrastructure.

## When a contract test fails

1. Did the route's shape change intentionally? → update the shared type, the mock handlers, and the test together.
2. Unintentional shape drift → **code-etiquette** (an API route is a critical path: list + defer if structural).
