# Worked example: a checkout service at the system level

An invented project, worked through steps 2 to 4, to show the rules applied together. Its names
are made up; take the method, never the boxes.

## What Linear says

Summary: *a paid order is recorded once, checked for fraud, and shipped from a queue.*

```mermaid
flowchart LR
  ui["Storefront and admin"] --> api["Order API"]
  api --> orders[("orders, order_lines, idempotency_keys")]
  api --> fraud["fraud check: rules + model"]
  fraud --> stripe["payment capture"]
  api -->|"webhook"| shipping["Shipping worker"]
  shipping --> carrier["carrier API"]
  api --> receipt["send receipt"]
  orders --> feeder["search feeder"] --> search[("order search index")]
  backfill["2024 totals backfill"] --> orders
```

Bullets: *"payment is captured only after the fraud check passes"*; *"the shipping worker never
writes orders"*.

## What the code shows

- `services/fraud/` is deployed as its own container; `orderApi/fraudClient.ts` calls it, and
  `orderApi/fraudCache.ts` keeps its verdicts in a `fraud_verdicts` table the client reads and
  writes. When the service is down, `orderApi/localRules.ts` scores the order in process.
- Capture goes through the Stripe SDK; receipts through Postmark (`orderApi/mailer.ts`).
- The webhook was replaced by an `outbox` table that `shippingWorker/` drains.
- `cart.ts` keeps the last 20 carts in memory.
- `shippingWorker/statusSocket.ts` pushes each shipment's status to the storefront over a
  WebSocket the worker hosts.
- `orderApi/tokenVault.ts` swaps card numbers for tokens; the tokens live in a `card_tokens`
  table only the vault reads and writes, and the API syncs them to the payment provider.
- `migrations/2024_totals.ts` is registered with the migration runner, run once per database.
- `orderApi/ledger.ts` opens an embedded SQLite `Database` holding the ledger; the Order API
  writes it, and the nightly report job reads it. `orderApi/persist.ts` exports `OrderJournal`,
  which copies each ledger entry into `orders` in the same request.

## Decisions, node by node

| Approach node | Code shows | Map | Rule |
| -- | -- | -- | -- |
| Storefront and admin | two apps | one node: "Storefront" (UI layer · storefront, admin) | neighboring layer, step 1 |
| Order API | `orderApi/` | box: Order API | component |
| orders, order_lines | one writer (Order API), readers Order API and search | store box: Orders (relational store · orders and lines) | store, step 3.5 |
| idempotency_keys | bookkeeping only the Order API reads and writes | concept in the sublabel: Orders (relational store · orders, lines, idempotency keys) | bookkeeping only its host touches |
| fraud check: rules + model | `services/fraud/` container | box: Fraud service | separately deployed runtime, step 3.2 |
| (code only) `fraud_verdicts` | read and written by the fraud client | store box: Fraud verdicts (cache · verdicts by order) | store with its own readers and writers, step 3.2 |
| (code only) `localRules.ts` | used when the service is down | part of Order API (sublabel) | fallback of the same role |
| payment capture | Stripe SDK | tag "Stripe" on Order API; edge label "capture after pass" | vendor, operation |
| webhook to shipping | replaced by `outbox` drained by the worker | store box: Outbox; edges Order API → Outbox → Shipping worker | code supersedes; divergence row in the guide |
| Shipping worker | `shippingWorker/` | box: Shipping worker | component |
| carrier API | a vendor SDK | tag on Shipping worker | vendor |
| send receipt | `mailer.send()` | edge label "receipt" from Order API to Storefront; tag "Postmark" | operation, vendor |
| search feeder | wakes on order writes, fills one index | edges Orders → Order search index | carrier |
| order search index | its own reader (admin search) | store box: Order search index | store |
| 2024 totals backfill | run once by the migration runner | no box; one line in the guide | data update, deployment level |
| (code only) last 20 carts | in memory, in `cart.ts` | part of Order API | in-memory cache |
| (code only) the ledger's SQLite `Database` | a library's object, written by the Order API, read by the report job | store box: Ledger database (embedded store · ledger entries), tag "SQLite" | a library's own object that holds state others use |
| (code only) `OrderJournal` in `persist.ts` | moves ledger entries into `orders` | box: Order journal (named by its exported type, not "Persist"), beside the Ledger database | the code around a library's object is drawn beside it |
| (code only) status socket | the worker's WebSocket to the storefront | box: Status socket, inside the Shipping worker's runtime region; edge "shipment status" to Storefront | how its host is reached across a boundary |
| (code only) token vault and `card_tokens` | the vault mints tokens; the API syncs them to the payment provider | boxes: Token vault and Card tokens, inside a security group "Card data boundary" | bookkeeping another component uses (keys) |

The bullet *"capture only after the fraud check passes"* is drawn as an order on the edges
(Order API → Fraud service "order to score", Fraud service → Order API "pass: capture"). The
bullet *"the shipping worker never writes orders"* is checked in the code (`shippingWorker/`
holds no write to `orders`) and stated in the guide.

## Parts that implement a standard concept

Step 3.5 elevates any part that implements a standard concept. The kinds met most often:

| Kind | Concepts | In this example |
| -- | -- | -- |
| Bookkeeping | encryption keys, sequence numbers and revision counters, read cursors and offsets, idempotency keys, tombstones, version vectors | card tokens: the vault mints them, the API syncs them, so a box with the vault; idempotency keys: only the Order API uses them, so named in the Orders sublabel |
| Channels | a notification socket, a public endpoint, a webhook | status socket: the storefront is reached through it, so a box in the worker's region |
| Indexes | an index of a store's records, an index of a bucket's objects | the order search index has its own reader, so it is a store box (step 3.5's store rule) |

## The result

Boxes: Storefront, Order API, Orders, Fraud service, Fraud verdicts, Outbox, Shipping worker,
Status socket, Token vault, Card tokens, Order search index, Ledger database, Order journal:
thirteen boxes for twenty Approach and code entries, the socket bounded with its worker and the tokens with their vault. Nothing was
dropped (each entry is a box, a part, a tag, an edge label or a guide line), and nothing was
added that the code does not run.
