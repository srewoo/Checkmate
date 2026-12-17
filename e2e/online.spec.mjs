// Two windows of the extension play each other over a real WebRTC connection (same browser, loopback).
import { test, expect } from './fixtures.mjs';

const sq = (page, s) => page.locator(`#board [data-sq="${s}"]`);
async function move(page, from, to) { await sq(page, from).click(); await sq(page, to).click(); }

/** Host and guest swap codes through the settings dialog; resolves when both are connected. */
async function connect(host, guest, { fresh = true } = {}) {
  for (const p of [host, guest]) {
    await p.locator('#settingsBtn').click();
    await p.getByRole('radio', { name: 'Online · 2 extension users' }).check();
  }
  if (fresh) await host.getByRole('radio', { name: '5 min' }).check();
  await host.locator('#hostBtn').click();
  await expect(host.locator('#invite')).not.toHaveValue('', { timeout: 15000 });
  await guest.locator('#joinBtn').click();
  await guest.locator('#inviteIn').fill(await host.locator('#invite').inputValue());
  await guest.locator('#makeReplyBtn').click();
  await expect(guest.locator('#reply')).not.toHaveValue('', { timeout: 15000 }); // cleared when a new reply starts
  await host.locator('#replyIn').fill(await guest.locator('#reply').inputValue());
  await host.locator('#connectBtn').click();
  await expect(guest.locator('#settings')).not.toBeVisible({ timeout: 15000 });
  await expect(host.locator('#settings')).not.toBeVisible();
}

test('online: shared clock, new game needs consent, and a dropped game resumes', async ({ openGame, context, page }) => {
  test.setTimeout(120000);
  const host = await openGame({ mode: 'local' });
  const guest = await context.newPage();
  await guest.goto(page.url());
  await guest.evaluate(() => sessionStorage.setItem('checkmate.introShown', '1')); // a new tab is a new session: skip its intro
  await guest.reload();
  await guest.locator('#board [data-sq="e2"]').waitFor();
  const errors = [];
  for (const p of [host, guest]) p.on('pageerror', (e) => errors.push(e.message));

  await connect(host, guest);
  await expect(guest.locator('#clocks')).toBeVisible(); // the guest got the host's 5-minute control
  await expect(guest.locator('#clocks')).toContainText('5:00');

  await move(host, 'e2', 'e4');
  await expect(guest.locator('#moves')).toContainText('e4');
  await move(guest, 'e7', 'e5');
  await expect(host.locator('#moves')).toContainText('e5');

  // mid-game, New game is only an offer until the other side accepts
  await host.locator('#newGame').click();
  await expect(host.locator('#newGame')).toHaveText('New game offered');
  await expect(guest.locator('#newGame')).toHaveText('Accept new game');
  await expect(guest.locator('#moves span')).toHaveCount(2);

  // drop the connection (host starts a new invite), then reconnect: the game carries on
  await host.locator('#settingsBtn').click();
  await host.locator('#hostBtn').click();
  await expect(guest.locator('#heard')).toContainText('disconnected', { timeout: 15000 });
  await host.locator('#settings').evaluate((d) => d.close());
  await connect(host, guest, { fresh: false });
  await expect(guest.locator('#moves span')).toHaveCount(2);
  await expect(guest.locator('#heard')).toContainText('Reconnected');
  await move(host, 'g1', 'f3');
  await expect(guest.locator('#moves')).toContainText('Nf3');

  // accepting the offer (sent fresh after the reconnect) resets both boards
  await guest.locator('#newGame').click();
  await expect(host.locator('#newGame')).toHaveText('Accept new game');
  await host.locator('#newGame').click();
  await expect(host.locator('#moves span')).toHaveCount(0);
  await expect(guest.locator('#moves span')).toHaveCount(0);
  expect(errors).toEqual([]);
});
