# Learning Path

A guided curriculum for reading and extending Omakase, from zero to confident.

Omakase is a fictional high-end Japanese luxury label ("Leave it to us." / お任せ). The
codebase is one Next.js 16 app with two surfaces — a customer storefront and an operator
command center — built over a single deterministic, in-memory fake-data seam. There is no
real backend and no real data. The project proves one idea: a checkout on the storefront
creates an order that immediately appears in the command center, because both surfaces
read and write the same seam inside one process.

This document teaches you the repo by reading it in order, then changing it in small,
verifiable steps. You do not need to know Next.js deeply to start, but you should be
comfortable running a few terminal commands.

## 1. Prerequisites and setup

You need Node 24+, [pnpm](https://pnpm.io/), and a terminal. From the repo root:

```bash
pnpm install        # installs deps from pnpm-lock.yaml
pnpm dev            # starts Next.js on http://localhost:3000
```

Open `http://localhost:3000`. That is the storefront. Browse a collection, open a product,
add it to the cart, and check out — you will land on an order confirmation page with a
reference like `OMK-10051`.

Then open `http://localhost:3000/command`. It will redirect you to `/login` (the command
surface is protected). Sign in with the demo operator:

```
email:    operator@omakase.jp
password: omakase
```

Go to **Orders**. The order you just placed is the top row. That round trip — storefront
checkout to operator ledger — is the whole thesis. Everything below explains how it works.

The scripts you will run as you learn (see `package.json`):

| Command | What it proves |
| --- | --- |
| `pnpm typecheck` | TypeScript is clean (`tsc --noEmit`). |
| `pnpm lint` | ESLint passes with zero warnings. |
| `pnpm build` | The app compiles and prerenders. |
| `pnpm test:e2e` | Playwright drives both surfaces in one process. |
| `pnpm verify` | Runs all of the above, e2e twice. The full gate. |

## 2. Read in this order

Read these files in sequence before changing anything. For each, open the file and look —
the paths are real.

```mermaid
flowchart LR
  A[CLAUDE.md] --> B[the seam<br/>src/lib/data-layer]
  B --> C[one storefront page<br/>collections/slug]
  C --> D[the checkout route<br/>api/checkout]
  D --> E[one command page<br/>command/orders]
  E --> F[the proof<br/>e2e/full-loop.spec.ts]
  F --> G[how it was built<br/>docs/build-process]
```

1. **`CLAUDE.md`** — the operating doc every teammate reads first. Five load-bearing
   headings: Who / What / Who-For / How-We-Talk / What-We-Refuse. It states the seam law
   ("All data flows through `src/lib/data-layer`") and the price rule ("The client never
   sets a price"). The deeper memory base is in `knowledge-base/`; start at
   `knowledge-base/index.md`, which maps a question to the file that answers it.

2. **The contract** — `src/lib/types.ts` is the single source of truth for domain types
   (`Product`, `Order`, `Collection`, `Kpis`, and the `CollectionSlug` union). Money is
   always integer **cents**.

3. **The seam** — `src/lib/data-layer/types.ts` defines the `DataLayer` interface (the
   methods every surface calls). `src/lib/data-layer/index.ts` is the swap point — eight
   lines:

   ```ts
   export const dataLayer: DataLayer = fakeDataLayer;
   ```

   `src/lib/data-layer/fake/fake-data-layer.ts` is the in-memory implementation. Read
   `createOrder` closely: it looks up each product by slug and resolves `unitPrice` from
   the server's own catalog. The client cannot influence price. The store itself lives in
   `src/lib/data-layer/fake/store.ts` — a module singleton stashed on `globalThis`, which
   is why a write from the storefront is visible to the command center within one process.

4. **The seed** — `src/lib/data-layer/fake/seed/`. Open `collections.ts` (6 collections)
   and `products.ts` (40 hand-authored products; faker fills inventory/rating/dates
   deterministically with `reseed(0)`).

5. **One storefront page** — `src/app/(store)/collections/[slug]/page.tsx`. It is a Server
   Component. It awaits `dataLayer.getCollection(slug)` and `dataLayer.getProducts(...)`
   and renders cards. No client JavaScript, no data fetching library — just a direct seam
   read on the server.

6. **The checkout route** — `src/app/api/checkout/route.ts`. The client POSTs only
   `{ customer, items: [{ productSlug, qty }] }`. The route validates with
   `checkoutSchema` (`src/lib/schemas.ts`) and calls `dataLayer.createOrder`. Notice the
   schema has **no price field** at all.

7. **One command page** — `src/app/(command)/command/orders/page.tsx`. Also a Server
   Component; it reads `dataLayer.getOrders()`, sorts newest-first, and hands rows to a
   client `OrdersTable`. `export const dynamic = 'force-dynamic'` is what makes a fresh
   order show up immediately.

8. **The proof** — `e2e/full-loop.spec.ts`. This single Playwright test browses, adds to
   cart, checks out, captures the order reference and total, signs in as the operator, and
   finds the exact row in the ledger by reference, customer, and total. The shared
   `data-testid` list both sides agree on is `e2e/selectors.ts`.

9. **How it was built** — `docs/build-process/`. Three real workflow scripts orchestrated
   AI agents to build this app: `00-design-fanout.workflow.mjs` (five read-only architects
   in parallel), `01-foundation.workflow.mjs` (seam, contract, memory base, harness), and
   `02-surfaces.workflow.mjs` (UI primitives, then both surfaces in parallel, then QA). The
   synthesized plan is `00-approved-plan.md`. Read the prompts — they show exactly what
   each agent was told. The gates the orchestrator drove to green are in
   `.claude/workflows/new-feature.md`.

## 3. Exercises

Do these in order. Each one names a goal, the files to touch, and the gate that proves it.

### Exercise 1 — Trace a checkout end to end (read-only)

**Goal:** understand the round trip without changing anything.

Follow the data: `src/app/(store)/checkout/page.tsx` renders
`src/components/store/CheckoutForm.tsx` (a client component). On submit it POSTs to
`/api/checkout` (`src/app/api/checkout/route.ts`), which calls `createOrder` in
`fake-data-layer.ts`, which `unshift`es the new order onto `store.orders`. The command
Orders page reads that same array.

**Verify:** `pnpm test:e2e`. Watch `e2e/full-loop.spec.ts` perform exactly this trace.

### Exercise 2 — Add a 41st product

**Goal:** add one product and see it in both surfaces.

Open `src/lib/data-layer/fake/seed/products.ts`. Add an entry to the `core` array — pick
an existing `collectionSlug` (for example `'shiro'`), give it a unique `slug`, a `price`
in cents, a `description`, and `materials`. Keep `isLimited: false` and the drop fields
`null`. The header comment says "Exactly 40 products" — you are deliberately making it 41.

**Verify:**
- `pnpm typecheck` — types stay clean.
- `pnpm dev`, then visit `/collections/shiro` (the storefront) and `/command/products`
  (the operator catalog). Your product appears in both, because both read the same seam.

### Exercise 3 — Add a new collection (harder)

**Goal:** add a seventh collection. This one touches the type system, not just data.

`CollectionSlug` in `src/lib/types.ts` is a closed union:

```ts
export type CollectionSlug = 'kinari' | 'sumi' | 'ai' | 'hinoki' | 'kuro' | 'shiro';
```

Add your new slug to that union first. Then add the collection object to
`src/lib/data-layer/fake/seed/collections.ts` (give it a unique `id`, `slug`, `name`,
single-kanji `glyph`, `tagline`, `character`, `blurb`, and the next `order` number). Add
at least one product in that collection in `products.ts`.

If you skip the union edit, TypeScript will reject the new slug in the seed — that is the
contract doing its job.

**Verify:**
- `pnpm typecheck` — must be clean. (Try it *before* editing the union to see the error.)
- `pnpm build` — confirms the new dynamic route prerenders.
- Visit `/collections/<your-slug>`.

### Exercise 4 — Try to make the client send a price (and watch it get rejected)

**Goal:** feel the price rule enforce itself.

The client never sets a price; the server resolves it. Prove this is real. In
`src/components/store/CheckoutForm.tsx`, find where the request body is built and try to
add a `price` field to an item, for example `{ productSlug, qty, price: 1 }`.

**Verify:** `pnpm typecheck`. The body is typed against `CreateOrderInput`
(`src/lib/data-layer/types.ts`), whose items are exactly `{ productSlug; qty }`. The extra
field is a type error. Even if you cast around the types and POST it, the server validates
with `checkoutSchema` in `src/lib/schemas.ts`, which has no `price` key, and `createOrder`
reads the price from its own catalog regardless. There is no path for a client price to
reach an order. Revert your change when you have seen it fail.

### Exercise 5 — Swap the seam

**Goal:** prove "swap to real is one file."

Create a second implementation of the `DataLayer` interface — for example
`src/lib/data-layer/stub/stub-data-layer.ts` — that satisfies every method in
`src/lib/data-layer/types.ts`. It can return empty arrays and throw on writes; the point
is the interface, not the behavior:

```ts
import type { DataLayer } from '../types';

export const stubDataLayer: DataLayer = {
  async getCollections() { return []; },
  async getCollection() { return null; },
  async getProducts() { return []; },
  async getProduct() { return null; },
  async createOrder() { throw new Error('stub: read-only'); },
  async getOrders() { return []; },
  async getOrder() { return null; },
  async getCustomers() { return []; },
  async getKpis() {
    return {
      revenue: 0, orderCount: 0, avgOrderValue: 0, unitsSold: 0,
      activeCustomers: 0, lowStockCount: 0, revenueByDay: [], ordersByCollection: [],
    };
  },
};
```

Then flip the one line in `src/lib/data-layer/index.ts` to point at `stubDataLayer`.

**Verify:** `pnpm typecheck` proves the stub satisfies the interface. `pnpm dev` shows
empty surfaces — no other file changed. Flip the line back to `fakeDataLayer` when done.
That single line is where a real Postgres or API client would plug in.

### Exercise 6 — Write a new Playwright assertion

**Goal:** add a check to the proof and run it.

In `e2e/full-loop.spec.ts`, after the confirmation block, add an assertion on the order
reference shape — for example that the trimmed `orderRef` is non-empty and longer than the
`OMK-` prefix. Use the existing `TID` keys from `e2e/selectors.ts`; if you need a new
selector, add the key there and the matching `data-testid` on the element, so both sides
stay in sync.

**Verify:** `pnpm test:e2e`. Both surfaces run in one Playwright server, which is what lets
the in-memory seam carry the order from storefront to command center.

> Two gotchas already recorded in `knowledge-base/learnings/README.md`: if e2e specs all
> fail with empty pages, a stale dev server may be holding port 3000 — Playwright reuses it
> off-CI. Kill it (`lsof -iTCP:3000 -sTCP:LISTEN`) and re-run. And pure helpers must not
> live in a `"use client"` module, or `next build` fails when a Server Component imports
> them.

## 4. Going further

You now understand the seam, the surfaces, the contract, and the gates. Concrete next
steps, in rough order of difficulty:

- **Back the seam with real persistence.** Write a `DataLayer` that reads and writes a
  JSON file or SQLite, and flip the line in `index.ts`. Nothing else in the app should
  change. If something else has to change, the seam was leaking — find the leak.

- **Add a command-center chart.** The analytics page
  (`src/app/(command)/command/analytics/page.tsx`) composes Recharts components from
  `src/components/command/` (for example `RevenueChart.tsx`). Add a new chart from an
  existing field on `Kpis`, or extend `getKpis` in the seam to compute a new metric — then
  surface it. Use the chart theme in `src/lib/chart-theme.ts`; never write a raw hex.

- **Respect the voice.** Any customer-facing copy you add must pass the voice lint: none of
  the 122 terms in `knowledge-base/voice/banned-words.md` may appear in the storefront copy.
  This is a real gate in `.claude/workflows/new-feature.md`. The command surface reports
  state in plain numbers; the store states, it does not sell.

- **Add a new agent role.** The AI team's roles live in `.claude/agents/` (director, cto,
  tpm, fullstack-engineer, ui-ux-designer, qa). Read one, then draft another — for example
  a docs writer — and trace how it would fit the gated PLAN → BUILD → VERIFY → SHIP flow.

- **Read the guardrails as code.** `.claude/hooks/guard.sh` hard-blocks `git push --force`
  and flags production deploys for human approval. There is no automatic deploy here; the
  review link is a local production preview (`pnpm build && pnpm start`). Understanding why
  is the last lesson: the orchestrator owns integration and shipping, and the gates are
  binary.

When in doubt, do what every teammate on this project does first: open `CLAUDE.md`, then
the file in `knowledge-base/` that answers your question, then the seam. Read before you
build.
