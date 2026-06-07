export const meta = {
  name: 'omakase-plan',
  description: 'Design the Omakase build across 5 facets in parallel (read-only architects)',
  phases: [{ title: 'Design', detail: 'arch · design-system · harness · content · qa' }],
}

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    summary: { type: 'string', description: '3-5 sentence overview of your facet design' },
    spec: { type: 'string', description: 'Detailed markdown spec: concrete files, interfaces, decisions, conventions. This is the deliverable.' },
    keyFiles: { type: 'array', items: { type: 'string' }, description: 'Key file paths this facet creates/owns' },
    risks: { type: 'array', items: { type: 'string' } },
    openQuestions: { type: 'array', items: { type: 'string' }, description: 'Genuine decisions the human should make' },
  },
  required: ['summary', 'spec', 'keyFiles', 'risks', 'openQuestions'],
}

const SHARED = `
PROJECT: "Omakase" — a fictional high-end Japanese luxury label ("Leave it to us." / お任せ). One Next.js app, two surfaces (customer storefront + operator command center) over ONE deterministic fake-data seam. NO real data anywhere. Register: calm, spare, certain, anti-hype. HARD RULE: no somatic/wellness-practice language in customer copy.

STACK (fixed by the brief): Next.js 16 (App Router), React 19, TypeScript strict (NO 'any'), Tailwind v4 with design tokens (never invent a hex), TanStack Query + Table, Recharts (client only), 'jose' for one mock login, '@faker-js/faker' seeded deterministic, pnpm. Node 24.11, pnpm 10.24 are installed; dir is empty greenfield, no git yet.

SHAPE: one app, two route groups app/(store) and app/(command), plus seam src/lib/data-layer/. ALL data flows through the seam (swap to real backend = one-file change). Shared types in src/lib/types.ts (one source of truth). cn() + formatters in src/lib/utils.ts. Server Components by default; "use client" only for interactivity/hooks/charts. Validate inputs with zod. Client NEVER sets a price (resolve server-side). data-testid on interactive elements.

You are a READ-ONLY architect. Do NOT write files. Verify any framework specifics you are unsure about (Next.js 16, React 19, Tailwind v4, @faker-js/faker, jose, TanStack) using context7 or web search BEFORE asserting — your knowledge may be stale. Return a precise, file-level, buildable spec another engineer can execute without guessing. Be concrete (real interface signatures, real file paths, real token names). Keep it tight — no filler.
`

const TOKENS = `
DESIGN TOKENS (Sand+Clay — the ONLY palette, never invent a hex):
--paper #F3EEE6 (bg) · --card #FAF6EF (cards) · --ink #21201C (text) · --muted #6F695E (secondary) · --hairline #E6DFD3 (rules) · --panel #21201C / --panel-2 #2C2A24 (dark warm sections) · --paper-on-panel #F3EEE6 · --accent #B0744F (clay/terracotta PRIMARY — interactive+emphasis only, never decoration) · --accent-soft #D9CBB8 (stone soft fills) · --sumi #21201C (Kuro drop bold) · --positive #4E7A52 (sage/gate passed) · --warning #9A6A1E (amber/ask) · --critical #A23A2E (rust/LIVE) · --radius 12px (soft).
TYPE: --font-sans Geist (display+body+UI workhorse), --font-mono Geist Mono (labels/eyebrows/drops), --font-serif Newsreader (OPTIONAL italic accent, sparingly). Load via next/font/google. Display large + tight (-0.02em) but SANS-LED; mixed-case headings, NEVER force-uppercase. Generous spacing (ma), soft radius, fine hairlines.
`

const COLLECTIONS = `
THE 6 COLLECTIONS (glyph = single kanji):
kinari | Kinari | 生 | "Left as it was found." | unbleached naturals
sumi | Sumi | 墨 | "One line, drawn once." | dark essentials
ai | Ai | 藍 | "Dyed deep. Worn long." | indigo-dyed
hinoki | Hinoki | 檜 | "Warm to the hand." | cypress-warm naturals
kuro | Kuro | 黒 | "The drop." | limited black line, numbered/limited (hypebeast note)
shiro | Shiro | 白 | "Nothing extra." | clean whites
~40 elevated essentials across them. Prices ~8,000–58,000 cents. Kuro = limited drops (low inventory, numbered). Placeholder images: https://picsum.photos/seed/<slug>/900/1200.
`

phase('Design')

const prompts = [
  {
    label: 'arch',
    p: `${SHARED}

YOUR FACET: ARCHITECTURE + THE FAKE-DATA SEAM (the spine of the whole app).
Design concretely:
1. Full directory tree: app/(store)/*, app/(command)/*, src/lib/data-layer/*, src/lib/types.ts, src/lib/utils.ts, components, providers, middleware.
2. The data-layer SEAM as an interface: define the TypeScript interface (e.g. DataLayer) with method signatures — getCollections, getCollection(slug), getProducts(filter), getProduct(slug), createOrder(input), getOrders, getCustomers, getKpis, etc. Then a fakeDataLayer implementation backed by an in-memory seeded store. Explain how swapping to a real backend is literally one file (the exported singleton). State EXACTLY how a storefront checkout creates an order that the command center then reads — the in-memory module-singleton pattern in one Next.js server process, why it survives across requests within a run, and how Playwright exercises it. Note the tradeoff (resets on restart) and whether to also persist to a JSON file.
3. API routes vs server actions: how checkout POSTs, where price is resolved server-side (client never sets price), zod validation at the boundary. Give the route handler signatures.
4. Auth: single mock login with jose — middleware-protected app/(command), a /login route, JWT in httpOnly cookie, the sign/verify helpers. Storefront public.
5. Data fetching: TanStack Query provider setup, when to use RSC direct seam reads vs client queries; hydration approach for command-center tables/charts.
6. Verify Next.js 16 App Router specifics (route groups, middleware, server actions, async params, 'use cache'/dynamic), React 19 specifics, and how 'pnpm dlx create-next-app' scaffolds vs hand-rolling. Confirm exact package versions to pin.
Return the buildable spec.`,
  },
  {
    label: 'design-system',
    p: `${SHARED}
${TOKENS}

YOUR FACET: THE SAND+CLAY DESIGN SYSTEM (ui-ux-designer owns this; stays in disjoint files from the engineer).
Design concretely:
1. EXACTLY how tokens become usable in Tailwind v4: app/globals.css with @import "tailwindcss" and an @theme block mapping every token to --color-* / --font-* / --radius-*. Show the literal @theme entries (so engineers never type a raw hex). Verify Tailwind v4 (@theme, CSS-first config, no tailwind.config.js needed) against current docs.
2. next/font setup: Geist, Geist_Mono, Newsreader wired to --font-sans/--font-mono/--font-serif on <html>.
3. Component inventory (shared primitives, disjoint from page files): Button, Badge (incl LIVE/gate states), Card, Hairline/Divider, Eyebrow (mono label), PriceTag, Field/Input, Table shell, KpiStat, etc. Give each a one-line prop contract. Note which are server vs client.
4. Layout language: the calm restraint rules — whitespace (ma), hairlines for structure, accent used ONLY for interactive/emphasis, mixed-case never-uppercase, type scale (display/heading/body/mono-eyebrow). Responsive approach.
5. Two distinct chrome treatments: storefront (warm paper, editorial) vs command center (can use dark --panel sections, "OMAKASE · OPERATOR" mono labels, "LIVE · FAKE DATA" honesty badge).
6. Dark-section handling (--panel + --paper-on-panel) and how Recharts gets themed via token CSS vars (charts are client-only).
Return the buildable spec with the literal @theme block.`,
  },
  {
    label: 'harness',
    p: `${SHARED}

YOUR FACET: THE AI-NATIVE TEAM HARNESS + MEMORY BASE (this is meta — the operating context the team reads before building).
Design concretely:
1. CLAUDE.md as the company operating doc — FIVE sections: Who / What / Who-For / How-We-Talk / What-We-Refuse. Draft the actual content (brand: name Omakase, tagline "Leave it to us.", secondary "The chef's selection.", positioning "Curated essentials, chosen for you. Considered, calm, and built to last."). Voice register to bank: "Left as it was found." · "One line, drawn once." · "Nothing extra." · "Leave it to us." — spare, material, Japanese-inflected nouns; no hype, no urgency theater, no emojis, no wellness/somatic claims.
2. knowledge-base/ structure with subdirs voice/, customer/, standards/, decisions/, learnings/, and index.md — list each file and its purpose, with starter content outlines.
3. .claude/agents/ — a named team, one markdown job description each: director (orchestrates, holds gates, synthesizes, NEVER writes code), tpm (goal -> ordered tasks with binary acceptance criteria), cto (architecture, stack standards, build/type-check gate, final sign-off), fullstack-engineer (surfaces, seam, API routes — the one who types), ui-ux-designer (Sand+Clay system, layout, responsive, restraint), qa (Playwright e2e + verification gate — proves behavior, never asserts). For each, give the frontmatter (name, description/when-to-use, tools) and the system-prompt outline. Verify current Claude Code subagent frontmatter format (name, description, tools, model) via the claude-code-guide knowledge or docs.
4. .claude/settings.json — enable agent teams (note: env CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 already set globally) and a PreToolUse guard hook that BLOCKS force-push (git push --force) and FLAGS prod deploys (vercel --prod / deploy). Give the literal hook JSON shape and a small guard script.
5. .claude/workflows/new-feature.md — a gated PLAN -> BUILD -> VERIFY -> SHIP spec with BINARY gates (each gate a checkbox with a pass/fail command).
Return the spec with real drafted content for CLAUDE.md and the agent files.`,
  },
  {
    label: 'content',
    p: `${SHARED}
${COLLECTIONS}
${TOKENS}

YOUR FACET: CONTENT, COPY, AND THE SEEDED PRODUCT CATALOG.
Design concretely:
1. The Product/Collection/Order/Customer data MODEL fields (you propose; the arch agent will align types). For each of the 6 collections: id, slug, name, glyph, tagline, character, blurb (calm, on-voice).
2. The ~40 product catalog: give an actual table of products spread across all 6 collections (name, slug, collectionSlug, price in cents 8,000–58,000, a one-line on-voice description, inventory — Kuro items low/numbered). Include the examples named in the brief (Kinari Crew, Kinari Pocket Tee, Sumi Overshirt, Sumi Trouser, Ai Wide Trouser, Ai Haori Jacket, Hinoki Knit, Hinoki Cardigan, Kuro Cap drop, Kuro Bomber limited, Shiro Tee, Shiro Oxford) and fill to ~40. Images: https://picsum.photos/seed/<product-slug>/900/1200. Explain how faker (seeded) generates the variable bits deterministically so the catalog is stable across runs.
3. Storefront copy, ALL on-voice and with ZERO wellness/somatic language: hero ("Chosen for you. Made to keep." energy), collections index intro, a "POSITION"-style calm manifesto (draft it), PDP microcopy, cart/checkout copy, footer "JOIN THE LIST" / drop-notify CTA.
4. Command center labels/microcopy: "OMAKASE · OPERATOR", section names (Overview/KPIs, Orders, Products, Customers, Analytics, Agents), the "LIVE · FAKE DATA" honesty badge text.
5. A voice/ bank of do/don't lines for knowledge-base/voice/.
Return the spec including the full product table and drafted manifesto.`,
  },
  {
    label: 'qa',
    p: `${SHARED}

YOUR FACET: QA + THE VERIFICATION GATE (qa agent owns this; proves behavior, never asserts).
Design concretely:
1. Playwright setup for a Next.js 16 app: playwright.config.ts (webServer to build+start or dev, baseURL, projects), package.json scripts (test:e2e), where tests live (e2e/), how to install browsers (note Chromium already cached locally).
2. THE FULL-LOOP TEST (the one that makes it real): storefront PDP -> add to cart -> checkout -> then assert that the EXACT order appears in the command center (Orders view). Write the test outline with the data-testid selectors it depends on (list them so the engineer adds them), the login step for the command center (mock jose login), and how it asserts the same order id / customer / total in both surfaces. Account for the in-memory seam: the same server process must serve both the checkout POST and the command-center read — so the webServer must be a single started instance, NOT separate. Call this out explicitly.
3. Determinism/flake: run the suite TWICE to catch flake; how to make it stable (await network idle, testid-based selectors, seeded data, isolated order per test run). 
4. The GATES (binary): pnpm build clean, pnpm lint 0 errors, pnpm typecheck (tsc --noEmit) clean, pnpm test:e2e green (x2). Give the exact commands and what "done" means. Define the "clickable review link" = local production preview URL (next build && next start) since the guard hook blocks real prod deploys.
5. A couple of smaller smoke tests worth adding (storefront renders 6 collections; command center protected by login).
Verify current Playwright + Next 16 webServer integration patterns.
Return the buildable test spec with concrete selectors and the test pseudocode.`,
  },
]

const results = await parallel(prompts.map(({ label, p }) => () =>
  agent(p, { label, phase: 'Design', agentType: 'Plan', schema: SCHEMA })
))

return prompts.map((pr, i) => ({ facet: pr.label, result: results[i] }))
