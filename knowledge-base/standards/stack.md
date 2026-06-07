# Stack

The stack is pinned. Do not add a library without an ADR. Do not swap a pinned
version on a whim.

## Pinned

- Next.js 16 (App Router). Server Components by default.
- React 19.
- TypeScript, strict mode. No `any`. One type source: `src/lib/types.ts`.
- Tailwind CSS v4 for styling. Sand and Clay tokens only — never a raw hex.
- `zod` for input validation at every boundary.
- `jose` for token signing and verification.
- `faker` for seeded, deterministic fake data, behind the data-layer only.
- Recharts for charts (command surface).
- TanStack Table for tables (command surface).
- Playwright for end-to-end tests — the gate of record.

## Gotchas

### Next.js 16

- Middleware moved. Use `proxy.ts` at the project root, not `middleware.ts`. The
  conventions changed in 16; check the file name before wiring auth or routing logic.
- Async request APIs. `cookies()`, `headers()`, and `params` are async. Await them.
- Server Components are the default. A file is server-side unless it opens with
  `"use client"`. Add that directive only for interactivity, hooks, or charts.
- `params` and `searchParams` in pages are promises. Type and await them.

### Tailwind v4

- Configuration is CSS-first. Tokens live in the CSS layer via `@theme`, not in a
  large JS `tailwind.config`. Define Sand and Clay there.
- No arbitrary hex in class names. If a colour is needed, it is a token. If the token
  does not exist, stop and ask the director — do not invent one.
- Import is `@import "tailwindcss";`, a single line, not the three v3 directives.

### jose

- `jose` is async and runs on the Edge runtime. Sign and verify with `SignJWT` and
  `jwtVerify`; both return promises.
- Keys are `Uint8Array` or `KeyLike`, not raw strings. Encode secrets before use.
- This is fake-auth for the console only. No real identity provider. Keep it behind
  the seam where it belongs.

### faker

- Seed it. Call `faker.seed(<fixed>)` so the same run yields the same data. Tests and
  the command surface depend on this determinism.
- `faker` is imported only inside `src/lib/data-layer`. No component, page, or test
  imports `faker` directly. This is the seam law.
- Generate once, at the seam. Do not scatter `faker` calls through the app; resolve
  data in the data-layer and pass plain typed objects outward.
