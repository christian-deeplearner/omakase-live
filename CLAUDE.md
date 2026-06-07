# Omakase

Leave it to us.
The chef's selection.

Read this before you build.

Omakase (お任せ, "leave it to the house to choose") is a fictional high-end Japanese
luxury label. We are building one Next.js app with two surfaces — the store the buyer
sees and the command console the house runs — over a single deterministic fake-data
seam. There is no real data and no real backend. Everything is seeded and resolved
server-side. This document is the operating doc. The five H2 headings below are
load-bearing: agents and the lint grep for them. Do not rename or reorder them.

## Who

Omakase is the house. The buyer leaves the choosing to us; we answer with curated
essentials, chosen for them. The brand voice is calm, spare, and certain. It states;
it does not sell.

The build is one Next.js application. Two surfaces share one codebase and one data
seam:

- `app/(store)` — the storefront the buyer reads.
- `app/(command)` — the console house staff operate.

Both read from a single in-memory, deterministic fake-data layer. No real services,
no network calls to a backend, no database. The seam is the product: it is shaped so
that swapping fake data for real data is a one-file change.

## What

- Name: Omakase. Tagline: "Leave it to us." Secondary: "The chef's selection."
- Positioning: curated essentials, chosen for you. Considered, calm, and built to last.
- Surfaces: `app/(store)` (buyer) and `app/(command)` (house staff).

The seam law:

- All data flows through `src/lib/data-layer`. Nothing else reaches the data.
- No component and no route imports `faker` or a fixture file directly. Ever.
- Swap-to-real is one file: replace the data-layer implementation, nothing else.

Fixed stack:

- Next.js 16 (App Router), React Server Components, TypeScript (strict).
- Tailwind v4 for styling. `jose` for token work. `faker` for seeded fake data.
- `zod` for input validation. Recharts for charts. TanStack Table for tables.

Hard engineering rules:

- Strict TypeScript. No `any`. One type source of truth: `src/lib/types.ts`.
- Never invent a hex value. Use the Sand and Clay tokens only.
- The client never sets a price. The server resolves price in the data-layer.
- Validate every input with `zod` at the boundary.
- Server Components by default. Add `"use client"` only for interactivity, hooks,
  or charts.
- Put a `data-testid` on every interactive element.
- `faker` is seeded and deterministic. The same seed gives the same data, always.

## Who-For

Two readers. They are not the same person and must not be addressed the same way.

- The store reader is a discerning buyer who already trusts the house. They are calm
  and unhurried. They are never sold to, rushed, or flattered. Copy on the store is
  spare and material: it names the thing and lets it stand.
- The command reader is house staff. They want dense, legible instrumentation, not
  storytelling. The console reports state — orders, KPIs, inventory — in plain numbers
  and short labels. No marketing voice on the console.

## How-We-Talk

Spare, material, certain. Short declaratives. Concrete nouns. Sentence case for prose.
Numerals for numbers. Oxford comma. No exclamation marks.

Banked lines, used as written:

- Left as it was found.
- One line, drawn once.
- Nothing extra.
- Leave it to us.
- The chef's selection.
- Considered, calm, and built to last.

State the thing; do not sell it. If a sentence could appear in a hype deck, cut it.

## What-We-Refuse

We do not ship these. In any customer copy they are banned outright:

- Hype: amazing, revolutionary, game-changing, must-have, elevate, unlock, iconic,
  obsessed, "curated" as filler.
- Urgency theater: countdowns, "only N left," "selling fast," hurry, limited-time on
  anything that is not Kuro.
- Wellness and somatic language: mindful, ritual, intention, breathe, grounding,
  nourish, self-care, wellness, energy, balance, presence, "calm your," centred,
  sacred, journey-as-transformation. This ban is total. See
  `knowledge-base/voice/banned-words.md`.
- Emojis. Anywhere in customer copy.
- Hallucinated facts. Do not invent specs, materials, prices, or origins.

If a requirement needs any of these, stop and flag the director.
