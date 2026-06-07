export const meta = {
  name: 'omakase-build-A',
  description: 'Omakase Phase 1-3: foundation spine + memory base + harness (3 agents, disjoint files)',
  phases: [{ title: 'Foundation', detail: 'spine + memory + harness in parallel' }],
}

const STATUS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', description: 'true only if all required self-checks passed' },
    installOk: { type: 'boolean' },
    tscGreen: { type: 'boolean' },
    filesWritten: { type: 'array', items: { type: 'string' } },
    exports: { type: 'string', description: 'The ACTUAL exported type names + DataLayer interface method signatures + key util signatures + content export shapes, verbatim, so downstream agents code against reality.' },
    deviations: { type: 'string', description: 'Any deviation from the spec (version relaxations, renames, fixes). Empty if none.' },
    notes: { type: 'string' },
  },
  required: ['ok', 'installOk', 'tscGreen', 'filesWritten', 'exports', 'deviations', 'notes'],
}

const DOC_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    filesWritten: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
    notes: { type: 'string' },
  },
  required: ['filesWritten', 'summary', 'notes'],
}

phase('Foundation')

const BRAND = `
OMAKASE — fictional high-end Japanese luxury label. お任せ = "leave it to the house to choose."
Tagline "Leave it to us." Secondary "The chef's selection." Positioning "Curated essentials, chosen for you. Considered, calm, and built to last."
Register: calm, spare, certain, anti-hype. State; don't sell. Japanese-inflected nouns. Mixed-case, never force-uppercase headings. No emojis.
HARD BAN in any CUSTOMER copy: wellness/somatic language (mindful, ritual, intention, breathe, grounding, nourish, self-care, wellness, energy, balance, presence, calm-your, centred, sacred, journey-as-transformation); hype (amazing, revolutionary, game-changing, must-have, elevate, unlock, iconic, obsessed, curated-as-filler); urgency theater (countdowns, only-N-left, selling fast, hurry, limited-time on non-Kuro).
`

const foundationPrompt = `You are the fullstack-engineer building the FOUNDATION SPINE of the Omakase app. Greenfield empty dir: /Users/acunamatata/workspace/omakase-live (cwd). pnpm 10.24, Node 24.11 installed. Build to a real, type-checking foundation. You OWN: package.json, all config, src/lib/**, src/app/{layout.tsx,globals.css,providers.tsx}, src/content/**, proxy.ts, e2e/selectors.ts. Do NOT create any page under app/(store) or app/(command), any src/components/ui/*, or any e2e test except selectors.ts — other agents own those.

${BRAND}

## 0. Verified stack pins (June 2026 — these versions exist; the design was verified live)
Runtime: next@^16.2, react@^19.2, react-dom@^19.2, @tanstack/react-query@^5, @tanstack/react-table@^8, recharts@^3, jose@^6, zod@^4, @faker-js/faker@^9.9, clsx@^2, tailwind-merge@^3.
Dev: typescript@~5.9 (NOT 6), @types/node@^24, @types/react@^19, @types/react-dom@^19, tailwindcss@^4, @tailwindcss/postcss@^4, eslint@^9, eslint-config-next@^16, @playwright/test@^1.50.
KEY FACTS: Next 16 → Turbopack default (no flag); middleware is RENAMED to proxy.ts (root, Node runtime); params/cookies()/headers() are ASYNC. Tailwind v4 = CSS-first @theme, NO tailwind.config.js. Recharts is client-only. Zod 4: bare 'zod' import.

## 1. Scaffold + install (do this first, iterate until clean)
- Write package.json. scripts: {"dev":"next dev","build":"next build","start":"next start","lint":"next lint --max-warnings=0","typecheck":"tsc --noEmit","test:e2e":"playwright test","test:e2e:twice":"playwright test && playwright test","verify":"pnpm build && pnpm lint && pnpm typecheck && pnpm test:e2e:twice"}. If "next lint" is unavailable in Next 16, instead set lint to "eslint ." and add eslint flat config; make EITHER work with 0 warnings.
- Run "pnpm install". If a version range fails to resolve, relax within the SAME major to an available version and record it in deviations. Then "pnpm exec playwright install chromium" (likely cached, fast).
- tsconfig.json: strict:true, noUncheckedIndexedAccess:true, moduleResolution:"bundler", module:"esnext", target:"ES2022", jsx:"preserve", lib:["dom","dom.iterable","esnext"], paths {"@/*":["./src/*"]}, plugins:[{"name":"next"}], incremental:true, skipLibCheck:true. include the next types + ".next/types".
- next.config.ts: export default { cacheComponents:false, images:{ remotePatterns:[{ protocol:"https", hostname:"picsum.photos" },{ protocol:"https", hostname:"fastly.picsum.photos" }] } } satisfies NextConfig.
- postcss.config.mjs: export default { plugins: { "@tailwindcss/postcss": {} } }.
- eslint.config.mjs: flat config extending next core-web-vitals + typescript. Keep it from erroring on the codebase.
- .gitignore (node_modules, .next, .env*, test-results, playwright-report, .DS_Store). .env.local with AUTH_SECRET set to a fixed 48-hex-char literal demo value. Also .env.example documenting AUTH_SECRET.

## 2. CONTRACT — src/lib/types.ts (SINGLE source of truth). Money is INTEGER MINOR UNITS (cents); display is USD $. Use this exact model:
\`\`\`ts
export type CollectionSlug = 'kinari'|'sumi'|'ai'|'hinoki'|'kuro'|'shiro';
export interface Collection { id: string; slug: CollectionSlug; name: string; glyph: string; tagline: string; character: string; blurb: string; order: number; }
export interface Product { id: string; slug: string; name: string; collectionSlug: CollectionSlug; price: number; /* cents */ description: string; materials: string[]; image: string; isLimited: boolean; inventory: number; dropNumber: number|null; editionSize: number|null; rating: number; reviewCount: number; createdAt: string; }
export type OrderStatus = 'placed'|'paid'|'fulfilled'|'shipped'|'cancelled';
export interface OrderLine { productId: string; slug: string; name: string; qty: number; unitPrice: number; lineTotal: number; }
export interface Order { id: string; reference: string; /* OMK-##### */ customerId: string; customerName: string; customerEmail: string; status: OrderStatus; lines: OrderLine[]; subtotal: number; total: number; placedAt: string; channel: 'store'|'drop'; }
export type CustomerSegment = 'new'|'returning'|'vip';
export interface Customer { id: string; name: string; email: string; joinedAt: string; ordersCount: number; lifetimeValue: number; segment: CustomerSegment; }
export interface Kpis { revenue: number; orderCount: number; avgOrderValue: number; unitsSold: number; activeCustomers: number; lowStockCount: number; revenueByDay: { date: string; amount: number }[]; ordersByCollection: { collectionSlug: CollectionSlug; name: string; orders: number; revenue: number }[]; }
\`\`\`

## 3. CONTRACT — the seam
src/lib/data-layer/types.ts: define interface DataLayer with EXACTLY these async methods:
getCollections():Promise<Collection[]>; getCollection(slug:string):Promise<Collection|null>; getProducts(filter?:{collectionSlug?:string;available?:boolean;q?:string}):Promise<Product[]>; getProduct(slug:string):Promise<Product|null>; createOrder(input:CreateOrderInput):Promise<Order>; getOrders():Promise<Order[]>; getOrder(ref:string):Promise<Order|null>; getCustomers():Promise<Customer[]>; getKpis():Promise<Kpis>.
export interface CreateOrderInput { customer:{ name:string; email:string }; items:{ productSlug:string; qty:number }[] }  // NO price field — client structurally cannot send price.
src/lib/data-layer/index.ts: import { fakeDataLayer }; export const dataLayer: DataLayer = fakeDataLayer; re-export type DataLayer. THIS is the one-file swap point.
src/lib/data-layer/fake/store.ts: a module singleton pinned on globalThis (const g = globalThis as unknown as { __omakaseStore?: FakeStore }; export const store = (g.__omakaseStore ??= create())). create() builds collections, products, customers, and PRE-SEEDS ~50 historical orders (faker-seeded) so the command center has data on boot. orderCounter starts above the seeded references. orders newest-first.
src/lib/data-layer/fake/fake-data-layer.ts: implements DataLayer over store. createOrder RESOLVES PRICE SERVER-SIDE: for each item, look up product by slug in store.products, throw if unknown, unitPrice = product.price, lineTotal = unitPrice*qty; subtotal=total=sum; reference = 'OMK-' + (++store.orderCounter); build the Order with status:'placed', channel:'store', and placedAt set to the current ISO instant via Date's toISOString() method; customerId generated, customerName/customerEmail from input; store.orders.unshift(order); return it. getOrder matches by reference. getKpis computes from store.orders + products (revenue, orderCount, avgOrderValue, unitsSold, activeCustomers=customers.length, lowStockCount=products with inventory<10, revenueByDay last ~14 days, ordersByCollection).

## 4. CONTRACT — seed data (src/lib/data-layer/fake/seed/). DETERMINISTIC.
seed.ts: export const SEED = 20260607; export function reseed(offset=0){ faker.seed(SEED+offset) }.
collections.ts: the 6 collections, hand-authored (NO faker), order 0..5, id 'col_<slug>':
kinari|Kinari|生|"Left as it was found."|unbleached naturals|"The cloth before anyone touched it. Greige cotton and raw linen, undyed and unhurried. What you see is the fibre, exactly."
sumi|Sumi|墨|"One line, drawn once."|dark essentials|"The pieces you reach for without thinking. Quiet, dark, and finished to the edge. Nothing to decide in the morning."
ai|Ai|藍|"Dyed deep. Worn long."|indigo-dyed|"Indigo that deepens where you don't, and fades where you do. The garment keeps a record. Wear it until it's yours."
hinoki|Hinoki|檜|"Warm to the hand."|cypress-warm naturals|"Soft weights in warm naturals. Knit and brushed cloth that hold their shape and their warmth. Made to be lived in."
kuro|Kuro|黒|"The drop."|the limited black line|"Numbered, limited, gone. A small black run made once and not again. When it's out, it's out."
shiro|Shiro|白|"Nothing extra."|clean whites|"White done properly. Honest cotton, true cuts, no logos to read. The whole point is that there isn't one."
products.ts: EXACTLY 40 products (7/7/8/7/6/5). price in CENTS. id 'prd_<slug>'. image = the picsum URL https://picsum.photos/seed/<slug>/900/1200 built from the slug. Hand-author core (name/slug/price/description/materials) from THIS table; faker (reseed(0), fixed loop, equal call-count per branch) fills inventory (limited:int 3-24, else 40-320), rating (float 4.4-5.0 1dp), reviewCount (int 6-240), createdAt (faker.date.between 2025-01-01..2026-05-01 then toISOString()). Kuro: isLimited true, dropNumber & editionSize from table; others null/false.
KINARI: Kinari Crew/kinari-crew/24000/"Greige cotton crew, knit heavy and left undyed."; Kinari Pocket Tee/kinari-pocket-tee/14000/"Raw jersey tee with a single set-in pocket."; Kinari Linen Shirt/kinari-linen-shirt/29000/"Undyed linen, cut long, finished flat-felled."; Kinari Carpenter Pant/kinari-carpenter-pant/32000/"Natural canvas trouser, roomy through the leg."; Kinari Chore Jacket/kinari-chore-jacket/38000/"Three pockets, raw cotton twill, no lining."; Kinari Crew Sock (3)/kinari-crew-sock/8000/"Undyed cotton crew socks. Three pairs."; Kinari Field Scarf/kinari-field-scarf/11000/"Open-weave linen, edges left raw."
SUMI: Sumi Overshirt/sumi-overshirt/34000/"Heavy dark twill shirt-jacket worn open or closed."; Sumi Trouser/sumi-trouser/30000/"Tapered dark trouser with a clean, single pleat."; Sumi Tee/sumi-tee/13000/"Dense black jersey, set-in sleeve, true to size."; Sumi Crew Knit/sumi-crew-knit/28000/"Fine-gauge dark merino crew."; Sumi Watch Cap/sumi-watch-cap/9000/"Ribbed dark beanie, short fold."; Sumi Belt/sumi-belt/12000/"Dark bridle leather, brass keeper."; Sumi Field Coat/sumi-field-coat/52000/"Long dark coat, storm flap, no branding."
AI: Ai Wide Trouser/ai-wide-trouser/33000/"Indigo-dyed wide trouser that fades to your stride."; Ai Haori Jacket/ai-haori-jacket/42000/"Open-front indigo jacket, tie closure, no buttons."; Ai Selvedge Jean/ai-selvedge-jean/36000/"Deep indigo selvedge, straight through the leg."; Ai Indigo Tee/ai-indigo-tee/16000/"Rope-dyed jersey that lightens with wear."; Ai Sashiko Shirt/ai-sashiko-shirt/39000/"Indigo cotton with running-stitch reinforcement."; Ai Noragi Coat/ai-noragi-coat/48000/"Boxy indigo work coat, patch pockets."; Ai Bandana/ai-bandana/9000/"Indigo-dyed cotton square, hemmed by hand."; Ai Crew Knit/ai-crew-knit/31000/"Indigo-overdyed merino, deepens at the seams."
HINOKI: Hinoki Knit/hinoki-knit/34000/"Brushed lambswool crew in warm undyed tone."; Hinoki Cardigan/hinoki-cardigan/41000/"Shawl-collar cardigan, horn buttons, soft weight."; Hinoki Fleece/hinoki-fleece/27000/"Pile fleece pullover, half-zip, warm natural."; Hinoki Lounge Pant/hinoki-lounge-pant/22000/"Brushed cotton trouser, drawcord waist."; Hinoki Flannel/hinoki-flannel/26000/"Heavyweight brushed flannel in muted ground."; Hinoki Scarf/hinoki-scarf/15000/"Wide lambswool scarf, warm to the hand."; Hinoki Hooded Knit/hinoki-hooded-knit/38000/"Chunky hooded knit, raglan shoulder."
KURO (isLimited, dropNumber/editionSize): Kuro Cap/kuro-cap/18000/"The drop cap. Matte black, numbered underbrim."/edition 100/drop 1; Kuro Bomber/kuro-bomber/58000/"Limited black bomber, numbered, made once."/50/2; Kuro Hoodie/kuro-hoodie/32000/"Black drop hoodie, numbered placket."/120/3; Kuro Tee/kuro-tee/17000/"Black drop tee, numbered hem tag."/200/4; Kuro Track Pant/kuro-track-pant/30000/"Black drop trouser, numbered, low run."/100/5; Kuro Tote/kuro-tote/14000/"Black drop tote, numbered handle."/150/6
SHIRO: Shiro Tee/shiro-tee/13000/"Optic-clean white jersey, no logo to read."; Shiro Oxford/shiro-oxford/28000/"White oxford shirt, button-down, true cut."; Shiro Henley/shiro-henley/19000/"Three-button white henley in dense cotton."; Shiro Wide Pant/shiro-wide-pant/30000/"White cotton trouser, full leg, clean break."; Shiro Cardigan/shiro-cardigan/35000/"Fine white knit cardigan, mother-of-pearl buttons."
materials: invent one short on-voice material line per product (e.g. ["Unbleached cotton, 11oz"]).
customers.ts: reseed(100); 24 customers (faker name/email @example domain, joinedAt, segment new/returning/vip, ordersCount, lifetimeValue cents). id 'cus_000NN'.
orders-seed.ts: reseed(200); ~50 historical orders referencing real products/customers; status spread across the enum; placedAt spread over the last ~21 days (so revenueByDay/charts are populated); reference 'OMK-' + (10001+i); subtotal/total computed arithmetically. These load into store.orders at create().
NOTE on determinism: never branch in a way that changes faker call COUNT per item; keep one call per field.

## 5. CONTRACT — utils, schemas, auth, query, fonts, chart-theme, tokens, providers, root layout, proxy, selectors
src/lib/utils.ts: cn(...inputs:ClassValue[]) via clsx+twMerge; export const CURRENCY='USD'; formatMoney(cents:number):string => Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100); formatDate(iso:string):string => readable; formatDateTime(iso); formatNumber(n).
src/lib/schemas.ts (zod 4): checkoutSchema = z.object({ customer: z.object({ name:z.string().min(1).max(120), email:z.string().email() }), items: z.array(z.object({ productSlug:z.string().min(1), qty:z.number().int().min(1).max(99) })).min(1) }); export type CheckoutBody = z.infer<...>; loginSchema = z.object({ email:z.string().email(), password:z.string().min(1) }). NO price field anywhere.
src/lib/auth/session.ts: SESSION_COOKIE='omk_session'; secret from process.env.AUTH_SECRET via TextEncoder; SessionClaims {sub;email;role:'operator'}; signSession (HS256, 8h), verifySession (try/catch -> null), getSession (await cookies()).
src/lib/auth/actions.ts: 'use server'; const DEMO={email:'operator@omakase.jp',password:'omakase'}; login(prevState,formData) validates via loginSchema, checks DEMO, signs, sets httpOnly cookie (secure in prod, sameSite lax, 8h), redirect('/command'); on bad input return {error}. logout() deletes cookie, redirect('/login'). useActionState-compatible (prevState first arg).
src/lib/query/client.ts: makeQueryClient() => new QueryClient({defaultOptions:{queries:{staleTime:30000}}}). src/lib/query/keys.ts: queryKeys = { orders:['orders'], products:['products'], kpis:['kpis'], customers:['customers'] } as const.
src/lib/fonts.ts: import {Geist,Geist_Mono,Newsreader} from 'next/font/google'; geist (variable '--font-geist'), geistMono ('--font-geist-mono'), newsreader (style ['normal','italic'], variable '--font-newsreader'); export const fontVariables = the three .variable joined by spaces.
src/lib/chart-theme.ts: export const chartColors = { accent:'var(--color-accent)', accentSoft:'var(--color-accent-soft)', ink:'var(--color-ink)', muted:'var(--color-muted)', hairline:'var(--color-hairline)', positive:'var(--color-positive)', warning:'var(--color-warning)', critical:'var(--color-critical)', paperOnPanel:'var(--color-paper-on-panel)' } as const; plus chartAxisProps and chartGridProps objects (thin, muted, mono ticks fontFamily 'var(--font-geist-mono)').
src/app/globals.css:
  @import "tailwindcss";
  @theme { /* STATIC palette (non-inline so var(--color-*) is emitted for Recharts) */
    --color-paper:#F3EEE6; --color-card:#FAF6EF; --color-hairline:#E6DFD3; --color-panel:#21201C; --color-panel-2:#2C2A24; --color-paper-on-panel:#F3EEE6;
    --color-ink:#21201C; --color-muted:#6F695E; --color-accent:#B0744F; --color-accent-soft:#D9CBB8; --color-sumi:#21201C; --color-positive:#4E7A52; --color-warning:#9A6A1E; --color-critical:#A23A2E;
    --radius-card:12px; --tracking-display:-0.02em; }
  @theme inline { --font-sans:var(--font-geist); --font-mono:var(--font-geist-mono); --font-serif:var(--font-newsreader); }
  @layer base { html{font-family:var(--font-sans);} body{background-color:var(--color-paper);color:var(--color-ink);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;} }
  THESE HEXES ARE THE ONLY HEXES IN THE PROJECT. (Sand+Clay palette.)
src/app/layout.tsx: root <html lang="en" className={fontVariables}> importing './globals.css' and fontVariables; <body><Providers>{children}</Providers></body>. Metadata title 'Omakase — Leave it to us.'.
src/app/providers.tsx: 'use client'; QueryClientProvider holding useState(makeQueryClient).
proxy.ts (root): export async function proxy(request) — protect /command/:path*; if no valid omk_session cookie -> redirect to /login. export const config = { matcher:['/command/:path*'] }. Use verifySession.
e2e/selectors.ts: export const TID = { collectionCard:'collection-card', productCard:'product-card', pdpTitle:'pdp-title', pdpPrice:'pdp-price', addToCart:'pdp-add-to-cart', cartCount:'cart-count', cartLineItem:'cart-line-item', cartTotal:'cart-total', checkoutEmail:'checkout-email', checkoutName:'checkout-name', checkoutSubmit:'checkout-submit', orderConfirmation:'order-confirmation', orderConfirmationId:'order-confirmation-id', orderConfirmationTotal:'order-confirmation-total', loginEmail:'login-email', loginPassword:'login-password', loginSubmit:'login-submit', ordersTable:'orders-table', orderRow:'order-row', orderRowId:'order-row-id', orderRowCustomer:'order-row-customer', orderRowTotal:'order-row-total' } as const;
src/content/store.ts and src/content/command.ts: full on-voice copy objects (hero, collectionsIndex, POSITION manifesto, pdp, cart, checkout, footer for store; brand/honestyBadge/nav/kpi/table/status/agents for command). Calm register; ZERO wellness language; honesty badge 'LIVE · FAKE DATA'. 'as const' typed objects the pages import. Hero headline "Chosen for you. Made to keep." POSITION manifesto: title "Leave it to us.", 5 short paragraphs, signoff お任せ. Footer: "Join the list." / "Notify me" drop-notify CTA; rights "© Omakase. A fictional label. No real products, no real data."

## 6. Self-check before returning (REQUIRED)
Run "pnpm install" (must succeed) then "pnpm exec tsc --noEmit". FIX every type error in YOUR files until tsc is GREEN (there are no pages yet, so the lib/content/seam must compile standalone). Do not run "pnpm build". Report ok=true only if install succeeded AND tsc is green. In "exports", paste the ACTUAL final type names, the DataLayer method signatures, formatMoney/cn/CURRENCY signatures, the TID keys, and the top-level keys of store.ts/command.ts content objects — downstream agents will code against exactly this. Keep every customer-facing string on-voice and free of banned words.`

const memoryPrompt = `You are writing the Omakase MEMORY BASE — the company operating doc the whole team reads before acting. cwd /Users/acunamatata/workspace/omakase-live. You OWN ONLY: CLAUDE.md (repo root) and knowledge-base/**. Do not touch src, .claude, or config. Markdown only (plus voice.ts).

${BRAND}

Write:
1. CLAUDE.md (repo root, < ~130 lines). EXACTLY five H2 sections, in order, headings verbatim: "## Who", "## What", "## Who-For", "## How-We-Talk", "## What-We-Refuse". (Agents and a lint grep these headings — they are load-bearing.) Open with the name, tagline "Leave it to us.", secondary "The chef's selection.", and "Read this before you build."
   - Who: the fictional brand + the build (one Next.js app, two surfaces over one deterministic fake-data seam; no real data/backend).
   - What: name/tagline/secondary/positioning; surfaces app/(store) & app/(command); the seam law (all data via src/lib/data-layer; swap-to-real = one file; no component/route imports faker or fixtures directly); the fixed stack; hard engineering rules (strict TS no any; never invent a hex — Sand+Clay tokens only; client never sets a price — server resolves in the data-layer; zod every input; Server Components by default, "use client" only for interactivity/hooks/charts; one type source src/lib/types.ts; data-testid on every interactive element; faker seeded/deterministic).
   - Who-For: the store reader (a discerning buyer who already trusts the house — calm, never sold to) and the command reader (house staff — dense, legible, instrumentation not storytelling).
   - How-We-Talk: spare/material/certain; banked lines ("Left as it was found." "One line, drawn once." "Nothing extra." "Leave it to us." "The chef's selection." "Considered, calm, and built to last."); short declaratives, concrete nouns, no exclamation marks, sentence case, numerals, Oxford comma.
   - What-We-Refuse: the hype / urgency-theater / WELLNESS-SOMATIC HARD BAN / emojis / hallucinated-facts lists. "If a requirement needs any of these, stop and flag the director."
2. knowledge-base/index.md — a question→file map linking every file below.
3. knowledge-base/voice/register.md — the full voice charter, cadence, store-vs-command split, the six taglines.
4. knowledge-base/voice/banned-words.md — ONE TERM PER LINE under "# Hype", "# Urgency", "# Wellness" headings, no prose (a lint greps this file). Cover the wellness/somatic ban thoroughly.
5. knowledge-base/voice/examples.md — 8-10 before→after rewrites (hype/wellness → on-voice).
6. knowledge-base/voice/voice.ts — export const DO_LINES:string[] and DONT_LINES:string[] (importable for a build-time lint).
7. knowledge-base/customer/personas.md and surfaces.md — the two readers; the store-vs-command contract.
8. knowledge-base/standards/stack.md (pinned stack + Next16 proxy.ts/Tailwind v4/jose/faker gotchas), data-layer.md (the seam law + DataLayer methods getCollections/getProduct/createOrder/getOrders/getKpis, price resolved server-side, swap=one file), components.md (cn, token-only color, data-testid, RSC vs client, Recharts/TanStack placement), testing.md (Playwright e2e is the gate of record; data-testid selectors; seed-fixed determinism; observe never assume).
9. knowledge-base/decisions/0001-record-template.md (ADR template: Context/Decision/Status/Consequences) and 0002-data-seam.md (the real first ADR: one in-memory seam, client-never-prices, swap-to-real contract).
10. knowledge-base/learnings/README.md — append-only log header (what broke / root cause / fix / prevention rule).
All content on-voice, calm, no emojis.`

const harnessPrompt = `You are setting up the Omakase AI-NATIVE TEAM HARNESS. cwd /Users/acunamatata/workspace/omakase-live. You OWN ONLY: .claude/** . Do not touch CLAUDE.md, knowledge-base, src, or config.

${BRAND}

Verify current Claude Code subagent + hooks format if unsure (frontmatter keys: name, description, tools, model, color). Write:
1. .claude/agents/ — SIX subagent files, each markdown with YAML frontmatter (name, description = a crisp "Use this agent when…" trigger, tools, model, color) then a system-prompt body. Roles:
   - director.md (model opus, color purple): orchestrates the team, holds the PLAN/BUILD/VERIFY/SHIP gates, synthesizes, NEVER writes code (delegates to fullstack-engineer). Reads CLAUDE.md + knowledge-base/index.md first. A gate is binary. tools: Read, Grep, Glob.
   - tpm.md (sonnet, blue): turns a goal into the smallest ordered set of self-contained tasks with BINARY acceptance criteria. Read-only (Read, Grep, Glob).
   - cto.md (opus, orange): owns architecture (the seam, types.ts single source, RSC boundaries, zod, client-never-prices), the build/type-check gate ("pnpm install --frozen-lockfile && pnpm tsc --noEmit && pnpm build"), final sign-off; writes ADRs. tools: Read, Grep, Glob, Bash.
   - fullstack-engineer.md (sonnet, green): the only code-writer; implements tasks against cto architecture; all data through src/lib/data-layer (never import faker/fixtures in a component/page/route); prices server-side; RSC default; types.ts + utils.ts; zod inputs; tokens only never a hex; data-testid on every interactive element; runs tsc before reporting done. tools: Read, Write, Edit, Grep, Glob, Bash.
   - ui-ux-designer.md (sonnet, yellow): owns Sand+Clay (sand grounds, clay accent used only for interactive/emphasis, generous whitespace/ma, hairlines, mixed-case never-uppercase); all color/spacing/type are Tailwind v4 @theme tokens, never a raw hex; restraint on store, dense on command; flags hype/urgency/wellness drift. tools: Read, Grep, Glob, Edit, Write.
   - qa.md (sonnet, cyan): proves behavior with Playwright e2e against the running app, asserts rendered DOM via data-testid, observe-never-assume; verifies each acceptance criterion on both surfaces; voice gate (grep banned-words across the store group) and price gate (no price in any client request body); pass command "pnpm exec playwright test". tools: Read, Write, Edit, Grep, Glob, Bash.
2. .claude/settings.json: { "$schema":"https://json.schemastore.org/claude-code-settings.json", "env":{ "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS":"1" }, "permissions":{ "deny":[ "Bash(git push --force:*)", "Bash(git push -f:*)", "Bash(git push --force-with-lease:*)" ] }, "hooks":{ "PreToolUse":[ { "matcher":"Bash", "hooks":[ { "type":"command", "command":"$CLAUDE_PROJECT_DIR/.claude/hooks/guard.sh" } ] } ] } }
3. .claude/hooks/guard.sh: bash, reads hook JSON on stdin. set -euo pipefail. INPUT=$(cat); CMD=$(echo "$INPUT" | jq -r '.tool_input.command // ""'). If CMD matches force-push (extended regex: git push with --force / --force-with-lease / -f), echo to stderr "BLOCKED: force-push is forbidden. History is left as it was found." and EXIT 2 (hard block). Else if CMD matches a prod deploy (vercel .*--prod, vercel deploy, a bare 'deploy'), print via jq the JSON { "hookSpecificOutput": { "hookEventName":"PreToolUse", "permissionDecision":"ask", "permissionDecisionReason":"Production deploy detected. A human must approve SHIP." } } and EXIT 0 (flag). Else exit 0. Then make it executable: run "chmod +x .claude/hooks/guard.sh" via Bash.
4. .claude/workflows/new-feature.md: a gated PLAN → BUILD → VERIFY → SHIP spec, each gate a checkbox + a literal pass/fail shell command (PLAN: tasks + tsc; BUILD: tsc + a negated grep for faker/fixtures outside src/lib/data-layer + a negated grep for ': any'; VERIFY: pnpm build, pnpm exec playwright test, banned-words grep over app/(store); SHIP: gates green + ADR + human approval; force-push BLOCKED, prod-deploy FLAGGED).
Keep everything consistent with the brand register.`

const [foundation, memory, harness] = await parallel([
  () => agent(foundationPrompt, { label: 'foundation', phase: 'Foundation', schema: STATUS_SCHEMA }),
  () => agent(memoryPrompt, { label: 'memory-base', phase: 'Foundation', schema: DOC_SCHEMA }),
  () => agent(harnessPrompt, { label: 'harness', phase: 'Foundation', schema: DOC_SCHEMA }),
])

return { foundation, memory, harness }
