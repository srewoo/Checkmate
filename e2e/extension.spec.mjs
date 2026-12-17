import { test, expect } from './fixtures.mjs';

const sq = (page, s) => page.locator(`#board [data-sq="${s}"]`);
const pieces = (page) => page.locator('#board .pc');
async function move(page, from, to) {
  await sq(page, from).click();
  await sq(page, to).click();
}

test('boots without errors and plays a move with the opening named', async ({ openGame, page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openGame({ mode: 'local' });
  await expect(pieces(page)).toHaveCount(32);
  await move(page, 'e2', 'e4');
  await expect(page.locator('#moves')).toContainText('e4');
  await expect(page.locator('#opening')).toHaveText("King's Pawn Opening");
  await move(page, 'c7', 'c5');
  await expect(page.locator('#opening')).toHaveText('Sicilian Defence');
  expect(errors).toEqual([]);
});

test('blindfold hides the pieces and Peek shows them briefly', async ({ openGame, page }) => {
  await openGame({ mode: 'local', blind: true });
  await expect(pieces(page)).toHaveCount(0);
  await expect(sq(page, 'e2')).toHaveAttribute('aria-label', 'e2');
  await move(page, 'e2', 'e4'); // still playable by square
  await expect(page.locator('#moves')).toContainText('e4');
  await page.locator('#peek').click();
  await expect(pieces(page)).toHaveCount(32);
  await expect(pieces(page)).toHaveCount(0, { timeout: 5000 });
});

test('analysis board shows three Stockfish lines and plays one on click', async ({ openGame, page }) => {
  await openGame({ mode: 'analysis' });
  const lines = page.locator('#lines button');
  await expect(lines).toHaveCount(3, { timeout: 20000 });
  await expect(lines.first()).toContainText('1.');
  await lines.first().click();
  await expect(page.locator('#moves span')).toHaveCount(1);
  await expect(page.locator('#status')).toContainText('Analysis · Black to move');
});

test('opening trainer answers from the book and takes back a wrong move', async ({ openGame, page }) => {
  await openGame({ mode: 'opening', opening: 'ruy-closed' });
  await move(page, 'e2', 'e4');
  await expect(page.locator('#moves span')).toHaveCount(2); // book reply 1... e5
  await expect(page.locator('#moves')).toContainText('e5');
  await move(page, 'f1', 'c4'); // the book wants Nf3
  await expect(page.locator('#heard')).toContainText('Nf3');
  await expect(page.locator('#moves span')).toHaveCount(2, { timeout: 5000 });
});

test('endgame drill starts from its position', async ({ openGame, page }) => {
  await openGame({ mode: 'drill', drill: 'kq-k' });
  await expect(pieces(page)).toHaveCount(3);
  await expect(page.locator('#draw')).toBeHidden();
});

test('settings dialog shows the new modes and their pickers', async ({ openGame, page }) => {
  await openGame({ mode: 'local' });
  await page.locator('#settingsBtn').click();
  await page.getByRole('radio', { name: 'Endgame drills' }).check();
  await expect(page.locator('#drillSel option')).toHaveCount(7);
  await page.getByRole('radio', { name: 'Opening trainer' }).check();
  await expect(page.locator('#openingSel option').first()).toContainText('as');
  await page.getByRole('radio', { name: 'Online · 2 extension users' }).check();
  await expect(page.locator('#clockOnline')).toBeVisible();
});

test('backend-free: a 3D game with intro and moves makes no network requests', async ({ context, page, extensionId }) => {
  test.slow(); // 3D: software rendering on CI
  await page.setViewportSize({ width: 560, height: 860 }); // the real popup size, and cheaper frames
  const outside = [];
  context.on('request', (r) => { if (!r.url().startsWith(`chrome-extension://${extensionId}/`)) outside.push(r.url()); });
  await page.goto(`chrome-extension://${extensionId}/game.html`);
  await page.evaluate(() => { localStorage.setItem('checkmate.settings', JSON.stringify({ tilt: true, speak: false, ambient: false, sfx: false, mode: 'ai', level: 'easy' })); sessionStorage.clear(); });
  await page.reload();
  await page.locator('#board3d canvas').waitFor({ timeout: 30000 });
  // a fresh session: the intro plays, then the home screen opens (on a slow CI renderer the intro may be over already)
  await expect(page.locator('#lobby')).toBeVisible({ timeout: 30000 });
  await page.locator('#lobbyClose').click();
  await page.locator('#board3d').focus();
  for (const k of ['Enter', 'ArrowUp', 'ArrowUp', 'Enter']) await page.keyboard.press(k); // e2-e4: focus puts the cursor on e2
  await expect(page.locator('#moves span')).toHaveCount(2, { timeout: 15000 }); // the computer replied
  expect(outside).toEqual([]);
});

test('home screen: Menu lists the modes and a card starts that mode', async ({ openGame, page }) => {
  await openGame({ mode: 'local' });
  await page.locator('#menuBtn').click();
  await expect(page.locator('#lobby .card')).toHaveCount(9);
  await expect(page.locator('#lobby .card.big')).toContainText('Next on the ladder');
  await page.getByRole('button', { name: /Endgame drills/ }).click();
  await expect(page.locator('#lobby')).not.toBeVisible();
  await expect(pieces(page)).toHaveCount(3);
});

test('settings saved with 3D off by an older build open on the 3D board', async ({ page, extensionId }) => {
  test.slow();
  await page.setViewportSize({ width: 560, height: 860 });
  await page.goto(`chrome-extension://${extensionId}/game.html`);
  await page.evaluate(() => { localStorage.setItem('checkmate.settings', JSON.stringify({ tilt: false, mode: 'local', speak: false, sfx: false, ambient: false })); sessionStorage.setItem('checkmate.introShown', '1'); });
  await page.reload();
  await expect(page.locator('#board3d canvas')).toBeVisible();
  await page.locator('#settingsBtn').click();
  await expect(page.locator('#settingsForm input[name="tilt"]')).toBeChecked();
});
