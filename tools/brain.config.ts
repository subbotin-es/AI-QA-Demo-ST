import { defineConfig, devices } from '@playwright/test';
import { sharedUse } from '../playwright.config';

/** Discovery run: writes docs/brain/. Not a test of the product. */
export default defineConfig({
  testDir: './',
  testMatch: 'brain.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: sharedUse,
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
