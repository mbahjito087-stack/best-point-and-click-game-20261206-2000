// Playtest + screenshots for Pip & the Midnight Clock, over real headless
// Chromium. Drives the game with genuine mouse clicks and keyboard input,
// checks every puzzle step and screen transition, and takes the 4 staged
// screenshots from shots.json.
// Usage: node playtest.mjs [port]   (serve.ts must already run on that port)
import { chromium } from '/home/hatch/workspace/makefun/entries/gta6-01/work/node_modules/playwright-core/index.mjs';
import { readFileSync, statSync, writeFileSync } from 'node:fs';

const PORT = Number(process.argv[2] || 8137);
const BASE = `http://localhost:${PORT}`;
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail: detail ?? '' });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const externalRequests = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
page.on('requestfailed', (req) => errors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText}`));
page.on('request', (req) => {
  if (!req.url().startsWith(BASE)) externalRequests.push(req.url());
});
const game = () => page.evaluate(() => window.__game);

const click = async (x, y) => {
  await page.mouse.click(x, y);
  await sleep(250);
};

// ---- 1. Title screen loads, no errors ----
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await sleep(700);
let g = await game();
check('title screen shows', g && g.screen === 'title', JSON.stringify(g?.screen));
check('no external requests', externalRequests.length === 0, externalRequests.join(', '));

// ---- 2. Begin the game ----
await click(640, 440);
g = await game();
check('Begin starts play', g && g.screen === 'play', JSON.stringify(g?.screen));

// ---- 3. Clock is locked before the key ----
await click(1105, 198);
g = await game();
check('locked clock refuses without key', g && !g.clockOpen && /key/i.test(g.line), g?.line);
check('locked clock scores nothing', g && g.score === 0, `score=${g?.score}`);

// ---- 4. Drawer gives the brass key ----
await click(260, 515);
g = await game();
check('drawer gives brass key', g && g.hasKey && g.inventory.includes('brass-key'), JSON.stringify(g?.inventory));
check('key step scores 100', g && g.score === 100, `score=${g?.score}`);

// ---- 5. Flavor hotspots: portrait + cat ----
await click(595, 160);
g = await game();
check('portrait talks', g && g.speaker === 'Grandfather', `${g?.speaker}: ${g?.line}`);
await click(670, 535);
g = await game();
check('cat meows a hint', g && g.speaker === 'Momo', `${g?.speaker}: ${g?.line}`);
check('flavor steps add score', g && g.score === 130, `score=${g?.score}`);

// ---- 6. Unlock the clock ----
await click(1105, 198);
g = await game();
check('key unlocks the clock', g && g.clockOpen, `clockOpen=${g?.clockOpen}`);
check('unlock scores 100', g && g.score === 230, `score=${g?.score}`);

// ---- 7. Gears refuse without oil ----
await click(1105, 275);
g = await game();
check('dry gears refuse', g && !g.gearsOiled && /oil/i.test(g.line), g?.line);

// ---- 8. Shelf gives oil can + music box ----
await click(855, 170);
g = await game();
check('shelf gives oil can and music box', g && g.hasOil && g.inventory.includes('oil-can') && g.inventory.includes('music-box'), JSON.stringify(g?.inventory));

// ---- 9. Inventory select/deselect ----
await click(234, 688); // slot 2: oil can
g = await game();
check('inventory selects oil can', g && g.selected === 'oil-can', `selected=${g?.selected}`);
await click(234, 688);
g = await game();
check('inventory deselects on second click', g && g.selected === null, `selected=${g?.selected}`);

// ---- 10. Oil the gears ----
await click(1105, 275);
g = await game();
check('oil frees the gears', g && g.gearsOiled, `gearsOiled=${g?.gearsOiled}`);

// ---- 11. Wind the pendulum: win ----
await click(1105, 445);
await sleep(400);
g = await game();
check('winding the pendulum wins', g && g.screen === 'win', JSON.stringify(g?.screen));
check('win score is 500+ (5 steps + flavor)', g && g.score >= 500, `score=${g?.score}`);

// ---- 12. Restart with Space, then pause/resume ----
await page.keyboard.press('Space');
await sleep(300);
g = await game();
check('Space restarts after win', g && g.screen === 'play' && g.score === 0, `${g?.screen} score=${g?.score}`);
await page.keyboard.press('p');
await sleep(200);
g = await game();
check('P pauses', g && g.screen === 'paused', g?.screen);
await page.keyboard.press('p');
await sleep(200);
g = await game();
check('P resumes', g && g.screen === 'play', g?.screen);

// ---- 13. Lose path: 3 seconds to midnight ----
await page.goto(`${BASE}/?autostart=1&timeleft=3`, { waitUntil: 'networkidle' });
await sleep(4200);
g = await game();
check('midnight without winding loses', g && g.screen === 'lose', JSON.stringify(g?.screen));

// ---- 14. Staged screenshots from shots.json ----
const shots = JSON.parse(readFileSync('shots.json', 'utf8'));
for (const shot of shots) {
  await page.goto(`${BASE}/${shot.query}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  await sleep(300);
  const path = `screenshots/${shot.name}`;
  await page.screenshot({ path, type: 'jpeg', quality: 82 });
  const bytes = statSync(path).size;
  check(`screenshot ${shot.name} under 256 KiB`, bytes <= 262144, `${bytes} bytes`);
  const dims = await page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
  check(`screenshot ${shot.name} is 1280x720`, dims.w === 1280 && dims.h === 720, `${dims.w}x${dims.h}`);
}

// ---- 15. Clean console ----
check('zero console/page errors', errors.length === 0, errors.join(' | '));

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed${failed.length ? ` — FAILED: ${failed.map((r) => r.name).join(', ')}` : ''}`);
await browser.close();
process.exit(failed.length ? 1 : 0);
