// BEST-EFFORT on serverless: the in-memory store is per-instance; this loop is
// expected to pass on a warm instance and may fail on a cold start. It is
// informational, not a blocking gate.
//
// It mirrors e2e/full-loop.spec.ts but runs against baseURL (the live Vercel
// URL). A newly placed order is written into one instance's globalThis store;
// the operator's read of /command/orders is a SEPARATE request that may land on
// a different instance, where that order does not exist. That is why this lives
// outside the blocking test:live script.
import { expect, test } from '@playwright/test';
import { TID } from '../selectors';
import { loginAsOperator } from '../fixtures/auth';

test('storefront checkout becomes a command-center order (best-effort)', async ({
  page,
}) => {
  // --- Browse: home -> collection -> product detail page. ---
  await page.goto('/');

  await page.getByTestId(TID.collectionCard).first().click();
  await page.getByTestId(TID.productCard).first().click();

  await expect(page.getByTestId(TID.pdpTitle)).toBeVisible();
  await expect(page.getByTestId(TID.pdpPrice)).toBeVisible();

  // --- Add to cart: the header badge must reflect exactly one unit. ---
  await page.getByTestId(TID.addToCart).click();
  await expect(page.getByTestId(TID.cartCount)).toHaveText('1');

  // --- Cart: capture the authoritative line/total to assert later. ---
  await page.goto('/cart');
  const cartTotal = (await page.getByTestId(TID.cartTotal).innerText()).trim();
  expect(cartTotal.length).toBeGreaterThan(0);

  // --- Unique, findable, isolated identity for this run's order. ---
  const suffix = `${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const customerEmail = `qa+${suffix}@omakase.test`;
  const customerName = `QA ${suffix}`;

  // --- Checkout: client posts only {productSlug, qty}; price resolves server-side. ---
  await page.goto('/checkout');
  await page.getByTestId(TID.checkoutName).fill(customerName);
  await page.getByTestId(TID.checkoutEmail).fill(customerEmail);
  await page.getByTestId(TID.checkoutSubmit).click();

  // The checkout POST then a client redirect to /order/<reference>.
  await page.waitForURL('**/order/**');
  await page.waitForLoadState('networkidle');

  // --- Confirmation: reference shape + total must match the cart exactly. ---
  await expect(page.getByTestId(TID.orderConfirmation)).toBeVisible();

  const orderRef = (
    await page.getByTestId(TID.orderConfirmationId).innerText()
  ).trim();
  const orderTotal = (
    await page.getByTestId(TID.orderConfirmationTotal).innerText()
  ).trim();

  expect(orderRef).toMatch(/OMK-\d+/);
  expect(orderTotal).toBe(cartTotal);

  // --- Operator side: sign in and open the order ledger. ---
  await loginAsOperator(page);

  await page.goto('/command/orders');
  await page.waitForLoadState('networkidle');
  await expect(page.getByTestId(TID.ordersTable)).toBeVisible();

  // --- The exact order, found by its reference, with matching fields. ---
  // BEST-EFFORT: this read may hit a different instance than the write.
  const row = page.locator(`[data-order-id="${orderRef}"]`);
  await expect(row).toBeVisible();

  await expect(row.getByTestId(TID.orderRowId)).toHaveText(orderRef);
  await expect(row.getByTestId(TID.orderRowCustomer)).toContainText(
    customerEmail,
  );
  await expect(row.getByTestId(TID.orderRowTotal)).toHaveText(orderTotal);
});
