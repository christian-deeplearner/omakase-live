export const meta = {
  name: 'omakase-build-B',
  description: 'Omakase Phase 4-5: design-system -> surfaces (store+command) -> qa tests',
  phases: [
    { title: 'Design System' },
    { title: 'Surfaces' },
    { title: 'QA' },
  ],
}

const RESULT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean' },
    tscOwnFilesGreen: { type: 'boolean', description: 'true if tsc has no errors in files you own' },
    filesWritten: { type: 'array', items: { type: 'string' } },
    exportsOrNotes: { type: 'string', description: 'Key exports / component APIs you produced, and anything downstream agents must know.' },
    deviations: { type: 'string' },
  },
  required: ['ok', 'tscOwnFilesGreen', 'filesWritten', 'exportsOrNotes', 'deviations'],
}

const BRAND = `OMAKASE — fictional high-end Japanese luxury label. お任せ. Tagline "Leave it to us." Register: calm, spare, certain, anti-hype. State; don't sell. Mixed-case headings, NEVER force-uppercase. No emojis. HARD BAN in customer copy: wellness/somatic, hype, urgency-theater.`

const CONTRACT = `
## THE FIXED CONTRACT (already on disk — READ these files, code against them exactly; do NOT change them)
- src/lib/types.ts — domain types. Money is INTEGER CENTS (number). Order has: id, reference ('OMK-#####'), customerId, customerName, customerEmail, status, lines:OrderLine[], subtotal, total, placedAt, channel. Product has price (cents), inventory, isLimited, dropNumber, editionSize, rating, reviewCount, image, materials[]. Collection has slug, name, glyph, tagline, character, blurb, order. Kpis has revenue, orderCount, avgOrderValue, unitsSold, activeCustomers, lowStockCount, revenueByDay[{date,amount}], ordersByCollection[{collectionSlug,name,orders,revenue}].
- src/lib/data-layer/index.ts -> export const dataLayer: DataLayer. Methods: getCollections(), getCollection(slug), getProducts(filter?{collectionSlug?,available?,q?}), getProduct(slug), createOrder({customer:{name,email},items:[{productSlug,qty}]}) [PRICE RESOLVED SERVER-SIDE], getOrders(), getOrder(reference), getCustomers(), getKpis(). All async, return seam data. The in-memory store is pre-seeded (40 products, 6 collections, 24 customers, 50 orders OMK-10001..10050); new orders start OMK-10051.
- src/lib/utils.ts -> cn(...classes), formatMoney(cents)->"$240.00", formatDate(iso), formatDateTime(iso), formatNumber(n), CURRENCY='USD'.
- src/lib/schemas.ts -> checkoutSchema, loginSchema (zod 4). NO price field.
- src/lib/auth/session.ts -> getSession():Promise<SessionClaims|null>, SESSION_COOKIE, signSession, verifySession. src/lib/auth/actions.ts ('use server') -> login(_prevState,formData):Promise<{error?:string}> (redirects /command on success), logout() (redirects /login). Demo cred operator@omakase.jp / omakase.
- src/content/store.ts -> export const storeContent (keys: brand, hero{headline:"Chosen for you. Made to keep.",...}, collectionsIndex, position{title:"Leave it to us.",paragraphs/body,signoff:"お任せ"}, pdp, cart, checkout, confirmation, footer{listTitle:"Join the list.",notifyCta:"Notify me",rights}).
- src/content/command.ts -> export const commandContent (keys: brand{mark:"OMAKASE",role:"OPERATOR"}, honestyBadge:"LIVE · FAKE DATA", login, nav{overview,orders,products,customers,analytics,agents}, signOut, kpi, table, status, agents).
- src/lib/chart-theme.ts -> chartColors{accent,accentSoft,ink,muted,hairline,positive,warning,critical,paperOnPanel} (all var(--color-*)), chartAxisProps, chartGridProps.
- src/app/globals.css -> Tailwind v4 @theme tokens. Utilities available: bg-paper, bg-card, bg-panel, bg-panel-2, text-ink, text-muted, text-paper-on-panel, text-accent, text-positive, text-warning, text-critical, bg-accent, bg-accent-soft, border-hairline, rounded-card, font-sans, font-mono, font-serif. NEVER write a raw hex anywhere — only these token utilities / var(--color-*).
- src/app/layout.tsx already exists (root <html>, fonts, <Providers> with QueryClient). DO NOT recreate it.
- e2e/selectors.ts -> export const TID. Keys: collectionCard, productCard, pdpTitle, pdpPrice, addToCart, cartCount, cartLineItem, cartTotal, checkoutEmail, checkoutName, checkoutSubmit, orderConfirmation, orderConfirmationId, orderConfirmationTotal, loginEmail, loginPassword, loginSubmit, ordersTable, orderRow, orderRowId, orderRowCustomer, orderRowTotal.
RULES: Server Components by default; add "use client" ONLY for interactivity/hooks/charts/state. data-testid (use TID.* values) on every interactive/asserted element. Validate inputs with zod. Client sends only {productSlug, qty} to checkout — never a price. Run "pnpm exec tsc --noEmit" and fix errors in YOUR files (ignore errors originating in files another agent owns this run).`

// ---------- STAGE 1: DESIGN SYSTEM ----------
phase('Design System')
const designPrompt = `You are the ui-ux-designer. Build the Sand+Clay shared component library for Omakase. cwd /Users/acunamatata/workspace/omakase-live. You OWN ONLY: src/components/ui/** . Do NOT create pages, route groups, store/command feature components, or edit lib/content/config.

${BRAND}
${CONTRACT}

Build these primitives, ONE FILE EACH under src/components/ui/, plus an index.ts barrel that re-exports all. Token-driven (no raw hex). Use cn() from @/lib/utils. Server components by default; mark "use client" only where noted.
- Button.tsx ("use client"): props { variant?: 'primary'|'ghost'|'quiet'; size?: 'sm'|'md'; } + native button props incl. data-testid, onClick, type, disabled. primary = bg-accent text-paper-on-panel hover slightly darker; ghost = border border-hairline text-ink hover:bg-accent-soft/40; quiet = text-accent underline-offset. rounded-card, font-medium, focus-visible:ring-2 ring-accent. Also export a LinkButton or support asChild via a Slot-like pattern (optional) — simplest: a separate <a>-styled variant is fine.
- Badge.tsx (server): props { tone?: 'neutral'|'positive'|'warning'|'critical'|'live' }. neutral=border-hairline text-muted; positive/warning/critical = soft tint of that token + the token text; live = bg-critical text-paper-on-panel with a small pulsing dot (animate-pulse). font-mono text-xs.
- Card.tsx (server): bg-card border border-hairline rounded-card; props { as?, className?, children, padded? }.
- Hairline.tsx (server): a 1px rule; props { orientation?: 'h'|'v', className? } using border-hairline.
- Eyebrow.tsx (server): font-mono text-xs uppercase-NONE tracking-[0.08em] text-muted; mixed-case label.
- Display.tsx (server): big sans heading; props { as?: 'h1'|'h2'|'h3'; size?: 'xl'|'lg'|'md' }; tracking-[-0.02em], font-sans, mixed-case (NEVER uppercase).
- Prose.tsx (server): body copy wrapper, leading-relaxed max-w-prose; renders <em> as font-serif italic (Newsreader accent).
- PriceTag.tsx (server): props { cents: number; size?: 'sm'|'md'|'lg' }; renders formatMoney(cents) in font-mono tabular-nums. DISPLAY ONLY, never an input.
- Field.tsx ("use client"): label + input; props { label, name, type?, error?, hint?, 'data-testid'?, ...inputProps }. label via Eyebrow; input bg-card border-hairline rounded-card focus:border-accent; error in text-critical.
- Select.tsx ("use client"): labeled select; props { label, name, options:{value,label}[], ...}.
- TableShell.tsx (server): styled table primitives — export Table, THead, TBody, TR, TH, TD (or a single TableShell with subcomponents). header font-mono text-muted, row border-hairline, numeric cells tabular-nums. (Client feature tables will wrap these.)
- KpiStat.tsx (server): props { label, value, delta? }; Eyebrow label + large font-sans value + optional Badge delta.
- SectionPanel.tsx (server): dark band bg-panel text-paper-on-panel rounded-card; props { children, className? }.
- HonestyBadge.tsx (server): renders <Badge tone="live">LIVE · FAKE DATA</Badge> (text from commandContent.honestyBadge is fine, or literal).
- Skeleton.tsx (server): bg-accent-soft/40 animate-pulse rounded-card; props { className? }.
index.ts: re-export every component.
Finish by running "pnpm exec tsc --noEmit" and fixing any errors in src/components/ui/*. Report the exact prop signature of each primitive in exportsOrNotes (surface agents will import these).`

const design = await agent(designPrompt, { label: 'design-system', phase: 'Design System', schema: RESULT_SCHEMA })

// ---------- STAGE 2: SURFACES (parallel, disjoint) ----------
phase('Surfaces')
const designNote = `\n## DESIGN SYSTEM IS NOW ON DISK at src/components/ui/ (index.ts barrel). READ src/components/ui/index.ts for exact primitive APIs. Notes from the designer:\n${design && design.exportsOrNotes ? design.exportsOrNotes : '(see the files)'}\n`

const storePrompt = `You are the fullstack-engineer building the OMAKASE STOREFRONT. cwd /Users/acunamatata/workspace/omakase-live. You OWN ONLY: src/app/(store)/** , src/app/api/checkout/route.ts , src/app/order/** , src/components/store/** . Do NOT touch app/(command), app/login, src/components/ui, src/components/command, lib, content, config.

${BRAND}
${CONTRACT}
${designNote}

Build the warm-paper editorial storefront. Use storeContent for ALL copy. Read product/collection data from the seam (dataLayer) in Server Components. Prices come from the server; the client posts only {productSlug, qty}.

ROUTES & FILES:
- src/app/(store)/layout.tsx: store chrome — a thin header (wordmark "Omakase" linking /, quiet nav to Collections/Position, a cart link showing cart count) with a hairline bottom rule, and a footer (storeContent.footer: "Join the list." + a notify email Field + "Notify me" button; rights line). Wrap children in a CartProvider (see below) so cart state persists across navigation. Background bg-paper.
- CART STATE: src/components/store/cart-context.tsx ("use client"): a CartProvider + useCart hook backed by localStorage (key 'omk-cart'); cart item = { slug, name, price (cents), image, qty }. Actions: add(item), setQty, remove, clear; derived count and subtotal(cents). The header cart count badge uses data-testid={TID.cartCount} and shows total quantity.
- src/app/(store)/page.tsx (home '/'): hero (storeContent.hero.headline "Chosen for you. Made to keep." + sub + CTA to /collections), then the 6 collections as cards (each a <Link> to /collections/[slug]) with data-testid={TID.collectionCard}, glyph + name + tagline. A short "Position" teaser linking to /position. Calm, lots of whitespace.
- src/app/(store)/collections/page.tsx ('/collections'): storeContent.collectionsIndex intro + the 6 collection cards (data-testid={TID.collectionCard}).
- src/app/(store)/collections/[slug]/page.tsx (async params): one collection — glyph/name/tagline/blurb, then its products as a grid of ProductCard (each links to /products/[slug], data-testid={TID.productCard}). Use generateStaticParams optionally. 404 via notFound() if unknown.
- src/app/(store)/products/[slug]/page.tsx (async params): the PDP. Server-render the product: image (next/image, picsum host is allowed in next.config), name with data-testid={TID.pdpTitle}, PriceTag with data-testid={TID.pdpPrice} (render formatMoney on the wrapper or put the testid on the price text element), description, materials, collection link. For Kuro (isLimited) show a numbered/edition note ("Drop NN · Edition of N, numbered.") and low-stock line. An AddToOrder client island (button data-testid={TID.addToCart}) that adds {slug,name,price,image,qty:1} to the cart and updates the count. notFound() if unknown.
- src/app/(store)/position/page.tsx ('/position'): the POSITION manifesto from storeContent.position — title "Leave it to us.", the paragraphs, signoff お任せ. Large sans display, mixed-case, a single serif-italic accent at most. No accent-color decoration.
- src/app/(store)/cart/page.tsx ('/cart'): client page reading useCart — list line items (each data-testid={TID.cartLineItem}: name, PriceTag, qty stepper, remove), subtotal with data-testid={TID.cartTotal} (formatMoney of subtotal cents), and a "Check out" link to /checkout. Empty state from storeContent.cart.
- src/app/(store)/checkout/page.tsx ('/checkout'): a client CheckoutForm — name Field (data-testid={TID.checkoutName}), email Field (data-testid={TID.checkoutEmail}), an order summary, and a submit Button (data-testid={TID.checkoutSubmit}). On submit: POST /api/checkout with JSON { customer:{name,email}, items: cart.map(i=>({productSlug:i.slug, qty:i.qty})) }. On 201, clear the cart and router.push('/order/'+order.reference). Show storeContent.checkout.fakeNotice (no card charged). Disable submit if cart empty.
- src/app/api/checkout/route.ts: POST handler. Parse JSON, checkoutSchema.safeParse; 400 on failure. Call dataLayer.createOrder(parsed.data) (price resolved server-side). Return NextResponse.json({ order }, { status: 201 }).
- src/app/order/[ref]/page.tsx (async params, '/order/OMK-#####'): server component; const order = await dataLayer.getOrder(ref); if !order notFound(). Render a calm confirmation: container data-testid={TID.orderConfirmation}; the reference with data-testid={TID.orderConfirmationId} (visible text = order.reference); the total with data-testid={TID.orderConfirmationTotal} (visible text = formatMoney(order.total)); line items; storeContent.confirmation copy ("That's done." etc).
- src/components/store/*: ProductCard, CollectionCard, AddToOrder, CartLine, CheckoutForm, StoreHeader, StoreFooter, NotifyForm as needed. Reuse ui primitives.
COPY RULE: every customer-facing string on-voice, ZERO wellness/hype/urgency. Run "pnpm exec tsc --noEmit" and fix errors in YOUR files. Report notes.`

const commandPrompt = `You are the fullstack-engineer building the OMAKASE COMMAND CENTER (operator console). cwd /Users/acunamatata/workspace/omakase-live. You OWN ONLY: src/app/(command)/** , src/app/login/** , src/app/api/{orders,kpis,products,customers}/route.ts , src/components/command/** . Do NOT touch app/(store), app/order, app/api/checkout, src/components/ui, src/components/store, lib, content, config.

${BRAND}
${CONTRACT}
${designNote}

Build the operator command center. URLs are under /command/* (the route group folder is app/(command)/command/...). The (command) layout enforces auth. Login at /login is PUBLIC. Use commandContent for labels. Dark --panel chrome with "OMAKASE · OPERATOR" and the LIVE · FAKE DATA honesty badge. Read data from the seam (dataLayer) directly in Server Components (mark those pages 'export const dynamic = "force-dynamic"' so fresh orders show). Pass data as props to client components for tables/charts (TanStack Table + Recharts). You do NOT need TanStack Query for the critical path — server-direct reads are required so a new order appears immediately.

ROUTES & FILES:
- src/app/login/page.tsx ('/login', PUBLIC): a calm centered login. A client form using useActionState(login) from @/lib/auth/actions: email Field (data-testid={TID.loginEmail}), password Field (data-testid={TID.loginPassword}), submit Button (data-testid={TID.loginSubmit}). Show error text on bad creds. On success the action redirects to /command. Hint the demo cred subtly (operator@omakase.jp / omakase) as fake-data honesty.
- src/app/(command)/layout.tsx: const s = await getSession(); if(!s) redirect('/login'). Render operator chrome: a dark SectionPanel top bar with commandContent.brand ("OMAKASE · OPERATOR"), the HonestyBadge (LIVE · FAKE DATA), a nav (Overview /command, Orders /command/orders, Products /command/products, Customers /command/customers, Analytics /command/analytics, Agents /command/agents), and a sign-out (a form posting to a route or calling logout via a server action button). Body bg-paper.
- src/app/(command)/command/page.tsx ('/command', Overview): force-dynamic. const kpis = await dataLayer.getKpis(). A KpiStat grid (revenue formatMoney, orders, avg order, units sold, active customers, low stock). A RevenueChart (client, Recharts area/line) fed kpis.revenueByDay. An OrdersByCollection bar/list fed kpis.ordersByCollection. Recent orders preview (first 5).
- src/app/(command)/command/orders/page.tsx ('/command/orders'): force-dynamic. const orders = await dataLayer.getOrders(). Render an OrdersTable (client, TanStack Table) with table data-testid={TID.ordersTable}; EACH row data-testid={TID.orderRow} AND attribute data-order-id={order.reference}; within the row, a cell with data-testid={TID.orderRowId} (text=order.reference), data-testid={TID.orderRowCustomer} (text includes order.customerEmail), data-testid={TID.orderRowTotal} (text=formatMoney(order.total)). Columns: reference, customer (name+email), status (Badge), total, placed (formatDate). Provide a filter input. The newest order (just placed in the store) must appear because the page reads the seam live.
- src/app/(command)/command/products/page.tsx: dataLayer.getProducts() -> ProductsTable (client) with collection, price (formatMoney), stock, limited badge.
- src/app/(command)/command/customers/page.tsx: dataLayer.getCustomers() -> CustomersTable with segment badge, ordersCount, lifetimeValue (formatMoney).
- src/app/(command)/command/analytics/page.tsx: force-dynamic. dataLayer.getKpis() -> a few Recharts charts (revenue over time, orders by collection, AOV) — all client, themed via chartColors/chartAxisProps/chartGridProps, wrapped in ResponsiveContainer.
- src/app/(command)/command/agents/page.tsx: commandContent.agents — a calm list of the fictional floor automations (Restock watch, Drop guard, Order triage) as Cards with Badge statuses. Static, on-voice.
- Operator API routes src/app/api/{orders,kpis,products,customers}/route.ts: GET handlers that call await getSession() and return 401 if absent, else NextResponse.json(await dataLayer.getX()). (Thin; pages read the seam directly, but provide these for completeness.)
- src/components/command/*: OrdersTable, ProductsTable, CustomersTable, RevenueChart, CollectionBars, KpiGrid, CommandNav, SignOutButton. Tables use @tanstack/react-table (client) and the ui TableShell. Charts use recharts (client, "use client", ResponsiveContainer, chartColors).
Run "pnpm exec tsc --noEmit" and fix errors in YOUR files. Report notes.`

const [store, command] = await parallel([
  () => agent(storePrompt, { label: 'storefront', phase: 'Surfaces', schema: RESULT_SCHEMA }),
  () => agent(commandPrompt, { label: 'command-center', phase: 'Surfaces', schema: RESULT_SCHEMA }),
])

// ---------- STAGE 3: QA ----------
phase('QA')
const qaPrompt = `You are qa. Write the Playwright e2e suite for Omakase. cwd /Users/acunamatata/workspace/omakase-live. You OWN ONLY: e2e/**.spec.ts and e2e/fixtures/** . A playwright.config.ts already exists (single webServer = build+start, ONE process; testMatch '**/*.spec.ts'; workers 1; retries 0). e2e/selectors.ts exists (export const TID). Do NOT modify app/src/config. Do NOT run the full suite (the director runs the gate) — but you MAY run "pnpm exec tsc --noEmit" to ensure your test files type-check.

${BRAND}
${CONTRACT}

The storefront and command center are now built. Storefront URLs: / , /collections , /collections/[slug] , /products/[slug] , /cart , /checkout , /order/[ref] , /position. Command: /login (public) , /command , /command/orders , /command/products , /command/customers , /command/analytics , /command/agents. Demo operator cred: operator@omakase.jp / omakase. New orders get references OMK-10051+.

Write:
1. e2e/fixtures/auth.ts: export async function loginAsOperator(page): goto('/login'), fill TID.loginEmail with 'operator@omakase.jp', TID.loginPassword with 'omakase', click TID.loginSubmit, wait for URL '**/command**'.
2. e2e/full-loop.spec.ts — THE proof. test('storefront checkout becomes a command-center order'):
   - goto '/', click first [data-testid=TID.collectionCard], then on the collection page click first [data-testid=TID.productCard] -> PDP. Expect TID.pdpTitle visible. Read TID.pdpPrice text.
   - Click TID.addToCart. Expect TID.cartCount to have text '1'.
   - goto '/cart'; read TID.cartTotal text (trim).
   - Build a unique run suffix from the current epoch-millisecond timestamp combined with a short random base36 fragment (so the order is findable and isolated); customerEmail = 'qa+'+suffix+'@omakase.test', customerName='QA '+suffix.
   - goto '/checkout'; fill TID.checkoutName and TID.checkoutEmail; click TID.checkoutSubmit; wait for networkidle / URL '/order/'.
   - Expect TID.orderConfirmation visible. Read orderRef = TID.orderConfirmationId text (trim); orderTotal = TID.orderConfirmationTotal text (trim). Expect orderRef matches /OMK-\\d+/. Expect orderTotal === cartTotal.
   - loginAsOperator(page). goto '/command/orders'. Expect TID.ordersTable visible.
   - const row = page.locator('[data-order-id="'+orderRef+'"]'); expect row visible. Within row expect TID.orderRowId has text orderRef, TID.orderRowCustomer contains customerEmail, TID.orderRowTotal has text orderTotal.
   Use web-first assertions (toBeVisible/toHaveText), testid selectors, and waitForLoadState('networkidle') after the checkout POST and the orders navigation. No waitForTimeout.
3. e2e/storefront-smoke.spec.ts: goto '/'; expect getByTestId(TID.collectionCard) toHaveCount(6).
4. e2e/command-auth.spec.ts: (a) goto '/command/orders' unauthenticated -> expect URL matches /\\/login/ and TID.loginSubmit visible. (b) loginAsOperator then goto '/command/orders' -> expect TID.ordersTable visible.
Run "pnpm exec tsc --noEmit" to ensure the specs type-check (they import TID from ./selectors). Report notes (and any selector the surfaces may be missing).`

const qa = await agent(qaPrompt, { label: 'qa', phase: 'QA', schema: RESULT_SCHEMA })

return { design, store, command, qa }
