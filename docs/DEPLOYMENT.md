# Deployment

This is a runbook for putting Omakase on the public internet. It is written for a
student following along. Wherever a claim matters, a real file path or an exact command
is given — open it, run it, and watch.

Omakase is a single Next.js 16 app with two surfaces — the storefront in
`src/app/(store)` and the operator console in `src/app/(command)` — over one in-memory
fake-data seam (`src/lib/data-layer`). There is no database. The whole design is
explained in `docs/ARCHITECTURE.md`; read that first if you have not. This document is
about what changes, and what does not, when that app runs on Vercel.

## What we deployed and where

We deployed the GitHub repository to Vercel as a public demo, in-memory as-is. No
database, no key-value store, no new dependencies. The same code that runs locally runs
in production; only the host changed.

What is public:

- The storefront — 6 collections, product detail pages, the cart, checkout.
- The operator console under `/command/*`, behind a login.
- The seeded console data: 50 historical orders `OMK-10001..10050`, the KPIs, and the
  charts.

The console shows fake data on purpose, and says so — the honesty badge on the console
states that this is a demo over seeded data, not a live business. The demo operator
credentials are intentionally public (see "Secret hygiene" below); the console holds
nothing real to protect.

Production URL: **https://omakase-live.vercel.app** (project
`christiandeeplearners-projects/omakase-live`, deployed 2026-06-07).

Verification (against the live URL, 2026-06-07):

- `BASE_URL=https://omakase-live.vercel.app pnpm test:live` — **7/7 passed, run twice.**
  The blocking checks: home lists 6 collections; a PDP renders; add-to-cart sets the
  count to 1; `POST /api/checkout` returns 201 with an `OMK-####` reference and a
  server-resolved total of `24000`; the operator can sign in and reach `/command`; the
  seeded ledger (`OMK-100xx`) is present; an unauthenticated `/command/orders` redirects
  to `/login`.
- The informational full new-order loop (`e2e/live/live-loop.spec.ts`) **passed on this
  deploy** — the checkout, confirmation, and console row all lined up on a warm instance.
  It is still best-effort by nature (see the serverless lesson below); a cold start or
  scale-out can break it, which is exactly why it is not part of the blocking gate.

## The serverless lesson (read this)

This is the centerpiece. If you remember one thing from this document, remember this.

Vercel runs Next.js on stateless Fluid Compute instances. An instance is spun up to
serve requests and may be torn down or replaced at any time, and two requests — even two
that arrive seconds apart — can be served by different instances. Nothing in an
instance's memory is shared with another instance, and nothing in it is guaranteed to
survive to the next request.

Our seam keeps its state in memory. Open `src/lib/data-layer/fake/store.ts`: the store
is a plain object pinned to `globalThis.__omakaseStore`. Locally that is exactly right —
one `next start` process, one store, shared by both surfaces (this is the property
`docs/ARCHITECTURE.md` §3 calls "one process means shared state"). On Vercel that same
`globalThis` store is **per-instance and ephemeral**. There is no single shared process
anymore.

That split decides what is reliable and what is not.

**Reliably live.** Anything that only reads seed data is fully live, because every
instance builds the *same* seed deterministically on cold start (the fixed seed
`20260607`, see `src/lib/data-layer/fake/seed/seed.ts`). Whichever instance answers, the
catalog and the seeded ledger are identical:

- Storefront browsing — the 6 collections, the PDPs, the cart.
- Operator login.
- The seeded console — orders `OMK-10001..10050`, the KPIs, the charts.

**Best-effort only.** The new-order loop. When a shopper checks out, `createOrder`
appends the new order to the in-memory store on *the instance that handled the POST*
(see `store.orders.unshift(order)` and `++store.orderCounter` in
`src/lib/data-layer/fake/fake-data-layer.ts`). The next read is a separate request and
may land on a different instance — one whose store never saw that write. Two routes read
that runtime-created order back, and both are best-effort on Vercel:

- `/order/[ref]` — the confirmation page (`src/app/order/[ref]/page.tsx`), which calls
  `dataLayer.getOrder(ref)`.
- `/command/orders` — the operator ledger (`src/app/(command)/command/orders/page.tsx`),
  which calls `dataLayer.getOrders()`.

Both are `force-dynamic`, so they always read the live store — but the live store they
read is *their instance's* store, which may not be the one that recorded the order.

Why it often seems to work anyway: warm-instance reuse. Click through quickly and your
follow-up requests frequently hit the same warm instance that took the write, so the
order is there. That is a coincidence of timing, not a guarantee. Wait, or let traffic
fan out across instances, and the new order can vanish from the read. This is the trap
the learnings entry for 2026-06-07 names: a single warm click-through is not proof.

So: browsing and seeded data are the live demo; the new-order loop is a best-effort
bonus, documented as such. The durable fix is real and one line away — see "Make the
loop bulletproof" below.

## Runbook

The exact sequence. Run it from the repo root. No `vercel.json` and no `next.config`
change are needed — Vercel auto-detects Next.js 16 and pnpm.

1. **Link the project.**

   ```sh
   vercel link --yes --project omakase-live
   ```

2. **Set a fresh signing secret.** Generate a new `AUTH_SECRET` and pipe it straight
   into Vercel's env. It is never echoed to the terminal and never written to a file.

   ```sh
   openssl rand -hex 32 | vercel env add AUTH_SECRET production
   ```

   Use a freshly generated value. Never the demo value in `.env.example` — that one is
   committed to the public repo, so anyone could forge a session cookie with it. Piping
   `openssl` directly into `vercel env add` keeps the real secret out of your shell
   history and out of the repo. `AUTH_SECRET` is the HS256 key `jose` uses to sign and
   verify the session JWT (see `src/lib/auth/session.ts`); a fresh, private value is the
   whole point.

3. **Confirm the secret is set.**

   ```sh
   vercel env ls
   ```

   You should see `AUTH_SECRET` listed for the `production` environment. The value is not
   shown, and should not be — confirm presence, not contents.

4. **Build for production.**

   ```sh
   vercel build --prod
   ```

5. **Deploy the prebuilt output.**

   ```sh
   vercel deploy --prebuilt --prod
   ```

   This step trips the guard hook, which flags production deploys for human approval. A
   human reads the deploy and approves SHIP before it goes live. That gate is
   deliberate: a public deploy is the one action we do not let an agent take unattended.

When the deploy finishes, Vercel prints the production URL. That URL goes in the
placeholder at the top of this document, and into the verification step below.

## Verifying it's live

Verification has one rule: only assert on the surface that is actually reliable, and
assert on it more than once. A single click-through on a warm instance is not proof
(again, see the learnings entry for 2026-06-07).

**The blocking checks — run them twice.** Point the live smoke at the production URL and
run it back to back:

```sh
BASE_URL=<url> pnpm test:live
BASE_URL=<url> pnpm test:live
```

Both runs must be green. These checks cover only the reliably-live surface: the
storefront (collections, a PDP, the cart), operator login, and the seeded console
(orders `OMK-10001..10050`, KPIs, charts). Running twice is what separates a real result
from a warm-instance coincidence — two passes against fresh requests, not one lucky one.

**The new-order loop — informational only.** The loop spec (placing an order and reading
it back on `/order/[ref]` and `/command/orders`) is run as a non-blocking, informational
check. It may pass on a warm instance and fail when the read lands elsewhere. A red here
does not block the deploy; it confirms the documented best-effort behavior. Do not gate
SHIP on it.

**curl checks.** Quick liveness, no browser:

```sh
curl -sI <url>/                       # storefront home, expect 200
curl -sI <url>/collections            # collection index, expect 200
curl -sI <url>/command/orders         # expect a redirect to /login (gate works)
curl -s  <url>/order/OMK-10001        # a SEEDED order, reliably present on any instance
```

The `/command/orders` redirect proves the auth gate is live (see `proxy.ts` and
`src/app/(command)/layout.tsx`). The seeded `OMK-10001` read proves the deterministic
seed renders on whichever instance answers.

"Verified" means: both `test:live` runs green, the storefront and seeded console load,
login works, the console gate redirects when signed out, and a seeded order reads back.
The new-order loop is observed and noted, not required.

## Secret hygiene (public site + public repo)

The site is public and the repo is public. The discipline is to keep the one real secret
out of both, while being honest that everything else here is fake.

- `AUTH_SECRET` lives only in Vercel's production environment, set via `vercel env add`.
  It is never committed and never printed.
- `.env` and `.env*` are gitignored (`!.env.example` is the one exception). Your local
  `.env.local` never reaches the repo. Confirm with `git status` before any commit.
- `.env.example` holds a throwaway demo secret so the app boots locally. It is public by
  design — which is exactly why it must never be the production value.
- No tokens, keys, or deploy credentials are committed. The Vercel token lives in your
  shell or CI, not in the tree.
- The public site exposes only fake data. The catalog, customers, orders, and KPIs are
  all seeded by `faker`; there is nothing real to leak.
- The demo operator credentials (`operator@omakase.jp` / `omakase`) are intentionally
  public. The console is a fake-data demo; we publish the login so visitors can see it.
  This is a deliberate choice, safe *only because* the console holds nothing real.

## Make the loop bulletproof: the KV upgrade path

The best-effort new-order loop is not a flaw in the seam — it is the seam working as
designed, with the durable half deferred by choice. The seam was built for exactly this
swap. ADR-0002 makes one promise: all data flows through `src/lib/data-layer`, and
moving to a real store is a one-file change. The runtime state that serverless breaks is
precisely the state that belongs behind a durable `DataLayer`.

The fix is to implement the `DataLayer` interface (`src/lib/data-layer/types.ts`) against
a durable store — Vercel KV or Upstash Redis — and select it by environment in the one
swap point, `src/lib/data-layer/index.ts`:

```ts
// src/lib/data-layer/index.ts — the only line that changes
import { fakeDataLayer } from './fake/fake-data-layer';
import { kvDataLayer } from './kv/kv-data-layer'; // new, implements DataLayer
import type { DataLayer } from './types';

export const dataLayer: DataLayer = process.env.KV_URL
  ? kvDataLayer        // durable store when KV is configured
  : fakeDataLayer;     // in-memory fallback for local + demo
```

What the KV implementation does:

- The mutable, cross-request state goes to Redis: the orders list and the order counter.
  `createOrder` does an atomic `INCR` for the next reference (replacing
  `++store.orderCounter`) and pushes the order into a Redis list (replacing
  `store.orders.unshift`). `getOrders` and `getOrder` read from Redis. Now any instance
  that handles the confirmation or the ledger read sees the same shared state, so
  `/order/[ref]` and `/command/orders` are reliable, not best-effort.
- The immutable, derivable data stays seed-computed: collections, products, customers,
  and the KPI/chart aggregates are still produced deterministically from the seed. There
  is no reason to store what every instance can rebuild identically.

No caller changes — not a page, not a route, not a test — because every one of them
imports `dataLayer` from `src/lib/data-layer/index.ts` and nothing else. That is the
payoff ADR-0002 was protecting: when the loop needs to be bulletproof, the upgrade is
one line and a new file behind the seam, with no app-code change. It is designed and
ready; we ship the in-memory demo now and reach for it when we want the loop guaranteed.
See ADR-0004 (`knowledge-base/decisions/0004-vercel-serverless-state.md`) for the
decision, and the learnings entry for 2026-06-07 for the rule it produced.
