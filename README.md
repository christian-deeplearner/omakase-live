# Omakase

**Leave it to us.** — お任せ

**[Live demo →](https://omakase-live.vercel.app)**  ·  the storefront and the operator console, live on Vercel (fake data; see [deployment notes](docs/DEPLOYMENT.md)).

A fictional high-end Japanese luxury label, built as **one Next.js app with two surfaces** — a customer **storefront** and an operator **command center** — over **one deterministic fake-data seam**. No real data, no real backend, nothing for sale.

It exists to be read. This repository is a **teaching artifact**: a complete, production-shaped app that an **AI-native team built end to end** inside [Claude Code](https://claude.com/claude-code) — and a written record of exactly how. The brief, the agents, the orchestration workflows, the gates, and the two real bugs that got fixed along the way are all in here.

![Omakase storefront — home](docs/media/01-home.png)

---

## The one fact that proves it works

> A customer checks out on the storefront, and that exact order appears in the operator command center.

Both surfaces read the **same in-memory seam** in the **same process**. One Playwright test ([`e2e/full-loop.spec.ts`](e2e/full-loop.spec.ts)) drives the whole loop — add to cart → checkout → read the `OMK-#####` reference off the confirmation → log into the command center → assert the identical order row. No mock in the assertion path. That test is the definition of "done."

---

## What you'll learn from this repo

- **How an AI-native team actually ships** — plan-first, then a gated build run by specialized agents on disjoint files. See [docs/HOW-THIS-WAS-BUILT.md](docs/HOW-THIS-WAS-BUILT.md).
- **The data-seam pattern** — every read and write flows through one `DataLayer` interface; swapping fake data for a real backend is a **one-line change**. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- **Trust by construction** — the client never sets a price; there is no price field in the checkout schema, so it *can't*. The server resolves price inside the seam.
- **Memory-first context** — [`CLAUDE.md`](CLAUDE.md) + [`knowledge-base/`](knowledge-base/) are the shared operating doc every teammate (human or agent) reads before acting.
- **Guardrails as code** — a `PreToolUse` hook that blocks force-push and flags production deploys; a gated `PLAN → BUILD → VERIFY → SHIP` workflow with binary checks.
- **Modern stack done cleanly** — Next.js 16 (App Router, Turbopack, `proxy.ts`), React 19, TypeScript strict, Tailwind v4 CSS-first tokens, TanStack Table, Recharts, `jose`, seeded `@faker-js/faker`.

New here? Start with the **[Learning Path](docs/LEARNING-PATH.md)**.

---

## See it

| Storefront | Command center |
|---|---|
| ![Home](docs/media/01-home.png) | ![Operator overview](docs/media/05-command-overview.png) |
| ![A drop PDP](docs/media/03-pdp-kuro-bomber.png) | ![Orders ledger](docs/media/06-command-orders.png) |
| ![The Position manifesto](docs/media/04-position.png) | ![Analytics](docs/media/07-command-analytics.png) |

---

## Quickstart

**Prerequisites:** Node 20+ (built on 24), [pnpm](https://pnpm.io) 10+.

```bash
pnpm install
cp .env.example .env.local   # a demo AUTH_SECRET for the mock session

# Develop
pnpm dev                 # http://localhost:3000

# Operator login (the command center)
#   email:    operator@omakase.jp
#   password: omakase
```

Place an order on the storefront, then open `/command/orders` and watch it appear at the top of the ledger.

**Run the gates** (the same checks the build had to pass):

```bash
pnpm typecheck           # tsc --noEmit, strict, no `any`
pnpm lint                # eslint, 0 warnings
pnpm build               # next build
pnpm test:e2e            # Playwright — the full loop + smokes
pnpm verify              # all of the above, e2e run twice
```

> The Playwright config runs **one** `next build && next start` server, because the seam is in-memory — both surfaces must share one process. If a stray dev server is already on port 3000, free it first (`lsof -tiTCP:3000 -sTCP:LISTEN | xargs kill`).

---

## Architecture at a glance

```mermaid
flowchart LR
  subgraph store["app/(store) — storefront"]
    PDP[PDP] --> CART[Cart] --> CO[Checkout]
  end
  subgraph command["app/(command) — command center"]
    OV[Overview] --- OR[Orders] --- AN[Analytics]
  end
  CO -->|"POST /api/checkout — productSlug, qty"| SEAM
  SEAM[("src/lib/data-layer<br/>DataLayer interface<br/>in-memory singleton")]
  store -->|reads| SEAM
  command -->|reads| SEAM
  SEAM -.->|one-line swap| REAL[("real backend<br/>someday")]
```

- **Two route groups, one seam.** `app/(store)` is public; `app/(command)` is behind a mock `jose` login, double-gated by `proxy.ts` **and** the group layout.
- **The seam is the spine.** [`src/lib/data-layer/index.ts`](src/lib/data-layer/index.ts) exports one `dataLayer` singleton. Every page, route, and test goes through it. Nothing else imports `faker` or fixtures.
- **Server resolves price.** Checkout posts only `{ productSlug, qty }`; [`src/app/api/checkout/route.ts`](src/app/api/checkout/route.ts) re-reads the price from the seam and totals it server-side.
- **Deterministic data.** Seeded `faker` builds 6 collections, 40 products, 24 customers, and 50 historical orders — byte-identical on every run.

Full write-up: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

---

## How this was built (the AI-native team)

This app was orchestrated by a team of specialized agents, each with a job description in [`.claude/agents/`](.claude/agents/):

| Agent | Role |
|---|---|
| **director** | Orchestrates, holds the gates, never writes code |
| **tpm** | Turns the goal into ordered tasks with binary acceptance criteria |
| **cto** | Architecture, the build/type gate, final sign-off |
| **fullstack-engineer** | The surfaces, the seam, the API routes — the one who types |
| **ui-ux-designer** | The Sand+Clay design system and the calm restraint |
| **qa** | Playwright and the verification gate — proves behavior |

The build ran in gated phases, each a deterministic multi-agent workflow. **The actual scripts that built this app are checked in** — read them, including the exact prompts every agent received:

- [`docs/build-process/00-approved-plan.md`](docs/build-process/00-approved-plan.md) — the plan the human approved before any code
- [`docs/build-process/00-design-fanout.workflow.mjs`](docs/build-process/00-design-fanout.workflow.mjs) — five architects designing in parallel
- [`docs/build-process/01-foundation.workflow.mjs`](docs/build-process/01-foundation.workflow.mjs) — memory base + harness + the seam
- [`docs/build-process/02-surfaces.workflow.mjs`](docs/build-process/02-surfaces.workflow.mjs) — the two surfaces + the tests

It wasn't frictionless — an agent stalled mid-build, and two gate bugs had to be fixed. Those are documented honestly in [`knowledge-base/learnings/`](knowledge-base/learnings/) and narrated in **[docs/HOW-THIS-WAS-BUILT.md](docs/HOW-THIS-WAS-BUILT.md)**. The harness itself is explained in **[docs/THE-TEAM.md](docs/THE-TEAM.md)**.

---

## Project structure

```
omakase-live/
├─ CLAUDE.md                  # the company operating doc (read first)
├─ knowledge-base/            # voice, standards, decisions (ADRs), learnings
├─ .claude/                   # the AI team: agents, the guard hook, the gated workflow
├─ proxy.ts                   # Next 16 auth gate for /command/*
├─ src/
│  ├─ app/
│  │  ├─ (store)/             # storefront: home, collections, PDPs, cart, checkout
│  │  ├─ (command)/           # command center: overview, orders, products, analytics…
│  │  ├─ order/[ref]/         # the checkout confirmation (the cross-surface join key)
│  │  └─ api/                 # checkout (write) + operator reads (session-gated)
│  ├─ components/{ui,store,command}/   # Sand+Clay primitives + per-surface features
│  ├─ content/                # all on-voice copy (store.ts, command.ts)
│  └─ lib/
│     ├─ data-layer/          # THE SEAM — interface + in-memory fake impl + seed
│     ├─ types.ts             # one source of truth for domain types
│     ├─ auth/                # jose session + login/logout actions
│     └─ utils.ts             # cn(), formatMoney(), formatters
├─ e2e/                       # Playwright — full-loop.spec.ts is the proof
└─ docs/                      # this teaching material + build artifacts + media
```

---

## Tech stack

Next.js 16 · React 19 · TypeScript (strict, no `any`) · Tailwind CSS v4 (CSS-first `@theme` tokens) · TanStack Query + Table · Recharts · `jose` · `@faker-js/faker` (seeded) · `zod` · Playwright · pnpm.

---

## The brand, in brief

The register is calm, spare, certain — anti-hype. The voice is banked in [`knowledge-base/voice/`](knowledge-base/voice/), and a lint enforces it: **no wellness/somatic language, no urgency theater, no emojis** in customer copy. The six collections are the tasting menu — Kinari (生), Sumi (墨), Ai (藍), Hinoki (檜), Kuro (黒, the limited drop), Shiro (白).

---

## A note on the fiction

Omakase is **not a real company**. There are no real products, no real customers, no real orders, and no payment is ever taken. Product images are placeholders from [picsum.photos](https://picsum.photos). The "LIVE · FAKE DATA" badge in the command center says so on every screen. It is a demonstration of how to build — and how to teach building — not a store.

## License

[MIT](LICENSE). Use it, fork it, teach with it.
