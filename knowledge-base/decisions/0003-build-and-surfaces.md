# ADR-0003: Build orchestration and surface conventions

## Context

The first full build of Omakase was run by a team of agents working disjoint files,
gated PLAN → BUILD → VERIFY → SHIP. A handful of decisions were settled during the
build that the seam ADR did not cover. They are recorded here so the next iteration
starts from them rather than rediscovering them.

## Decision

- **One process, one store.** The fake-data seam is an in-memory module singleton,
  pinned on `globalThis` to survive dev reloads. Both surfaces are served by one
  `next start` process; a storefront checkout and the command-center read share the
  same memory. The store is pre-seeded (6 collections, 40 products, 24 customers, 50
  orders `OMK-10001..10050`); new orders begin at `OMK-10051`. State resets on
  restart — accepted for a demo, documented, not worked around.
- **URL scheme.** Storefront at the root; the operator console under `/command/*`
  (route group `app/(command)`, gated by its layout and `proxy.ts`); `/login` is
  public. The join key between surfaces is `order.reference` (`OMK-#####`), shown as
  visible text on the confirmation and the orders row, and set as `data-order-id`.
- **Command reads the seam directly.** Operator pages are Server Components marked
  `force-dynamic` that read the seam and pass data to client tables (TanStack Table)
  and charts (Recharts). A freshly placed order appears with no client fetch in the
  critical path. The GET API routes exist for completeness, session-gated.
- **Money is integer cents; display is USD `$X.XX`.** One `formatMoney` in
  `src/lib/utils.ts`. The client posts only `{ productSlug, qty }`; price is resolved
  server-side. There is no price field in `checkoutSchema`, so the client cannot send
  one.
- **Lint is ESLint flat config.** `next lint` was removed in Next 16. The gate is
  `eslint . --max-warnings 0` against `eslint.config.mjs` (`eslint-config-next`).
- **Pure helpers are server-safe.** Class-name builders (e.g. `buttonClasses`) live in
  a module without `"use client"` so Server Components can call them; only components
  carry the directive.

## Status

Accepted, 2026-06-07.

## Consequences

- The full loop is provable end to end by one Playwright test against one process.
- The next iteration inherits these conventions; changing them is a new ADR.
- The single-process, in-memory choice does not survive multiple workers or a restart.
  A real backend behind the DataLayer interface removes that limit without touching a
  caller — the property ADR-0002 protects.
