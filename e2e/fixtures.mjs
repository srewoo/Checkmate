// Loads the unpacked extension (this repo) into a fresh persistent Chromium profile and opens game.html with the
// given settings, on the 2D board so tests don't depend on WebGL.
import { test as base, chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const test = base.extend({
  context: async ({}, use) => { // eslint-disable-line no-empty-pattern
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      args: [
        `--disable-extensions-except=${root}`, `--load-extension=${root}`,
        // headless can't resolve the mDNS names WebRTC uses to hide local IPs, so two windows couldn't find each other
        '--disable-features=WebRtcHideLocalIpsWithMdns',
        ...(process.env.SOFTWARE_GL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), // CI runners have no GPU
      ],
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
    await use(worker.url().split('/')[2]);
  },
  /** openGame({mode: 'ai', ...}) -> the game page, started with those settings. */
  openGame: async ({ page, extensionId }, use) => {
    await use(async (settings = {}) => {
      const url = `chrome-extension://${extensionId}/game.html`;
      await page.goto(url);
      await page.evaluate((s) => {
        localStorage.setItem('checkmate.settings', JSON.stringify({ v: 2, tilt: false, speak: false, ambient: false, sfx: false, ...s }));
        sessionStorage.setItem('checkmate.introShown', '1'); // a returning session: no intro or home screen in the way
      }, settings);
      await page.reload();
      await page.locator('#board [data-sq="e2"]').waitFor();
      return page;
    });
  },
});
export const expect = test.expect;
