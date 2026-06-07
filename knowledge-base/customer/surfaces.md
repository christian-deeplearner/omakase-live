# Surfaces

One Next.js app, two surfaces, one data seam. The surfaces share a codebase and the
`src/lib/data-layer` seam. They do not share a voice or a reader.

## The two surfaces

- `app/(store)` — the storefront the buyer reads. Public, calm, spare.
- `app/(command)` — the console house staff operate. Internal, dense, legible.

Both are Server Components by default and read all data through the data-layer. See
[../standards/data-layer.md](../standards/data-layer.md).

## The store-vs-command contract

| | Store `app/(store)` | Command `app/(command)` |
| --- | --- | --- |
| Reader | discerning buyer (trusts the house) | house staff (running the house) |
| Goal | present, let the buyer decide | report state, let staff act |
| Voice | spare, material, certain | none; instrumentation only |
| Copy | one line plus plain facts | labels and numbers |
| Numbers | shown as price and quantity | shown as KPIs, counts, tables |
| Urgency | none (Kuro excepted) | n/a |
| Charts | rare, never decorative | Recharts, dense, scannable |
| Tables | product facts | TanStack Table, sortable |
| Tone test | "sounds like a quiet expert" | "reads fast, no ambiguity" |

## Rules that hold the line

- Voice never crosses. No marketing copy on the console; no KPIs or operator language
  on the store.
- The data is the same; the presentation is not. The store renders a product as a
  page; the console renders the same product as a row.
- Price is resolved server-side in the data-layer for both surfaces. Neither surface
  lets the client set a price. See the data-layer law.
- Every interactive element on both surfaces carries a `data-testid`.

## The Kuro exception

Kuro (黒, "black") is the single line where deliberate, limited-time framing is
allowed on the store. It is the one place urgency may appear, and only when a brief
explicitly invokes Kuro. Everywhere else on the store, urgency theater is banned. If
a brief asks for urgency outside Kuro, stop and flag the director.
