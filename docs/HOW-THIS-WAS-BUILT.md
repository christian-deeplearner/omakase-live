# How This Was Built

This is the teaching document for Omakase. It explains how the app was built by an
AI-native team — running inside Claude Code — step by step, so you can follow the
method and reuse it on your own project. The goal is the method, not the product.

## The idea, in one paragraph

Omakase is a fictional high-end Japanese label ("Leave it to us." / お任せ). It is one
Next.js 16 app with two surfaces: a customer storefront under `app/(store)` and an
operator command center under `app/(command)`. Both read and write through one
deterministic, in-memory, fake-data seam at `src/lib/data-layer`. There is no real
backend and no real data. The app proves itself with a single fact: **a checkout on
the storefront creates an order that immediately appears in the command center** —
because both surfaces read the same seam inside one running process. If that one
behavior holds, the architecture holds.

The team that built it worked the way a real team would, but every teammate was an
agent: a memory base first, then a harness of agents and rules, then a gated build
that ends in green tests. The orchestration was deterministic — Claude Code's
Workflow tool fans work out to several agents at once and collects their results.

## The method, at a glance

```mermaid
flowchart TD
    A[Design fan-out<br/>5 read-only architects in parallel] --> B[Human approves the plan]
    B --> C[Foundation<br/>3 agents, disjoint files]
    C --> D[Surfaces<br/>design system, then store + command in parallel]
    D --> E[Verify<br/>orchestrator drives the gates to green]
    E --> F[Ship<br/>git commit + local prod preview]
```

Each phase is a real workflow script, checked into `docs/build-process/`. Those
scripts contain the exact prompt each agent was given — open them and read the
prompts; they are the most honest record of how the work was specified.

The principle that shapes every phase: **two route groups is a team; two agents in
one file is a conflict.** Agents run in parallel only when they own disjoint files.

---

## Phase 1 — Design fan-out (plan first)

**Script:** `docs/build-process/00-design-fanout.workflow.mjs`
**Output:** `docs/build-process/00-approved-plan.md`

Before any code, the human wrote a detailed brief. Then **five read-only "architect"
agents ran in parallel**, each designing one facet:

- architecture + the data seam
- the Sand+Clay design system
- the AI-native team harness + memory base
- content and the product catalog
- QA and the verification gate

They were read-only on purpose — architects design, they do not type. Their second
job was to **verify current framework facts against live docs**, because model
knowledge goes stale. That verification step caught four things that would have
broken the build:

- Next.js 16 renamed `middleware.ts` to `proxy.ts`.
- Tailwind v4 is CSS-first (`@theme` in CSS) with no `tailwind.config.js`.
- faker is deterministic only by seed plus call order.
- Playwright must run **both surfaces in one process**, or the in-memory seam splits
  and every cross-surface test goes falsely red.

Open the script and read the `SHARED` constant near the top — it is the common
context every architect received. Then read the five entries in the `prompts` array;
each one is a full facet brief. The five specs were synthesized into one plan, which
the human approved. **Read `00-approved-plan.md`** — its "Reconciled decisions"
section shows how conflicting architect proposals were resolved into one set of pins.

**The gate here is human approval.** Nothing is built until the plan is signed off.

---

## Phase 2 — Foundation (the shared spine)

**Script:** `docs/build-process/01-foundation.workflow.mjs`

Three agents ran in parallel, each owning a disjoint slice of the repo:

| Agent | Owns | Produces |
| --- | --- | --- |
| fullstack-engineer | `package.json`, config, `src/lib/**`, `src/app/{layout,globals.css,providers}`, `src/content/**`, `proxy.ts`, `e2e/selectors.ts` | the contract + the seam |
| memory | `CLAUDE.md`, `knowledge-base/**` | the context the team reads |
| harness | `.claude/**` | agents, settings, the guard hook, the gated workflow |

The engineer wrote the **contract** — `src/lib/types.ts` is the single source of truth
for every domain type — and the **seam**: `src/lib/data-layer/types.ts` defines the
`DataLayer` interface, and `src/lib/data-layer/fake/**` implements it over an in-memory
store seeded with 40 products, 6 collections, 24 customers, and 50 historical orders.
The Sand+Clay color tokens went into `src/app/globals.css` (and nowhere else), auth
into `src/lib/auth` using `jose`, and so on. The engineer **self-verified** before
returning: `pnpm install` succeeded and `tsc --noEmit` was clean. There were no pages
yet, so the lib, content, and seam had to compile standalone.

Open `01-foundation.workflow.mjs` and read section 2 of `foundationPrompt` — it pins
the exact `types.ts` model. Read section 3 — it specifies the `DataLayer` method
signatures and the rule that `createOrder` resolves price server-side. The agent had
to code against that spec, then return the **actual** exported signatures in its
result, so the next phase could code against reality rather than the plan.

**The gate here:** `pnpm install` succeeds and `tsc --noEmit` is clean.

---

## Phase 3 — Surfaces (build the two surfaces)

**Script:** `docs/build-process/02-surfaces.workflow.mjs`

This is a **staged** workflow, not a single fan-out:

1. **Design system first.** The `ui-ux-designer` agent built the Sand+Clay primitives
   under `src/components/ui/*` — `Button`, `Badge`, `Card`, `Display`, `PriceTag`,
   `Field`, `TableShell`, `KpiStat`, and the rest. Nothing downstream can be built
   until these exist, so this stage runs alone.

2. **Store and command in parallel, on disjoint files.** The storefront agent owned
   `src/app/(store)/**`, `src/app/api/checkout/route.ts`, `src/app/order/**`, and
   `src/components/store/**`. The command agent owned `src/app/(command)/**`,
   `src/app/login/**`, the operator API routes, and `src/components/command/**`. They
   never touched the same file.

3. **QA last.** The `qa` agent wrote the Playwright suite under `e2e/**`.

Every agent coded against the **fixed contract** from Phase 2 — the types, the seam
methods, the content keys, and the shared test-id list in `e2e/selectors.ts`. Open
`02-surfaces.workflow.mjs` and read the `CONTRACT` constant: it is the exact, frozen
description of what was already on disk, handed to each surface agent so none of them
had to guess an interface. Notice the rule repeated in every prompt: the client sends
only `{ productSlug, qty }` to checkout — **structurally it cannot send a price**,
because there is no price field in the checkout schema.

**The gate here:** each agent ran `tsc --noEmit` on its own files before reporting
done, ignoring errors in files another agent owned that run.

---

## Where it got hard

Parallel agent builds are not magic. The honest record is in
`knowledge-base/learnings/README.md` — an append-only log. Three lessons are worth
studying.

### 1. The storefront agent stalled

The storefront agent wrote the storefront **components** and then its retries timed
out — before it wrote the storefront **pages** and the `/api/checkout` route. Nine
files were left unfinished. The **orchestrator** (the main Claude loop driving the
workflow) finished those nine files by hand. The lesson is structural: an agent can
do most of a job and still not land it, so **the orchestrator owns integration**.
Parallelism gets you most of the way; a human-or-orchestrator closes the gap.

### 2. A `"use client"` boundary broke the build

`next build` failed prerendering `/` with: "Attempted to call `buttonClasses()` from
the server but `buttonClasses` is on the client." The helper lived in `Button.tsx`,
which carries `"use client"`, and a Server Component imported it. A function exported
from a client module is a client reference and cannot run on the server. The fix was
to move the pure helper to a server-safe module, `src/components/ui/button-classes.ts`
(no directive), and import it from there.

> Prevention rule: pure helpers — class-name builders, formatters — live in modules
> without `"use client"`. Only components that need interactivity carry the directive.

### 3. A stale server gave a false red

The first `pnpm test:e2e` run failed all four specs: the home page showed zero
collection cards, login did nothing. The cause was not the code. An earlier build
agent had left a `next-server` listening on port 3000, and Playwright's
`reuseExistingServer` connected to that stale process instead of building fresh.
Killing the listener fixed the run with no code change.

> Prevention rule: before running e2e locally, ensure no server holds the target port
> (`lsof -iTCP:3000 -sTCP:LISTEN`), or set `reuseExistingServer: false`.

Read the full log in `knowledge-base/learnings/README.md`. The format is deliberate —
every entry names *what broke*, *root cause*, *fix*, and a *prevention rule*. The
prevention rule is the point; without it, the lesson is lost.

---

## Phase 4 — Verify (drive the gates to green)

The orchestrator ran the gates and fixed what they surfaced. The gates are binary —
each is a literal command that either exits clean or it does not. They are defined in
`.claude/workflows/new-feature.md`:

1. `tsc --noEmit` — zero type errors (strict TS, no `any`).
2. `eslint . --max-warnings 0` — zero warnings. Real fixes here: an empty interface
   became a type alias; a setState-in-effect rule was disabled for one legitimate
   hydration effect; two unused imports were removed; and the React Compiler's
   `incompatible-library` advisory was turned off for TanStack Table (an advisory with
   no signal, never a correctness rule).
3. `next build` — exit 0.
4. The Playwright full loop, **run twice** to catch flake (`workers: 1`, `retries: 0`,
   so flake stays visible).
5. A **voice lint** — grep the 122 banned terms in
   `knowledge-base/voice/banned-words.md` across the storefront copy, expecting zero
   hits.

Two of those gates exposed the build/test bugs described above: the `"use client"`
boundary break (caught by `next build`) and the stale-server false red (caught by the
e2e run). Both were fixed and written up.

**The proof is `e2e/full-loop.spec.ts`.** It does the real thing: browse a product,
add to cart, check out with a unique per-run email, read the `OMK-#####` reference and
total off the confirmation page, log into `/command`, and assert the **exact** order
row shows the same reference, customer, and total. No mock sits in the assertion path.
This is the difference between asserting behavior and proving it.

---

## Phase 5 — Ship

The work was committed to git. The review link is a **local production preview**
(`next build && next start` on localhost) — a reviewer can reproduce the full loop by
hand. There is no automatic deploy, by design. The guard hook at
`.claude/hooks/guard.sh` runs before every Bash tool call: it **hard-blocks**
`git push --force` (exit 2) and **flags** real production deploys for human approval.
Guardrails are code, not etiquette.

---

## Why this works

A few ideas do most of the load-bearing. They are worth taking with you.

**Memory base first.** `CLAUDE.md` has five sections — Who / What / Who-For /
How-We-Talk / What-We-Refuse — and `knowledge-base/**` holds the standards, voice, and
decisions. Every teammate reads this context before acting. The agents and the lint
literally grep those headings, so they are load-bearing, not decorative.

**The data seam.** Every read and write goes through the `DataLayer` interface.
Swapping to a real backend is one line in `src/lib/data-layer/index.ts`:

```ts
export const dataLayer: DataLayer = fakeDataLayer;
```

Replace `fakeDataLayer` and nothing else in the app changes. And the client never sets
a price — the server resolves it from the seam, and there is no price field in the
checkout schema to abuse.

**Disjoint-file parallelism.** Agents run in parallel only when they own separate
files. Two route groups is a team; two agents in one file is a merge conflict waiting
to happen.

**Binary gates.** PLAN → BUILD → VERIFY → SHIP, each settled by a literal command.
"Done" is not a judgment call; it is an exit code. See `.claude/workflows/new-feature.md`.

**Prove behavior, don't assert it.** The full-loop e2e is the proof the architecture
holds. A passing test that exercises the real path beats any claim in a README.

---

## Try it yourself

You can run a similar play on your own project:

1. **Write a brief, then fan out read-only architects.** Have each design one facet
   and *verify framework facts against live docs* before asserting. Synthesize their
   specs into one plan and approve it yourself before any code.
2. **Write the memory base and contract first.** A single source of truth for types, a
   seam interface every read/write passes through, and a `CLAUDE.md` your agents read
   before acting.
3. **Build in disjoint slices.** Foundation first; then a design system; then features
   in parallel on non-overlapping files. Freeze the contract so each agent codes
   against reality, not a plan.
4. **Gate everything with binary commands.** Type-check, lint at zero warnings, build,
   and an e2e test that proves the one behavior that makes your product real — run it
   twice.
5. **Own integration.** When an agent stalls, finish the job. Write down what broke and
   the prevention rule. The base compounds.

Start by reading the three workflow scripts in `docs/build-process/` alongside this
document. They are short, and they show exactly what each agent was told to do.
