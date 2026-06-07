import { expect, test } from '@playwright/test';
import { TID } from '../selectors';
import { loginAsOperator } from '../fixtures/auth';

/**
 * LIVE-URL smoke checks — the BLOCKING gate for the Vercel deployment.
 *
 * SERVERLESS REALITY: Vercel runs Next on stateless Fluid-Compute instances and
 * the seam's globalThis store is per-instance + ephemeral. So this file asserts
 * ONLY what is RELIABLE on serverless: storefront browsing (collections, PDPs,
 * cart), the single-request checkout API (server-side pricing), operator login,
 * and the SEEDED console ledger (OMK-10001..OMK-10050).
 *
 * It deliberately does NOT read back a newly placed order across requests — that
 * is best-effort only (a separate request may hit a different instance) and lives
 * in the informational live-loop.spec.ts, not in this blocking gate.
 *
 * baseURL comes from playwright.live.config.ts (process.env.BASE_URL).
 */
test('home lists six collections', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId(TID.collectionCard)).toHaveCount(6);
});

test('a PDP renders', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId(TID.collectionCard).first().click();
  await page.getByTestId(TID.productCard).first().click();

  await expect(page.getByTestId(TID.pdpTitle)).toBeVisible();
  await expect(page.getByTestId(TID.pdpPrice)).toBeVisible();
});

test('add to cart updates the count', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId(TID.collectionCard).first().click();
  await page.getByTestId(TID.productCard).first().click();

  await page.getByTestId(TID.addToCart).click();
  await expect(page.getByTestId(TID.cartCount)).toHaveText('1');
});

test('checkout API resolves price server-side and returns 201', async ({
  request,
}) => {
  // A single request — reliable even on serverless. Proves the seam wiring and
  // server-side pricing live: the client posts only { productSlug, qty }.
  const res = await request.post('/api/checkout', {
    data: {
      customer: { name: 'Live Smoke', email: 'live+smoke@omakase.test' },
      items: [{ productSlug: 'kinari-crew', qty: 1 }],
    },
  });

  expect(res.status()).toBe(201);

  const body = await res.json();
  expect(body.order.reference).toMatch(/OMK-\d+/);
  expect(body.order.total).toBe(24000);
});

test('operator can sign in', async ({ page }) => {
  await loginAsOperator(page);
  await expect(page).toHaveURL(/\/command/);
});

test('seeded order ledger is present', async ({ page }) => {
  await loginAsOperator(page);

  await page.goto('/command/orders');
  await expect(page.getByTestId(TID.ordersTable)).toBeVisible();

  // The 50 seeded historical orders (OMK-10001..OMK-10050) ship with the build
  // and survive on every instance — at least one must be visible.
  await expect(page.getByText(/OMK-100\d\d/).first()).toBeVisible();
});

test('unauthenticated console redirects to login', async ({ browser }) => {
  // A fresh context guarantees no operator session cookie leaks in.
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto('/command/orders');
    await expect(page).toHaveURL(/\/login/);
  } finally {
    await context.close();
  }
});
