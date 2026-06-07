# Data layer — the seam

One seam, one law. All data flows through `src/lib/data-layer`. The seam exists so
that swapping fake data for real data is a one-file change.

## The seam law

1. All data flows through `src/lib/data-layer`. Nothing else reaches the data.
2. No component and no route imports `faker` or a fixture file directly. Ever.
3. The client never sets a price. The server resolves price inside the data-layer.
4. Swap-to-real is one file. Replace the data-layer implementation; the rest of the
   app does not change.

If you find yourself importing `faker`, a fixture, or a raw data file from a
component, page, route handler, or test — stop. That is the seam breaking. Route the
access through the data-layer instead.

## The DataLayer contract

The data-layer exposes a single typed interface. Today it is backed by seeded
`faker`; tomorrow it can be backed by a real service. Callers depend only on this
shape, never on the implementation.

- `getCollections()` — returns the list of collections for the store.
- `getProduct(id)` — returns one product, with its price resolved server-side.
- `createOrder(input)` — validates input with `zod`, resolves prices server-side,
  returns the created order. The client sends items and quantities, never amounts.
- `getOrders()` — returns orders for the command surface.
- `getKpis()` — returns the console KPIs (counts, revenue, stock) as plain numbers.

All inputs are validated with `zod` at this boundary. All outputs are typed from
`src/lib/types.ts`. No method returns a `faker` object or a fixture shape; each
returns a domain type.

## Price is resolved server-side

The client never sends, computes, or trusts a price. On `createOrder`, the client
sends product ids and quantities only. The data-layer looks up each product, resolves
its price, totals the order, and returns the result. This is non-negotiable: it is
how the swap-to-real boundary stays honest and how the store stays trustworthy.

## Swap-to-real

When real data arrives, replace the implementation behind the DataLayer interface in
`src/lib/data-layer`. The `faker` calls disappear, the method signatures stay, and no
component, page, route, or test changes. One file. That is the whole point of the
seam.

See the decision record: [../decisions/0002-data-seam.md](../decisions/0002-data-seam.md).
