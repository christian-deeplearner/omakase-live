import { defineConfig, devices } from '@playwright/test';

/**
 * LIVE-URL config — runs the e2e/live/** specs against a deployed Vercel URL.
 *
 * There is NO webServer here: nothing is started locally. The target is whatever
 * BASE_URL points at. If BASE_URL is unset we throw a loud error rather than let
 * anyone silently run the live gate against nothing (or against localhost).
 */
const BASE_URL = process.env.BASE_URL;

if (!BASE_URL) {
  throw new Error(
    'BASE_URL is required for the live Playwright config. ' +
      'Set it to the deployed URL, e.g. BASE_URL=https://omakase-live.vercel.app pnpm test:live',
  );
}

export default defineConfig({
  testDir: './e2e/live',
  fullyParallel: false,
  workers: 1,
  retries: 1,
  reporter: 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
