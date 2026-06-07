# ADR-0002: One in-memory data seam

## Context

Omakase is one Next.js app with two surfaces — store and command — built without a
real backend or real data. We still need products, collections, orders, and KPIs to
build and test against. Two risks follow:

- If components, routes, and tests reach for `faker` or fixtures directly, fake-data
  access spreads through the whole app. Replacing it with a real service later
  becomes a large, error-prone change touching many files.
- If the client computes or sends prices, the store's trust is forfeit and the future
  real-backend boundary is dishonest from day one.

Options considered: (a) scatter `faker` calls where data is needed; (b) a fixtures
folder imported around the app; (c) a single data-layer seam that every caller goes
through. Options (a) and (b) make the real-data swap costly and leak the seam.

## Decision

We adopt one in-memory data seam at `src/lib/data-layer`.

- All data flows through `src/lib/data-layer`. Nothing else touches the data.
- No component, route, page, or test imports `faker` or a fixture directly.
- The data-layer exposes a typed contract: `getCollections`, `getProduct`,
  `createOrder`, `getOrders`, `getKpis`. Inputs are validated with `zod`; outputs are
  typed from `src/lib/types.ts`.
- The client never sets a price. The server resolves price inside the data-layer.
  `createOrder` receives ids and quantities, resolves prices, and totals server-side.
- `faker` is seeded and deterministic, imported only inside the data-layer.
- Swap-to-real is a one-file change: replace the implementation behind the DataLayer
  interface; no caller changes.

## Status

Accepted, 2026-06-07.

## Consequences

- The real-data migration is one file. The seam's whole value is this property; we
  protect it.
- Tests are deterministic because the seed is fixed and the data shape is stable.
- The store stays trustworthy: prices cannot be tampered with from the client.
- The cost: every data access must route through the data-layer, even when a direct
  `faker` call would be quicker. That discipline is the rule the team now holds. A
  lint and review should reject any direct `faker` or fixture import outside the seam.
