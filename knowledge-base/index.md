# Memory base index

Start at the repo root `CLAUDE.md`. This index maps a question to the file that
answers it. Read the file before you act.

## Voice and copy

- How do we sound? What is the register, cadence, and store-vs-command split?
  → [voice/register.md](voice/register.md)
- What words are banned? (Linted, one term per line.)
  → [voice/banned-words.md](voice/banned-words.md)
- What does a good rewrite look like? (Before → after.)
  → [voice/examples.md](voice/examples.md)
- What are the approved and forbidden lines, for a build-time lint?
  → [voice/voice.ts](voice/voice.ts)

## Who we write for

- Who are the two readers (store buyer, house staff)?
  → [customer/personas.md](customer/personas.md)
- What is the contract between the store surface and the command surface?
  → [customer/surfaces.md](customer/surfaces.md)

## Engineering standards

- What is the pinned stack, and what are the Next 16 / Tailwind v4 / jose / faker
  gotchas?
  → [standards/stack.md](standards/stack.md)
- What is the data seam law? What methods does the DataLayer expose?
  → [standards/data-layer.md](standards/data-layer.md)
- How do components work — `cn`, token-only color, `data-testid`, RSC vs client,
  Recharts and TanStack placement?
  → [standards/components.md](standards/components.md)
- How do we test? What is the gate of record?
  → [standards/testing.md](standards/testing.md)

## Decisions

- How do I write a decision record?
  → [decisions/0001-record-template.md](decisions/0001-record-template.md)
- Why one in-memory seam, client-never-prices, swap-to-real?
  → [decisions/0002-data-seam.md](decisions/0002-data-seam.md)

## Learnings

- What has broken, and what rule prevents it now? (Append-only.)
  → [learnings/README.md](learnings/README.md)
