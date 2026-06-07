import { type Page } from '@playwright/test';
import { TID } from '../selectors';

/** Demo operator credentials — mirrors src/lib/auth/actions.ts. */
export const OPERATOR = {
  email: 'operator@omakase.jp',
  password: 'omakase',
} as const;

/**
 * Sign in as the demo operator and land on the command center.
 * Drives the real login server action (sets the session cookie),
 * then waits for the post-login redirect to /command.
 */
export async function loginAsOperator(page: Page): Promise<void> {
  await page.goto('/login');

  await page.getByTestId(TID.loginEmail).fill(OPERATOR.email);
  await page.getByTestId(TID.loginPassword).fill(OPERATOR.password);
  await page.getByTestId(TID.loginSubmit).click();

  // The login action redirects to /command on success.
  await page.waitForURL('**/command**');
}
