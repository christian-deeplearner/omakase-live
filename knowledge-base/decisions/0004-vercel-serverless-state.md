# ADR-0004: In-memory state on Vercel's serverless runtime

## Context

We are deploying Omakase to Vercel as a public demo, in-memory as-is, with no database
and no key-value store. The app is unchanged from the build ADR-0003 describes: one
Next.js 16 app, two surfaces, one in-memory seam pinned to `globalThis.__omakaseStore`
(`src/lib/data-layer/fake/store.ts`).

ADR-0003 settled "one process, one store" — a storefront checkout and the console read
share the same memory because they run in one `next start` process. That assumption does
not hold on Vercel. Vercel runs Next.js on stateless Fluid Compute instances. Instances
are created and torn down on demand, and two requests — even seconds apart — can be
served by different instances. Each instance's `globalThis` store is its own, and
nothing in it is guaranteed to survive to the next request.

This splits the app's behavior in production:

- **Seed reads are unaffected.** Every instance builds the same data deterministically
  from the fixed seed (`20260607`, `src/lib/data-layer/fake/seed/seed.ts`) on cold
  start. Storefront browsing, operator login, and the seeded console (orders
  `OMK-10001..10050`, KPIs, charts) are reliably live on whichever instance answers.
- **The new-order loop is not.** A checkout writes the new order to one instance's store
  (`store.orders.unshift`, `++store.orderCounter` in
  `src/lib/data-layer/fake/fake-data-layer.ts`). Reading it back on `/order/[ref]` or
  `/command/orders` is a separate request that may hit an instance whose store never saw
  the write. Warm-instance reuse makes it work in quick manual clicks, but it is not
  guaranteed.

The durable fix was anticipated by ADR-0002: route any state that must survive across
requests through the `DataLayer`, where the implementation can be swapped in one file.

## Decision

Ship the public demo in-memory as-is now.

- Browsing and the seeded console are fully live and are what the demo promises. The
  honesty badge on the console states it is seeded data.
- The new-order loop is best-effort and documented as such, in `docs/DEPLOYMENT.md`
  ("The serverless lesson") and in the learnings record. We do not gate the deploy on
  it; the blocking live smoke covers only the reliable surface, run twice.
- The durable fix is designed, not built, this round: a KV `DataLayer` (Vercel KV or
  Upstash Redis) implementing `src/lib/data-layer/types.ts`, selected by environment in
  the one swap point `src/lib/data-layer/index.ts`. Orders and the counter move to Redis
  (atomic `INCR`, list push/read); immutable, derivable data stays seed-computed. No
  caller changes, because every caller imports `dataLayer` from `index.ts`.

## Status

Accepted, 2026-06-07.

## Consequences

- The app is live in minutes with zero new dependencies and zero app-code change. The
  same code that runs locally runs in production.
- The new-order loop is best-effort on Vercel: a freshly placed order may not read back
  on `/order/[ref]` or appear on `/command/orders` if the read lands on a different
  instance. This is expected, not a regression.
- The seam keeps the one-line upgrade path open. When the loop must be guaranteed, the
  KV `DataLayer` makes it reliable across instances without touching a page, route, or
  test — the property ADR-0002 protects, now collected.
- ADR-0003's "one process, one store" is correct locally and superseded in production by
  this ADR for runtime-created state. Changing the in-memory choice in production is this
  decision; building the KV layer is a future one.
