# Architecture

This document explains how the Omakase codebase is organized and *why* it is shaped
this way. It is written for a student reading the repo for the first time. Wherever a
claim matters, a real file path is given — open it and look.

Omakase is a fictional Japanese luxury label. The codebase is a single Next.js 16 app,
but it serves **two surfaces**: a customer storefront and an operator command center.
There is no real backend and no database. Both surfaces read and write the same
in-memory fake data through one narrow interface called *the seam*. The whole app
proves itself with one fact: a checkout on the storefront creates an order that
appears in the command center, because both surfaces are the same running process
reading the same object in memory.

## 1. The big picture

Two surfaces, one seam, one process.

```mermaid
flowchart TB
  subgraph proc["One Node process (next start)"]
    direction TB
    store["Storefront UI<br/>app/(store)"]
    command["Command center UI<br/>app/(command)"]
    api["Route handlers + Server Components"]
    seam["DataLayer interface<br/>src/lib/data-layer/index.ts"]
    mem[("In-memory store<br/>globalThis.__omakaseStore")]

    store --> api
    command --> api
    api --> seam
    seam --> mem
  end

  shopper(["Shopper"]) --> store
  operator(["Operator (signed in)"]) --> command
```

The two surfaces are App Router **route groups** — folders wrapped in parentheses so
the name does not appear in the URL. `app/(store)` is public; `app/(command)` is
gated behind a login. They never import each other's components. Everything they have
in common — products, orders, customers, KPIs — they reach only through the seam.

## 2. Directory map

The parts that matter, annotated. Open `src/` and follow along.

```
src/
  app/
    (store)/            # customer storefront route group — public
      page.tsx                  # home
      collections/              # collection index + [slug]
      products/[slug]/page.tsx  # product detail page (PDP), reads dataLayer.getProduct
      cart/  checkout/          # cart + checkout pages
    (command)/          # operator console route group — gated
      layout.tsx                # auth gate #2 (see §6)
      command/orders/page.tsx   # the order ledger, reads dataLayer.getOrders
      command/{products,customers,analytics,agents}/
    order/[ref]/page.tsx        # order confirmation, reads dataLayer.getOrder
    login/page.tsx              # operator sign-in
    api/                        # route handlers (REST-ish endpoints)
      checkout/route.ts         # POST: the only write the storefront makes
      {orders,products,customers,kpis}/route.ts
    globals.css                 # Tailwind v4 @theme — the Sand+Clay tokens
  lib/
    types.ts                    # the domain contract: Product, Order, Customer, Kpis…
    schemas.ts                  # zod input schemas (checkoutSchema, loginSchema)
    data-layer/                 # THE SEAM (see §3)
      index.ts                  # the one-line swap point
      types.ts                  # the DataLayer interface + CreateOrderInput
      fake/                     # the in-memory implementation
        fake-data-layer.ts      # implements DataLayer over the store
        store.ts                # the globalThis-pinned singleton
        seed/                   # deterministic seed data (faker)
    auth/{session.ts,actions.ts}  # jose JWT session + login/logout
  components/
    ui/                         # Sand+Clay primitives (Button, Card, PriceTag…)
    store/                      # storefront-only components (cart, checkout form)
    command/                    # console-only components (tables, charts, nav)
proxy.ts                        # Next 16 middleware (auth gate #1) — at repo ROOT
e2e/                            # Playwright tests; selectors.ts is the test-id list
```

One detail worth pausing on: the middleware lives at `proxy.ts` in the repo root, not
`src/middleware.ts`. Next.js 16 renamed the middleware convention from `middleware.ts`
to `proxy.ts`. See `knowledge-base/standards/stack.md` for the framework gotchas the
team verified against live docs before building.

## 3. The seam — the heart of the design

Every read and write of domain data goes through one TypeScript interface. Open
`src/lib/data-layer/types.ts`:

```ts
export interface DataLayer {
  getCollections(): Promise<Collection[]>;
  getProducts(filter?: { collectionSlug?: string; available?: boolean; q?: string }): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  createOrder(input: CreateOrderInput): Promise<Order>;
  getOrders(): Promise<Order[]>;
  getOrder(ref: string): Promise<Order | null>;
  getCustomers(): Promise<Customer[]>;
  getKpis(): Promise<Kpis>;
}
```

Notice the methods all return **domain types** from `src/lib/types.ts` — `Product`,
`Order`, `Customer`, `Kpis`. They never leak a `faker` object or a fixture shape.
Callers depend on this interface, never on the implementation behind it.

### The singleton, pinned to globalThis

The data lives in plain JavaScript objects in memory. Open
`src/lib/data-layer/fake/store.ts` — the last two lines are the trick:

```ts
const g = globalThis as unknown as { __omakaseStore?: FakeStore };
export const store: FakeStore = (g.__omakaseStore ??= create());
```

Why pin it to `globalThis`? In development, Next.js hot-reloads modules. A plain
`const store = create()` would be re-created on every reload, and a new order placed
before the reload would vanish. Pinning the store to a `globalThis` property means it
survives module re-evaluation: `??=` only runs `create()` the first time. The store is
built once and shared by everything in the process.

### Why one process means shared state

This is the whole reason the demo works. The storefront and the command center are not
two servers talking over a network — they are two route groups in **one** Next.js app.
When a checkout calls `store.orders.unshift(order)` (see `createOrder` in
`fake-data-layer.ts`), and a moment later the orders page calls
`dataLayer.getOrders()` (see `src/app/(command)/command/orders/page.tsx`), both touch
the same `store.orders` array. No serialization, no sync, no eventual consistency. The
order is simply *there*.

This is also why the Playwright suite must run both surfaces in **one** process. If the
storefront and console ran as separate servers, they would have separate memory and the
proof would fail. See `e2e/full-loop.spec.ts`.

### Swap to a real backend: one line

Open `src/lib/data-layer/index.ts` in full — it is the entire public surface of the
seam:

```ts
import { fakeDataLayer } from './fake/fake-data-layer';
import type { DataLayer } from './types';

/**
 * The single swap point. Replace `fakeDataLayer` with a real implementation
 * (Postgres, an API client, etc.) here and nothing else in the app changes.
 */
export const dataLayer: DataLayer = fakeDataLayer;
```

To move to a real database, you write a class that implements `DataLayer` and change
exactly one line: `export const dataLayer: DataLayer = realDataLayer`. Every page,
route, and test imports `dataLayer` from this file, so none of them changes. That is the
point of the seam, stated as a law in `knowledge-base/standards/data-layer.md`: *"All
data flows through `src/lib/data-layer`. Nothing else reaches the data."* No component,
page, or test ever imports `faker` directly.

## 4. The price rule

The client is never trusted with money. This is enforced at the schema. Open
`src/lib/schemas.ts`:

```ts
export const checkoutSchema = z.object({
  customer: z.object({ name: z.string().min(1).max(120), email: z.string().email() }),
  items: z.array(z.object({
    productSlug: z.string().min(1),
    qty: z.number().int().min(1).max(99),
  })).min(1),
});
```

There is **no `price` field** in the checkout body. The client posts only a name, an
email, and a list of `{ productSlug, qty }`. The browser literally cannot send a price.

Where does the price come from, then? The server resolves it. Open `createOrder` in
`src/lib/data-layer/fake/fake-data-layer.ts`:

```ts
const product = store.products.find((p) => p.slug === item.productSlug);
if (!product) throw new Error(`Unknown product: ${item.productSlug}`);
const unitPrice = product.price;   // resolved server-side, never from the client
```

The storefront *displays* prices (the cart context keeps a `price` field for the
summary line), but that number is "display only; checkout never posts a price" — see
the comment in `src/components/store/cart-context.tsx`. The authoritative total is
computed by the server from the catalog. This keeps the swap-to-real boundary honest:
a real store can never be tricked into selling a $580 bomber for $1.

## 5. A checkout, end to end

Here is the full loop — the behavior `e2e/full-loop.spec.ts` proves.

```mermaid
sequenceDiagram
  participant B as Browser (storefront)
  participant PDP as PDP /products/:slug
  participant Cart as Cart (localStorage)
  participant API as POST /api/checkout
  participant DL as dataLayer.createOrder
  participant Store as store.orders (memory)
  participant Conf as Confirmation /order/:ref
  participant Cmd as /command/orders

  B->>PDP: view product (dataLayer.getProduct)
  B->>Cart: add to order (slug, qty)
  B->>API: POST customer + items (productSlug, qty)
  API->>API: checkoutSchema.safeParse(body)
  API->>DL: createOrder(parsed.data)
  DL->>Store: resolve prices, build order, unshift()
  DL-->>API: Order (reference OMK-10051, total)
  API-->>B: 201 with the order
  B->>Conf: navigate to /order/OMK-10051
  Conf->>DL: getOrder(ref), render confirmation
  Note over Cmd: operator signs in, opens ledger
  Cmd->>DL: getOrders(), same store.orders array
  Cmd-->>Cmd: the new order is row 1
```

Follow it in the real files:

1. **PDP** (`src/app/(store)/products/[slug]/page.tsx`) is a Server Component that
   awaits `dataLayer.getProduct(slug)`.
2. **Add to cart** updates the client cart context, persisted to `localStorage` under
   the key `omk-cart`.
3. **Checkout** (`src/components/store/CheckoutForm.tsx`) maps cart items to
   `{ productSlug: i.slug, qty: i.qty }` and POSTs to `/api/checkout`.
4. **The route handler** (`src/app/api/checkout/route.ts`) validates with
   `checkoutSchema`, calls `dataLayer.createOrder`, and returns `201 { order }`.
5. **Confirmation** (`src/app/order/[ref]/page.tsx`) reads the order back with
   `dataLayer.getOrder(ref)`.
6. **The ledger** (`src/app/(command)/command/orders/page.tsx`) reads
   `dataLayer.getOrders()` and the order is already there.

Both `/order/[ref]` and `/command/orders` set `export const dynamic = 'force-dynamic'`
so they always read the live store instead of a cached render.

## 6. Auth — the double gate

The console is protected twice, on purpose.

**Gate 1 — the proxy (middleware).** Open `proxy.ts` at the repo root. It runs before
any `/command/*` request reaches a page, reads the session cookie, verifies the JWT,
and redirects to `/login` if it is missing or invalid:

```ts
export const config = { matcher: ['/command/:path*'] };
```

**Gate 2 — the layout.** Open `src/app/(command)/layout.tsx`. The Server Component
layout *also* calls `getSession()` and redirects when there is no session:

```ts
const session = await getSession();
if (!session) redirect('/login');
```

Why both? Because in Next.js, middleware is a routing-layer filter, not a substitute
for an authorization check inside the rendering path. A page or Server Action can be
reached in ways the matcher does not anticipate; relying on the proxy alone would put
the only lock on the door frame, not the door. The layout gate sits directly in front
of every console render, so even if the proxy were bypassed or misconfigured, the data
never renders without a valid session. Defense in depth: the proxy turns most
unauthenticated traffic away cheaply; the layout is the real lock.

The session itself is a signed JWT. Open `src/lib/auth/session.ts`: it uses **jose**
(`SignJWT` / `jwtVerify`, HS256, 8-hour TTL) over a secret in `AUTH_SECRET`, stored in
an `httpOnly` cookie named `omk_session`. Login and logout are Server Actions in
`src/lib/auth/actions.ts` (the demo operator is `operator@omakase.jp` / `omakase`).
This is fake-auth for the console only — there is no real identity provider.

## 7. Server vs Client components, and the token system

The default is **Server Components**. A file is server-side unless it opens with
`"use client"`. The standard (`knowledge-base/standards/components.md`) is strict about
when that directive is allowed: interactivity, React hooks, or charts — nothing else.
Data is fetched and resolved in Server Components through the seam, then passed down as
plain typed props. Client components stay small and live at the leaves: the cart
context, the checkout form, the Recharts charts, the TanStack tables.

This split produced one real build bug worth knowing. The button styling helper
`buttonClasses` is needed by both a client `Button` and a server-rendered styled
`<Link>` (see the order confirmation page). It originally lived in a `"use client"`
module, which broke the build when a Server Component imported it. The fix was to move
it to a server-safe module with no directive — open
`src/components/ui/button-classes.ts` and read the comment at the top. The lesson:
shared helpers called from both sides must not carry `"use client"`.

**Tokens, never raw hex.** Colors and radii are defined once, in Tailwind v4's CSS-first
`@theme` layer. Open `src/app/globals.css`:

```css
@theme {
  --color-paper: #F3EEE6;
  --color-ink:   #21201C;
  --color-accent:#B0744F;   /* "Clay" */
  /* …Sand + Clay palette… */
  --radius-card: 12px;
}
```

There is no `tailwind.config.js`; v4 configures from CSS. Components reference tokens by
name (`bg-paper`, `text-ink`, `bg-accent`, `rounded-card`) and **never** write a raw
hex value. "Never invent a hex" is a hard rule. Defining the palette in one place keeps
the two surfaces visually coherent and means a brand change is a single-file edit.

## 8. Determinism

The fake data is the same on every run. Open
`src/lib/data-layer/fake/seed/seed.ts`:

```ts
export const SEED = 20260607;
export function reseed(offset = 0): void { faker.seed(SEED + offset); }
```

`faker` is deterministic given a fixed seed **and a fixed call order**. So the seed
builders are careful: in `seed/products.ts`, `buildProducts()` calls `reseed(0)` first,
then makes the *same number* of `faker` calls per product regardless of branches — only
the numeric range differs (limited items get low inventory, others high), never the
call count. Read the comment near line 477:

> *"One faker call per field, identical call COUNT per item regardless of branch — only
> the numeric RANGE differs so determinism holds."*

The seed produces exactly 40 products, 6 collections, 24 customers, and 50 orders, the
same every time. This is what makes the catalog stable across reloads and what lets the
Playwright gate assert on real values without flaking. New orders placed at runtime get
references above the seeded range (`store.orderCounter` starts at `SEED_ORDER_REF_MAX`),
so a fresh checkout never collides with seed data.

---

## Where to read next

- The seam law and the swap-to-real rationale: `knowledge-base/standards/data-layer.md`
- The framework gotchas the team verified (Next 16 `proxy.ts`, Tailwind v4, jose,
  faker): `knowledge-base/standards/stack.md`
- The proof, end to end: `e2e/full-loop.spec.ts`
- The two real build/test bugs and their fixes: `knowledge-base/learnings/README.md`
- How the app was built by an AI-native team: `docs/build-process/`
