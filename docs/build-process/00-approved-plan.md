# Omakase — Build Plan

> お任せ — "Leave it to us." A fictional high-end Japanese luxury label. One Next.js app,
> two surfaces (storefront + operator command center), one deterministic fake-data seam.
> Register: calm, spare, certain, anti-hype. **Hard rule: no wellness/somatic language in customer copy.**

## Context

Greenfield empty dir at `/Users/acunamatata/workspace/omakase-live` (no git). Toolchain ready:
**Node 24.11, pnpm 10.24, Playwright Chromium cached**. We are building Omakase from scratch as an
AI-native team would: memory base first, then the harness, then a gated PLAN→BUILD→VERIFY→SHIP build.
Five architect agents designed the facets in parallel and verified current framework behavior before asserting.

The product proves itself with one fact: **a storefront checkout creates an order that appears in the
command center** — both read the same seam.

---

## Reconciled decisions (resolving the architects' open questions)

- **Stack pins (verified June 2026):** `next@16.2.x` (Turbopack default, **`middleware.ts` is renamed → `proxy.ts`**, Node runtime, async `params`/`cookies()`/`headers()`), `react@19.2.x`, `typescript@~5.9` (NOT TS 6), `tailwindcss@4.x` + `@tailwindcss/postcss` (CSS-first `@theme`, no `tailwind.config.js`), `@tanstack/react-query@5`, `@tanstack/react-table@8`, `recharts@3` (client-only), `jose@6`, `@faker-js/faker` (latest stable, seeded), `zod@4`, `@playwright/test` (pin to a version matching the cached Chromium build). Exact pins, no `^`. Hand-roll config (no `create-next-app`).
- **Seam = in-memory module singleton**, `globalThis`-pinned to survive dev HMR. One `next start` = one process = both surfaces share one store. Pre-seed historical orders/customers (~40–60 orders, ~24 customers, faker-seeded) so KPIs/charts are populated on boot; storefront checkouts `unshift` new orders. Resets on restart — acceptable & documented. **No JSON-file persistence in v1.** Swap to a real backend = one line in `src/lib/data-layer/index.ts`.
- **URL scheme:** storefront at root (`/`, `/collections`, `/collections/[slug]`, `/products/[slug]`, `/cart`, `/checkout`, `/order/[ref]`); operator under **`/command/*`** (`/command`, `/command/orders`, `/command/products`, `/command/customers`, `/command/analytics`, `/command/agents`); `/login` public. Both are real route groups `app/(store)` / `app/(command)`; the `(command)` group's `layout.tsx` enforces auth and routes live under a `command/` segment for the URL prefix (simple single proxy matcher `/command/:path*`).
- **Auth:** single mock credential `operator@omakase.jp` / `omakase`; `jose` HS256 JWT in httpOnly cookie `omk_session`. **Double gate** (Next 16 requires it): `proxy.ts` redirects unauthenticated `/command/*` → `/login`, AND `(command)/layout.tsx` re-verifies via `getSession()`, AND operator API routes check the session. Login lands on `/command` (Overview).
- **Checkout = Route Handler** `POST /api/checkout`. Client sends only `{ customer, items:[{slug, qty}] }` — **structurally cannot send a price** (no price field in the zod schema). Server re-reads each price from the seam, computes totals, creates the order, returns it; client navigates to `/order/[ref]` (server-read confirmation, renders ref + total as visible text).
- **Join key:** `order.reference` = `OMK-#####`. Shown as visible text on the confirmation page and the command-center Orders row, and set as `data-order-id={reference}` on the row — the cross-surface assertion key.
- **Money:** stored as **integer minor units (cents)** on a single source of truth in `src/lib/types.ts`; one `CURRENCY` constant + `formatMoney()` in `utils.ts`. **Display = USD `$X.XX`** (e.g. `24000` → `$240.00`).
- **Execution:** **full build to green in one pass** — drive the whole team build (memory base → harness → seam → both surfaces → Playwright loop) until all gates pass twice and a local review link is ready, then the write-up. Checkpoint only on a hard blocker.
- **Lint:** Next 16 ESLint flat config (`eslint.config.mjs` + `eslint-config-next`); gate runs the linter at **0 warnings**.
- **Cache:** `cacheComponents` OFF (dynamic-by-default) so the command center reads fresh orders; command pages `export const dynamic = 'force-dynamic'` defensively.

---

## Phase 1 — Memory base (the context the team reads first)

- **`CLAUDE.md`** (repo root) — company operating doc, five H2 sections (load-bearing; agents/lint grep them): **Who / What / Who-For / How-We-Talk / What-We-Refuse**. Banks brand (name Omakase, tagline "Leave it to us.", secondary "The chef's selection.", positioning "Curated essentials, chosen for you. Considered, calm, and built to last."), the hard engineering rules, and the refusal list (hype / urgency theater / **wellness-somatic HARD BAN** / emojis / hallucinated facts).
- **`knowledge-base/`** — `voice/` (`register.md`, `banned-words.md` one-term-per-line for the lint, `examples.md`, plus importable `voice.ts` with `DO_LINES`/`DONT_LINES`), `customer/` (`personas.md`, `surfaces.md`), `standards/` (`stack.md`, `data-layer.md` = the seam law, `components.md`, `testing.md`), `decisions/` (ADR template + `0002-data-seam.md`), `learnings/` (append-only log), `index.md` (question→file map).

## Phase 2 — The harness (`.claude/`)

- **`.claude/agents/`** — six job descriptions (verified-current frontmatter: name, description, tools, model, color): **director** (orchestrates, holds gates, never writes code — opus), **tpm** (goal→ordered tasks w/ binary criteria), **cto** (architecture + build/type gate + sign-off — opus), **fullstack-engineer** (surfaces, seam, APIs — the one who types), **ui-ux-designer** (Sand+Clay, layout, restraint), **qa** (Playwright + verification gate). Sonnet for the rest.
- **`.claude/settings.json`** — agent teams enabled; a **`PreToolUse` guard hook** + static `permissions.deny` backstop.
- **`.claude/hooks/guard.sh`** — **hard-blocks** `git push --force`/`-f` (exit 2), **flags** prod deploys (`vercel --prod` / `deploy`) for human approval (`permissionDecision: ask`). `chmod +x`.
- **`.claude/workflows/new-feature.md`** — gated **PLAN → BUILD → VERIFY → SHIP**, each gate a checkbox + literal pass/fail command.

## Phase 3 — Foundation (shared spine; built once, before fan-out)

`package.json` (pinned) · `tsconfig.json` (strict + `noUncheckedIndexedAccess`, `@/*`→`src/*`) · `next.config.ts` (`cacheComponents:false`, `images.remotePatterns` for picsum) · `postcss.config.mjs` · `eslint.config.mjs` · `.env.local` (`AUTH_SECRET`) · `proxy.ts` · `src/lib/types.ts` (ONE source of truth) · `src/lib/utils.ts` (`cn`, `formatMoney`, `formatDate`) · `src/lib/schemas.ts` (zod boundaries) · the **seam**: `src/lib/data-layer/{index.ts, types.ts (DataLayer interface), fake/{store.ts, seed.ts, seed/*, fake-data-layer.ts}}` · `src/content/{store.ts, command.ts}` · `src/lib/auth/{session.ts, actions.ts}` · `src/lib/query/{client.ts, keys.ts}` · `src/app/{layout.tsx, globals.css (@theme tokens), providers.tsx}` · `src/lib/fonts.ts` (Geist/Geist_Mono/Newsreader) · `src/lib/chart-theme.ts`.

**Sand+Clay tokens** live only in `globals.css` `@theme` (palette non-inline so Recharts can read `var(--color-*)`; fonts via `@theme inline`). Never a raw hex in a component.

**Catalog (final):** 6 collections (kinari/sumi/ai/hinoki/kuro/shiro with glyph+tagline+character) and **exactly 40 products** (7/7/8/7/6/5), prices 8,000–58,000 minor units, Kuro = limited/numbered low-inventory drops, images `https://picsum.photos/seed/<slug>/900/1200`. Faker seeded with a fixed constant; generation is a fixed loop (order-stable) so the dataset is byte-identical every run.

## Phase 4 — Build the surfaces in parallel (disjoint files — the team)

Orchestrated as a workflow: `fullstack-engineer` and `ui-ux-designer` work **disjoint paths** (engineer = pages/routes/seam wiring; designer = `src/components/ui/*` primitives + tokens). Two route groups = a team; two agents in one file = a conflict.

- **Storefront `app/(store)`** — warm-paper editorial: hero ("Chosen for you. Made to keep."), collections index (the 6 as cards → ), collection pages, PDPs (server-resolved `PriceTag`, `add-to-cart`), cart, checkout, the **"Position" manifesto**, footer with **"Join the list" / drop-notify** CTA. Customer copy obeys the wellness ban.
- **Command center `app/(command)`** — operator console, dark `--panel` chrome, **"OMAKASE · OPERATOR"** label, **"LIVE · FAKE DATA"** honesty badge: Overview (KPIs + Recharts), Orders (TanStack Table), Products, Customers, Analytics, Agents. Login at `/login`.
- Shared primitives (`Button`, `Badge` incl. LIVE/gate tones, `Card`, `Hairline`, `Eyebrow`, `Display`, `PriceTag`, `Field`, `TableShell`, `KpiStat`, `SectionPanel`, `HonestyBadge`). Server by default; `"use client"` only for interactivity/hooks/charts. `data-testid` on every interactive element (shared list in `e2e/selectors.ts`).

## Phase 5 — Prove it (qa)

- `playwright.config.ts` — **ONE** `webServer` running `pnpm build && pnpm start` on a dedicated port (single process; the seam is in-memory — splitting servers = false red). `workers:1`, `retries:0` (flake stays visible).
- **Full-loop test** (`e2e/full-loop.spec.ts`): storefront PDP → add to cart → checkout (unique per-run email) → read `OMK-#####` + total off the confirmation → mock-login to `/command` → assert the **exact** order row (`[data-order-id="OMK-…"]`) shows the same ref / customer / total. No mock in the assertion path.
- Smokes: home renders exactly 6 collections; `/command/*` redirects unauthenticated → `/login`; valid login reaches Orders.

## Gates (binary — "done" = all green, twice)

1. `pnpm build` — exit 0.
2. `pnpm lint` — 0 warnings.
3. `pnpm typecheck` (`tsc --noEmit`) — 0 diagnostics (enforces strict / no `any`).
4. `pnpm test:e2e` — green, **run twice** to catch flake.
5. Voice lint — grep `knowledge-base/voice/banned-words.md` terms across `app/(store)` copy → zero hits.

## Phase 6 — Ship + write-up

- **Review link = local production preview** (`pnpm build && pnpm start`, localhost) — real prod deploys are blocked/flagged by the guard hook. Reviewer can reproduce the full loop by hand.
- Append a **decision** (`knowledge-base/decisions/`) and a **learning** (`knowledge-base/learnings/`) so the base compounds. Initialize git (no force-push; no auto prod-deploy).

## Verification (how you'll confirm it end-to-end)

`pnpm install` → `pnpm verify` (build + lint + typecheck + e2e×2 all green) → open `http://localhost:3000`: storefront browses 6 collections / 40 products; complete a checkout; log into `/command` (`operator@omakase.jp` / `omakase`); see your order at the top of Orders with matching reference + total. The Playwright full-loop test automates exactly this.

## Risks (carried from the architects)

- `proxy.ts` (not `middleware.ts`) + double-gate auth — proxy alone is insufficient in Next 16.
- Seam must be a true module singleton; e2e must run against `next start` (one process), not `next dev`.
- Faker determinism is call-order sensitive — fixed loops, equal call-count per branch.
- Accent-overuse is the most likely register failure; accent is interactive/emphasis only.
- Google Fonts fetched at build — needs network during `pnpm build`.
