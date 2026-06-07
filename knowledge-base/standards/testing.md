# Testing

Playwright end-to-end is the gate of record. A change is not done until the e2e suite
passes against it. We observe behavior; we do not assume it.

## The gate of record

- Playwright e2e is the gate. If it is red, the change does not ship.
- The suite drives both surfaces — store and command — through real flows: browse a
  collection, view a product, place an order, read the console KPIs.
- We observe, never assume. A test asserts what the app actually rendered and did.
  "It should work" is not a passing test; a green Playwright run is.

## Selectors

- Select on `data-testid`, always. Never on visible text, never on CSS classes,
  never on DOM position.
- Every interactive element carries a `data-testid` (see
  [components.md](components.md)). Tests depend on that contract. If an element you
  need to drive has no testid, add the testid — do not fall back to a fragile
  selector.

## Determinism

- The data-layer is seeded. `faker.seed(<fixed>)` makes every run produce the same
  data, so the same assertions hold each time.
- Tests assert against the known seeded values. Because the seed is fixed, "Orders
  today: 42" is a stable assertion, not a flaky one.
- No test reaches around the seam to `faker` or a fixture. Tests read the app the way
  a user does, through the rendered UI, and the seam supplies deterministic data
  behind it.

## What a good test does

- Exercises a whole flow on a real surface, end to end.
- Selects elements by `data-testid`.
- Asserts on observed state — text rendered, navigation that happened, an order that
  was created and then read back.
- Stays green across runs because the seed is fixed.

If a test is flaky, the fault is usually a non-deterministic seam or a text-based
selector. Fix the seam or the testid; do not add a sleep.
