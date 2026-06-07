# The team

Omakase was not written by one engineer in one sitting. It was built by an
AI-native team running inside Claude Code: six agents with named roles, a shared
memory base they all read before acting, a gated workflow that decides when work
can advance, and a guard hook that blocks the two operations a human must own.

This document explains that harness so you can set up the same thing for your own
app. It is not a sales pitch for multi-agent builds; one of the most useful
sections below is the part where an agent stalled and a human finished the work by
hand. The point is the structure, not the magic.

Read the source as you go. Every file path here is real — open it and look.

---

## The roster

Six agents live in `.claude/agents/`. Each is a Markdown file with YAML
frontmatter: a `name`, a `description` (when to use it), a `tools` allow-list, and
a `model`. The body is the agent's system prompt. Open one and you will see the
whole contract on one screen.

| Agent | File | Model | Tools (verbatim from frontmatter) | Why it exists |
|-------|------|-------|-----------------------------------|---------------|
| director | `.claude/agents/director.md` | opus | `Read, Grep, Glob` | Holds the four gates, sequences the work, synthesizes the team into one decision. Never writes code. |
| tpm | `.claude/agents/tpm.md` | sonnet | `Read, Grep, Glob` | Turns a goal into the smallest ordered set of self-contained tasks, each with a binary acceptance criterion. Read-only. |
| cto | `.claude/agents/cto.md` | opus | `Read, Grep, Glob, Bash` | Owns the architecture seam and `types.ts` as single source; holds the build/type gate; writes ADRs. Uses Bash only to verify. |
| ui-ux-designer | `.claude/agents/ui-ux-designer.md` | sonnet | `Read, Grep, Glob, Edit, Write` | Owns Sand+Clay tokens and the brand voice; edits classes, tokens, and copy — not logic. |
| fullstack-engineer | `.claude/agents/fullstack-engineer.md` | sonnet | `Read, Write, Edit, Grep, Glob, Bash` | The only agent that writes application code. Implements planned tasks against the cto's seam. |
| qa | `.claude/agents/qa.md` | sonnet | `Read, Write, Edit, Grep, Glob, Bash` | Proves behavior with Playwright end-to-end tests on both surfaces; runs the voice gate and the price gate. |

Two agents (`director`, `tpm`) have no write tools at all. The `cto` can run Bash
but cannot Write or Edit — it inspects, it does not type. Only two agents change
files that ship: `fullstack-engineer` (code) and `ui-ux-designer` (tokens and
copy). Those boundaries are not comments; they are the tool list, and the harness
enforces them.

---

## Why these boundaries

The roster encodes a few deliberate rules. They are worth understanding before you
copy anything.

**The director never writes code.** Its tools are `Read, Grep, Glob`. An
orchestrator that can also edit will, under pressure, start editing instead of
delegating — and then there is no orchestrator. Keeping it read-only forces it to
do its actual job: open one gate at a time and name who owns the next action.

**Only the fullstack-engineer types application code.** One writer for shared code
means no two agents editing the same file with two different mental models. The
prompt says it plainly: *"You are the only agent that writes code."* The designer
can touch tokens and copy because those rarely collide with logic; everything else
routes through one engineer.

**The cto verifies but does not build.** It has Bash so it can run
`pnpm tsc --noEmit` and grep the tree, but no `Write`/`Edit`. Sign-off comes from
someone who did not write the thing being signed off.

**Disjoint files, not disjoint intentions.** When work runs in parallel, agents
are given non-overlapping file sets. The storefront lives in `app/(store)`, the
command center in `app/(command)`; they were built at the same time by different
agents precisely because they do not share files. The rule the repo teaches: *two
route groups is a team; two agents in one file is a conflict.*

You can see the parallelism in the real workflow scripts under
`docs/build-process/`. Those `.workflow.mjs` files are the exact runs that built
Omakase, including the prompts each agent received. They are the best reference
for "how was this actually orchestrated."

```mermaid
flowchart LR
  H[Human brief] --> D[director]
  D --> P[tpm: decompose]
  D --> C[cto: fix the seam]
  P --> E[fullstack-engineer: build]
  C --> E
  E --> U[ui-ux-designer: tokens + voice]
  E --> Q[qa: prove behavior]
  Q --> D
  D --> S[Human approves SHIP]
```

---

## The gated workflow: PLAN -> BUILD -> VERIFY -> SHIP

Open `.claude/workflows/new-feature.md`. A feature moves through four gates. Each
gate is **binary**: green only when a literal command exits clean. No gate is
skipped, and no gate is taken on trust.

These are the real pass commands from that file.

**PLAN** — the task list exists and types compile:

```bash
test -s tasks.md && pnpm install --frozen-lockfile && pnpm tsc --noEmit
```

**BUILD** — types are clean, no `faker`/fixtures leak out of the data layer, no
`: any`:

```bash
pnpm tsc --noEmit \
  && ! grep -rEn "(faker|fixtures)" src --include=*.ts --include=*.tsx | grep -v "src/lib/data-layer" \
  && ! grep -rEn ":[[:space:]]*any\b" src --include=*.ts --include=*.tsx
```

**VERIFY** — the app builds, Playwright passes on both surfaces, and the voice
grep over `app/(store)` finds nothing:

```bash
pnpm build \
  && pnpm exec playwright test \
  && ! grep -rEniw "mindful|ritual|intention|breathe|grounding|nourish|self-care|wellness|presence|sacred|amazing|revolutionary|game-changing|must-have|elevate|unlock|iconic|obsessed|countdown|selling fast|hurry" "app/(store)"
```

**SHIP** — all prior gates green, an ADR exists, and a human approves. Force-push
is blocked; a production deploy is flagged for human approval (see the next
section).

The negated greps are the trick worth stealing: `! grep ...` passes *precisely
when there is no match*. That turns "no price leaked," "no banned word," "no
`any`" into commands a script can settle, with no judgment call.

> A real failure worth teaching: during the surfaces build, the storefront agent
> stalled — its retries timed out after it had written the storefront *components*
> but before the storefront *pages* and the `/api/checkout` route. The
> orchestrator (the main Claude loop) finished those nine files by hand and drove
> the gates to green. Parallel agent builds are not magic; the orchestrator owns
> integration. The gates are what made the recovery safe: the same binary commands
> ran regardless of who wrote the last file.

The repo also ships a `verify` script in `package.json` that chains the whole loop,
and runs the e2e suite twice:

```json
"verify": "pnpm build && pnpm lint && pnpm typecheck && pnpm test:e2e:twice"
```

---

## Guardrails as code

Two operations must never happen automatically: rewriting pushed history, and
shipping to production. Both are enforced by `.claude/hooks/guard.sh`, a
`PreToolUse` hook on `Bash` wired in `.claude/settings.json`.

The hook reads the proposed command from stdin and inspects it:

```bash
# Force-push: --force, --force-with-lease, or -f on a git push. Hard block.
if echo "$CMD" | grep -Eq 'git[[:space:]]+push(...)(--force(-with-lease)?|-f)...'; then
  echo "BLOCKED: force-push is forbidden. History is left as it was found." >&2
  exit 2
fi
```

`exit 2` is a **hard block** — the command never runs, and the model is told why.
Force-push is forbidden outright; history is left as it was found.

Production deploys are handled differently — not blocked, but escalated:

```bash
# Production deploy: vercel --prod, vercel deploy, or a bare 'deploy'. Flag for a human.
if echo "$CMD" | grep -Eq '(vercel[[:space:]].*--prod|vercel[[:space:]]+deploy|...deploy...)'; then
  jq -n '{ "hookSpecificOutput": {
      "hookEventName": "PreToolUse",
      "permissionDecision": "ask",
      "permissionDecisionReason": "Production deploy detected. A human must approve SHIP."
  }}'
  exit 0
fi
```

`permissionDecision: "ask"` pauses and routes the decision to a human. There is no
automatic deploy. The "review link" for Omakase is a local production preview
(`pnpm build && pnpm start`), not a hosted environment a robot can push to.

The hook is the active guard, but `.claude/settings.json` also keeps a passive
backstop in `permissions.deny`:

```json
"permissions": {
  "deny": [
    "Bash(git push --force:*)",
    "Bash(git push -f:*)",
    "Bash(git push --force-with-lease:*)"
  ]
}
```

Two layers, on purpose. The deny list refuses the obvious phrasings even if the
hook were removed; the hook catches the variants and adds the deploy escalation a
static deny list cannot express. Defense in depth: the rule survives one layer
being edited away.

---

## The memory base

Every agent reads the same context before acting. That shared context is what
keeps six independent agents from drifting into six different products.

**`CLAUDE.md`** at the repo root is the operating doc. It has five H2 sections, and
they are load-bearing — agents and a lint grep for them, so they must not be
renamed or reordered:

- **Who** — Omakase is the house; the voice is calm, spare, certain.
- **What** — the stack, the surfaces, and the seam law (all data through
  `src/lib/data-layer`; swap-to-real is one file).
- **Who-For** — two readers: the store buyer and the house operator, addressed
  differently.
- **How-We-Talk** — the register, plus banked lines used verbatim.
- **What-We-Refuse** — banned hype, urgency, and wellness language; no emojis; no
  hallucinated facts.

**`knowledge-base/`** holds the details `CLAUDE.md` points to. Start at
`knowledge-base/index.md`, which maps a question to the file that answers it:
voice rules in `knowledge-base/voice/`, engineering standards in
`knowledge-base/standards/`, decisions in `knowledge-base/decisions/`, and an
append-only `knowledge-base/learnings/README.md`.

This is how drift is prevented in practice. The "What-We-Refuse" ban is not a
vibe; it is the 122 terms in `knowledge-base/voice/banned-words.md`, one per line,
which the VERIFY gate greps across `app/(store)`. Write "elevate" in storefront
copy and the gate goes red. A rule that lives only in a prompt can be forgotten; a
rule that lives in a lint cannot.

The same discipline made the build honest. `knowledge-base/learnings/README.md`
records two real bugs found during the build and the rule each one produced:

- A pure helper, `buttonClasses`, was exported from a `"use client"` module and
  called by a Server Component — `next build` failed. Fix: move it to a
  server-safe module, `src/components/ui/button-classes.ts`. Rule: pure helpers
  live in modules without `"use client"`.
- A stale `next-server` left on port 3000 by an earlier agent made Playwright
  reuse it, so every e2e spec falsely failed. Fix: kill the listener. Rule: check
  the port before a local e2e run, or set `reuseExistingServer: false`.

The whole memory base existed *before* the build started. Memory first, then the
harness, then the gated build.

---

## Prove behavior, don't assert it

The harness only matters if it produces something real. Omakase's proof is one
end-to-end test: `e2e/full-loop.spec.ts`. It checks out as a customer in
`app/(store)`, then signs in as an operator and finds that exact order in
`app/(command)` — because both surfaces read the same in-memory seam in one
process. Open the test and read the comment at the top; it states the proof in
plain terms.

The test also enforces the price rule by construction: the checkout client posts
only `{productSlug, qty}` and the server resolves the price. There is no price
field for a client to set. That is the seam in `src/lib/data-layer/index.ts`,
where swapping fake data for a real backend is literally one line:

```ts
export const dataLayer: DataLayer = fakeDataLayer;
```

---

## Set this up yourself

The minimal harness is small. To reproduce it in your own repo, copy and adapt:

1. **`CLAUDE.md`** — your operating doc. Decide your equivalent of the five
   sections (who, what, who for, how we talk, what we refuse) and write them
   first.
2. **`knowledge-base/`** with an `index.md` that maps questions to files, plus a
   `learnings/README.md` you append to whenever something breaks.
3. **`.claude/agents/*.md`** — one file per role. Set `name`, `description`,
   `model`, and a tight `tools` allow-list. Give read-only roles no write tools.
   Have every agent read `CLAUDE.md` and `knowledge-base/index.md` first.
4. **`.claude/workflows/new-feature.md`** — your gates, each with a literal pass
   command. Prefer negated greps (`! grep ...`) so "absence" is checkable.
5. **`.claude/hooks/guard.sh`** + **`.claude/settings.json`** — a `PreToolUse`
   hook that hard-blocks (`exit 2`) what must never happen and escalates
   (`permissionDecision: ask`) what a human must approve, with a `permissions.deny`
   backstop.
6. **One end-to-end test** that proves the product's core loop, asserting on stable
   `data-testid` values (see `e2e/selectors.ts`), not text or layout.

Build the memory base first, then the harness, then let the gates run the build.
The structure is what makes an AI-native team trustworthy — not the number of
agents.
