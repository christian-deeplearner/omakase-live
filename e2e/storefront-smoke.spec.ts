import { expect, test } from '@playwright/test';
import { TID } from './selectors';

/** The home page surfaces all six seeded collections. */
test('home page lists the six collections', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId(TID.collectionCard)).toHaveCount(6);
});
