import { expect, test } from '@playwright/test';
import { TID } from './selectors';
import { loginAsOperator } from './fixtures/auth';

/**
 * The proof: a real storefront checkout must surface, end to end, as a row in
 * the operator's order ledger. Browse -> add to cart -> checkout -> confirmation
 * -> sign in -> find the exact order by reference, customer, and total.
 *
 * The order is isolated by a unique per-run suffix so concurrent or repeated
 * runs never collide, and so the ledger row is unambiguously findable.
 */
test('storefront checkout becomes a command-center order', async ({ page }) => {
  // --- Browse: home -> collection -> product detail page. ---
  await page.goto('/');

  await page.getByTestId(TID.collectionCard).first().click();
  await page.getByTestId(TID.productCard).first().click();

  await expect(page.getByTestId(TID.pdpTitle)).toBeVisible();
  // Price is read for sanity; the authoritative total comes from the cart.
  await expect(page.getByTestId(TID.pdpPrice)).toBeVisible();

  // --- Add to cart: the header badge must reflect exactly one unit. ---
  await page.getByTestId(TID.addToCart).click();
  await expect(page.getByTestId(TID.cartCount)).toHaveText('1');

  // --- Cart: capture the authoritative line/total to assert later. ---
  await page.goto('/cart');
  const cartTotal = (await page.getByTestId(TID.cartTotal).innerText()).trim();
  expect(cartTotal.length).toBeGreaterThan(0);

  // --- Unique, findable, isolated identity for this run's order. ---
  const suffix = `${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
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
  const row = page.locator(`[data-order-id="${orderRef}"]`);
  await expect(row).toBeVisible();

  await expect(row.getByTestId(TID.orderRowId)).toHaveText(orderRef);
  await expect(row.getByTestId(TID.orderRowCustomer)).toContainText(
    customerEmail,
  );
  await expect(row.getByTestId(TID.orderRowTotal)).toHaveText(orderTotal);
});
