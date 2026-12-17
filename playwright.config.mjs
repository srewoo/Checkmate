// End-to-end tests: the real extension loaded into Playwright's Chromium (see e2e/fixtures.mjs).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60000,
  workers: 1, // one persistent browser profile at a time
  reporter: process.env.CI ? 'github' : 'list',
  // CI runners have no GPU: WebGL runs in software (SwiftShader) and 3D frames are slow, so actions wait longer there
  use: { actionTimeout: process.env.CI ? 30000 : 10000 },
  expect: { timeout: process.env.CI ? 20000 : 5000 },
});
