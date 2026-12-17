// End-to-end tests: the real extension loaded into Playwright's Chromium (see e2e/fixtures.mjs).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60000,
  workers: 1, // one persistent browser profile at a time
  reporter: process.env.CI ? 'github' : 'list',
  use: { actionTimeout: 10000 },
});
