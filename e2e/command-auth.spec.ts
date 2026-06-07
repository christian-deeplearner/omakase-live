import { expect, test } from '@playwright/test';
import { TID } from './selectors';
import { loginAsOperator } from './fixtures/auth';

/** The command center is gated: anonymous requests are sent to the login wall. */
test('unauthenticated command access redirects to login', async ({ page }) => {
  await page.goto('/command/orders');

  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByTestId(TID.loginSubmit)).toBeVisible();
});

/** A signed-in operator reaches the order ledger. */
test('authenticated operator reaches the order ledger', async ({ page }) => {
  await loginAsOperator(page);

  await page.goto('/command/orders');
  await expect(page.getByTestId(TID.ordersTable)).toBeVisible();
});
