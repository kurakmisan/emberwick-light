// Emberwick Light — end-to-end playtest (development only).
// Plays the whole game with REAL mouse clicks on the canvas (the same
// listener a human uses), solving all 14 puzzles in story order, and fails
// loudly if the win screen never appears, a console error fires, or any
// request leaves the local server.
// Usage: PLAYWRIGHT_FROM=/path/to/node_modules node tools/playtest.mjs
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = fileURLToPath(new URL('../game', import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_FROM + '/');
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };

const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = readFileSync(join(root, normalize(path)));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((ready) => server.listen(8125, '127.0.0.1', ready));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 480 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('request', (r) => {
  if (!r.url().startsWith('http://127.0.0.1:8125')) errors.push('external request: ' + r.url());
});
await page.goto('http://127.0.0.1:8125/?debug');
await page.waitForFunction(() => window.__emberwick, null, { timeout: 10000 });

// Click at view coordinates (1280x480) using the real mouse.
async function clickView(x, y) {
  const box = await page.evaluate(() => {
    const r = document.getElementById('game').getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  });
  await page.mouse.click(box.left + (x / 1280) * box.width, box.top + (y / 480) * box.height);
  await page.waitForTimeout(120);
}

async function state() {
  return page.evaluate(() => {
    const s = window.__emberwick.state;
    return {
      screen: s.screen, room: s.room, score: s.score, won: s.won,
      puzzles: s.puzzlesSolved.slice(), inventory: s.inventory.slice(),
      feats: s.featsUnlocked.slice(), wrong: s.wrongTries, hints: s.hintsUsed,
      dialogue: !!s.dialogue, selected: s.selectedItem, page: s.inventoryPage,
    };
  });
}

async function closeDialogue() {
  for (let i = 0; i < 6; i++) {
    const s = await state();
    if (!s.dialogue) return;
    await clickView(300, 100);
  }
  throw new Error('dialogue did not close');
}

// Select an inventory item by id, paging the strip if needed.
async function selectItem(id) {
  for (let page = 0; page < 5; page++) {
    const s = await state();
    const idx = s.inventory.indexOf(id);
    if (idx < 0) throw new Error('item not in inventory: ' + id);
    const wantPage = Math.floor(idx / 8);
    if (s.page !== wantPage) {
      await clickView(s.page > wantPage ? 497 : 533, 418); // prev / next arrow
      continue;
    }
    const slot = idx % 8;
    await clickView(42 + slot * 58, 418);
    const after = await state();
    if (after.selected !== id) throw new Error('failed to select ' + id);
    return;
  }
  throw new Error('could not page to item ' + id);
}

async function clickHotspot(x, y) {
  await clickView(x, y);
  await closeDialogue();
}

async function expect(cond, label) {
  const s = await state();
  if (!cond(s)) throw new Error('FAIL: ' + label + ' — state: ' + JSON.stringify(s));
  console.log('ok:', label);
}

const H = {
  walkStairs: [65, 328], walkCottage: [1210, 328], walkLantern: [70, 328],
  walkStairs2: [70, 328], walkBeach: [1210, 328], walkCottage2: [70, 328],
  walkWorkshop: [1210, 328], walkBeach2: [70, 328],
  desk: [225, 255], pantry: [765, 200], hearth: [1005, 205], teaTable: [650, 310],
  linenChest: [210, 328], miso: [485, 322], cabinet: [600, 205],
  lectern: [145, 235], crank: [855, 280], reservoir: [225, 301], pilot: [425, 287],
  lens: [640, 147], tideChest: [545, 280], tidepool: [215, 322], rowboat: [330, 255],
  gull: [995, 110], wren: [685, 255], workbench: [245, 295], toolDrawer: [415, 308],
  clock: [580, 170], shelf: [930, 165], bram: [1185, 250], wickHousing: [735, 286],
};

try {
  // Title -> Story mode -> start.
  await clickView(574, 300);
  await clickView(640, 200);
  await expect((s) => s.screen === 'play' && s.room === 'lantern', 'game starts in Lantern Room');

  // Cottage: gather key, matches, biscuit, candle, tea, lens cloth; feed Miso.
  await clickHotspot(...H.walkStairs);
  await clickHotspot(...H.walkCottage);
  await expect((s) => s.room === 'cottage', 'walked to Cottage');
  await clickHotspot(...H.desk);
  await expect((s) => s.puzzles.includes('search-drawer') && s.inventory.includes('brassKey'), 'puzzle 1: search drawer, brass key found');
  await clickHotspot(...H.pantry);
  await expect((s) => s.inventory.includes('matches') && s.inventory.includes('biscuit'), 'pantry: matches + biscuit');
  await clickHotspot(...H.hearth);
  await expect((s) => s.inventory.includes('candle'), 'mantel: candle');
  await clickHotspot(...H.teaTable);
  await clickHotspot(...H.linenChest);
  await expect((s) => s.inventory.includes('lensCloth'), 'linen chest: lens cloth');
  await selectItem('biscuit');
  await clickHotspot(...H.miso);
  await expect((s) => s.puzzles.includes('feed-miso') && s.inventory.includes('chalk'), 'puzzle 5: feed Miso, chalk found');

  // Stairs: unlock cabinet.
  await clickHotspot(...H.walkStairs2);
  await selectItem('brassKey');
  await clickHotspot(...H.cabinet);
  await expect((s) => s.puzzles.includes('unlock-cabinet') && s.inventory.includes('oilCan'), 'puzzle 2: cabinet unlocked, oil can');

  // Lantern: logbook, code, oil crank, fill reservoir, turn crank, pilot, chalk, polish.
  await clickHotspot(...H.walkLantern);
  await clickHotspot(...H.lectern);
  await expect((s) => s.inventory.includes('logbook'), 'lectern: logbook taken');
  await clickHotspot(...H.lectern);
  await expect((s) => s.puzzles.includes('learn-the-code'), 'puzzle 9: tide code learned');
  await selectItem('oilCan');
  await clickHotspot(...H.crank);
  await expect((s) => s.puzzles.includes('oil-the-crank'), 'puzzle 3: crank oiled');
  await selectItem('oilCan');
  await clickHotspot(...H.reservoir);
  await expect((s) => s.puzzles.includes('fill-the-reservoir'), 'puzzle 12: reservoir filled');
  await clickHotspot(...H.crank);
  await expect((s) => s.puzzles.includes('oil-the-crank'), 'crank turned, lens turning');
  await selectItem('matches');
  await clickHotspot(...H.pilot);
  await expect((s) => s.puzzles.includes('light-the-pilot'), 'puzzle 4: pilot lit');
  await selectItem('chalk');
  await clickHotspot(...H.lens);
  await expect((s) => s.puzzles.includes('mark-the-lens'), 'puzzle 6: lens marked');
  await selectItem('lensCloth');
  await clickHotspot(...H.lens);
  await expect((s) => s.puzzles.includes('polish-the-lens'), 'puzzle 11: lens polished');

  // Beach: tide chest, shell, bucket, feather, Wren.
  await clickHotspot(...H.walkStairs);
  await clickHotspot(...H.walkCottage);
  await clickHotspot(...H.walkBeach);
  await expect((s) => s.room === 'beach', 'walked to Beach');
  await clickHotspot(...H.tideChest);
  await expect((s) => s.puzzles.includes('open-tide-chest') && s.inventory.includes('seaGlass'), 'puzzle 10: tide chest opened');
  await clickHotspot(...H.tidepool);
  await clickHotspot(...H.rowboat);
  await clickHotspot(...H.gull);
  await expect((s) => s.inventory.includes('feather'), 'gull: feather');
  await clickHotspot(...H.wren);
  await expect((s) => s.inventory.includes('shell') && s.inventory.includes('bucket'), 'tidepool + rowboat: shell, bucket');

  // Workshop: gear, wrench, clock, tea for Bram, wick.
  await clickHotspot(...H.walkWorkshop);
  await expect((s) => s.room === 'workshop', 'walked to Workshop');
  await clickHotspot(...H.workbench);
  await clickHotspot(...H.toolDrawer);
  await expect((s) => s.inventory.includes('gear') && s.inventory.includes('wrench'), 'workbench + drawer: gear, wrench');
  await selectItem('gear');
  await clickHotspot(...H.clock);
  await expect((s) => s.puzzles.includes('fit-the-gear'), 'puzzle 7: gear fitted');
  await selectItem('wrench');
  await clickHotspot(...H.clock);
  await expect((s) => s.puzzles.includes('wind-the-clock') && s.inventory.includes('compass'), 'puzzle 8: clock wound, compass');
  await selectItem('tea');
  await clickHotspot(...H.bram);
  await clickHotspot(...H.shelf);
  await expect((s) => s.inventory.includes('lanternWick'), 'shelf: lantern wick (after warming Bram)');

  // Back to the lantern: fit the wick, strike the match, win.
  await clickHotspot(...H.walkBeach2);
  await clickHotspot(...H.walkCottage2);
  await clickHotspot(...H.walkStairs2);
  await clickHotspot(...H.walkLantern);
  await expect((s) => s.room === 'lantern', 'back in Lantern Room');
  await selectItem('lanternWick');
  await clickHotspot(...H.wickHousing);
  await expect((s) => s.puzzles.includes('fit-the-wick'), 'puzzle 13: wick fitted');
  await selectItem('matches');
  await clickHotspot(...H.lens);
  const final = await state();
  console.log('FINAL:', JSON.stringify(final));
  await expect((s) => s.screen === 'results' && s.won && s.puzzles.length === 14, 'WIN: all 14 puzzles, results screen');
  await expect((s) => s.score >= 1400, 'score at least 1400 (14x100 + feats)');
  await expect((s) => s.feats.length >= 5, 'at least 5 feats unlocked');

  // Results keyboard: Enter starts a new story run.
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await expect((s) => s.screen === 'play' && s.puzzles.length === 0, 'Enter on results restarts a fresh run');

  console.log(errors.length === 0 ? 'PLAYTEST PASS: 0 console errors, 0 external requests' : 'ERRORS:\n' + errors.join('\n'));
  if (errors.length > 0) process.exitCode = 1;
} catch (err) {
  console.error('PLAYTEST FAIL:', err.message);
  const s = await state().catch(() => null);
  console.error('state at failure:', JSON.stringify(s));
  console.error(errors.join('\n'));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
