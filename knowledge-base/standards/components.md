# Components

How we build the UI. Spare in the markup as in the copy.

## Color and tokens

- Use Sand and Clay tokens only. Never write a raw hex value in a component.
- If a colour you need does not exist as a token, stop and ask the director. Do not
  invent one. "Never invent a hex" is a hard rule.
- Tokens are defined once in the Tailwind v4 `@theme` layer. Reference them by name.

## Class composition with `cn`

- Compose class names with the `cn` helper (clsx + tailwind-merge). It merges
  conflicting Tailwind classes correctly and lets a caller override cleanly.
- Do not hand-concatenate class strings or build them with template literals when
  conditionals are involved. Use `cn`.

## Server vs client

- Server Components by default. A component is server-side unless it must not be.
- Add `"use client"` only for: interactivity (clicks, forms, inputs), React hooks
  (`useState`, `useEffect`, and friends), or charts. Nothing else justifies it.
- Keep client components small and at the leaves. Fetch and resolve data in Server
  Components through the data-layer, then pass plain typed props down.
- Never import the data-layer from a client component. Data is resolved server-side
  and passed in as props.

## Charts and tables

- Recharts renders charts and is client-side. It lives on the command surface only,
  in `"use client"` leaf components. Charts are never decorative; if a chart does not
  help staff read state faster, drop it.
- TanStack Table renders dense, sortable tables on the command surface. Also client
  where interactivity is needed; keep the data fetch on the server and pass rows in.
- The store surface rarely needs either. Product facts are plain lists.

## data-testid

- Every interactive element carries a `data-testid`. Buttons, links that act, inputs,
  selects, form controls, sortable headers, chart toggles — all of them.
- The id is stable and descriptive: `add-to-cart`, `order-row`, `kpi-revenue`,
  `sort-orders-by-date`. Tests select on these, not on text or CSS classes.
- This is what makes the Playwright gate deterministic. See
  [testing.md](testing.md).

## Types

- One type source of truth: `src/lib/types.ts`. Components import domain types from
  there. Do not redefine a shape locally; if a type is missing, add it there.
- Strict TypeScript, no `any`. Props are typed. Data-layer outputs are typed.
