# Learnings

Append-only. When something breaks, add an entry. Do not edit or delete past entries;
they are the record. Newest at the top, under the format below.

Each entry names four things:

- What broke — the observed failure, in plain terms.
- Root cause — why it happened, not just where.
- Fix — what was changed to recover.
- Prevention rule — the rule, lint, or test that stops it recurring. This is the
  point of the entry; without it, the lesson is lost.

## Format

```
## YYYY-MM-DD — short title

- What broke:
- Root cause:
- Fix:
- Prevention rule:
```

## Entries

## 2026-06-07 — In-memory state is not durable on serverless

- What broke: on Vercel the new-order loop is intermittent — a freshly placed order
  sometimes does not read back on its confirmation (`/order/[ref]`) and sometimes does
  not appear on the operator ledger (`/command/orders`).
- Root cause: the seam's store is pinned to `globalThis.__omakaseStore`
  (`src/lib/data-layer/fake/store.ts`), which is per-instance and ephemeral under
  Vercel's stateless Fluid Compute. The write lands on whichever instance handled the
  checkout; a later read is a separate request that may hit a different instance whose
  store never saw it. Warm-instance reuse hides the problem in quick manual clicks, which
  is why it looks fine until traffic fans out.
- Fix: for this public demo, document the limitation and ship as-is. Browsing and the
  seeded console (orders `OMK-10001..10050`, KPIs, charts) are deterministic from the
  fixed seed and reliable on every instance; the new-order loop is best-effort. The
  durable fix — a KV `DataLayer` behind the seam, a one-line swap in
  `src/lib/data-layer/index.ts` — is designed and deferred by choice (ADR-0004).
- Prevention rule: any state that must survive across requests in production must not
  live on `globalThis` or module scope — route it through a durable `DataLayer`. And
  never treat a single warm-instance click-through on Vercel as proof: gate on a 2x live
  smoke of only the reliable surface, and run the new-order loop as informational, not
  blocking.

## 2026-06-07 — A stale dev server gave false e2e reds

- What broke: the first full `pnpm test:e2e` run failed all four specs — the home page
  showed zero collection cards, login did nothing.
- Root cause: a build agent had left a `next-server` listening on port 3000 from an
  earlier, incomplete build. Playwright's `webServer.reuseExistingServer` (true off-CI)
  connected to that stale process instead of building and starting the current code.
- Fix: killed the listener on 3000; the re-run built fresh and all four specs passed.
- Prevention rule: before running e2e locally, ensure no server holds the target port
  (`lsof -iTCP:3000 -sTCP:LISTEN`), or set `reuseExistingServer: false`. In CI it is
  already false, so this is a local-only trap.

## 2026-06-07 — A client-only helper called from a Server Component broke the build

- What broke: `next build` failed prerendering `/` — "Attempted to call buttonClasses()
  from the server but buttonClasses is on the client."
- Root cause: `buttonClasses` was exported from `Button.tsx`, which carries
  `"use client"`. A Server Component (the home page) imported and invoked it; a function
  from a client module is a client reference and cannot run on the server.
- Fix: moved the pure helper to `src/components/ui/button-classes.ts` (no directive);
  `Button.tsx` and the barrel import from there.
- Prevention rule: pure helpers (class-name builders, formatters) live in modules
  without `"use client"`. Only components that need interactivity carry the directive.

## 2026-06-07 — `next lint` is gone in Next 16

- What broke: the planned `next lint` script does not exist in Next 16.
- Root cause: Next 16 removed the `next lint` command in favour of the ESLint CLI.
- Fix: lint via `eslint.config.mjs` (flat config, `eslint-config-next`); the gate is
  `eslint . --max-warnings 0`.
- Prevention rule: on Next 16+, wire ESLint flat config directly; do not rely on
  `next lint`. Silence only advisory rules with no signal (e.g. React Compiler's
  `incompatible-library` for TanStack Table), never real correctness rules.
