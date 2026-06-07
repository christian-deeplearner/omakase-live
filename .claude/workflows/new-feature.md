# new-feature — a gated run

Leave it to the house. A feature moves through four gates: PLAN → BUILD → VERIFY → SHIP. Each gate is binary. A gate is green only when its pass command exits clean. No gate is skipped, and no gate is taken on trust — every one has a literal command that settles it.

The director holds the gates and never writes code. tpm decomposes. cto owns architecture and the build/type gate and writes the ADR. fullstack-engineer is the only code-writer. ui-ux-designer owns Sand+Clay and the voice. qa proves behavior. A human approves SHIP.

---

## PLAN

- [ ] tpm has produced the smallest ordered set of self-contained tasks, each with a binary acceptance criterion.
- [ ] cto has fixed the architecture seam (types.ts single source, RSC boundaries, zod inputs, prices server-side).
- [ ] Types compile clean against the planned shapes.

Pass:

```bash
test -s tasks.md && pnpm install --frozen-lockfile && pnpm tsc --noEmit
```

Green when the task list exists and is non-empty and tsc reports zero errors. Otherwise PLAN is red.

---

## BUILD

- [ ] fullstack-engineer has implemented every task against the cto's seam.
- [ ] No faker or fixtures imported outside src/lib/data-layer.
- [ ] No `: any` in the changed code.
- [ ] Tokens only, never a raw hex. Every interactive element carries a data-testid.

Pass:

```bash
pnpm tsc --noEmit \
  && ! grep -rEn "(faker|fixtures)" src --include=*.ts --include=*.tsx | grep -v "src/lib/data-layer" \
  && ! grep -rEn ":[[:space:]]*any\b" src --include=*.ts --include=*.tsx
```

Green when tsc is clean, the faker/fixtures grep finds nothing outside src/lib/data-layer, and the `: any` grep finds nothing. The negated greps pass precisely when there is no match. Otherwise BUILD is red.

---

## VERIFY

- [ ] The app builds.
- [ ] qa's Playwright e2e is green, asserting rendered DOM via data-testid on both surfaces (store and command).
- [ ] Voice gate: no banned words in the store group.
- [ ] Price gate: no price in any client request body (asserted in the e2e run).

Pass:

```bash
pnpm build \
  && pnpm exec playwright test \
  && ! grep -rEniw "mindful|ritual|intention|breathe|grounding|nourish|self-care|wellness|presence|sacred|amazing|revolutionary|game-changing|must-have|elevate|unlock|iconic|obsessed|countdown|selling fast|hurry" "app/(store)"
```

Green when the build succeeds, Playwright passes on both surfaces, and the banned-words grep over `app/(store)` finds nothing. Otherwise VERIFY is red.

---

## SHIP

- [ ] PLAN, BUILD, and VERIFY are all green.
- [ ] cto has written the ADR for any architecturally significant decision.
- [ ] A human has approved.

Gate:

```bash
# All three prior gates must be green, the ADR must exist, and a human approves.
test -s docs/adr/*.md && echo "Gates green + ADR present. Awaiting human approval to SHIP."
```

Enforcement:

- Force-push is **BLOCKED** by `.claude/hooks/guard.sh` (exit 2). History is left as it was found.
- A production deploy (`vercel … --prod`, `vercel deploy`, or a bare `deploy`) is **FLAGGED**: the hook returns `permissionDecision: ask`, and a human must approve SHIP.

SHIP is binary. Gates green, ADR present, human approval given — or it does not ship.
