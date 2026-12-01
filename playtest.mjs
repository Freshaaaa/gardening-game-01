// SPROUT VALE — playtest: loads the game, takes the 4 staged screenshots
// (?shot=title|garden|harvest|festival), then plays live for 3s to prove
// the game runs with zero JS errors. Screenshots go to screenshots/.
// The 5th (live) shot is extra and must be deleted before submit.
import { spawn } from 'node:child_process';
import { writeFileSync, appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/metamask/automation/node_modules/puppeteer-core');

const LOG = 'playtest.log';
const log = (m) => { const line = `[${new Date().toISOString()}] ${m}`; console.log(line); appendFileSync(LOG, line + '\n'); };
writeFileSync(LOG, '');

const results = { checks: [], errors: [] };
const pass = (name, ok, detail = '') => { results.checks.push({ name, ok, detail }); log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

async function main() {
  const server = spawn('/home/hatch/workspace/tools/node-v22.23.4-linux-x64/bin/node', ['serve.ts'], { cwd: process.cwd(), stdio: 'pipe' });
  server.stdout.on('data', (d) => log('[server] ' + d.toString().trim()));
  server.stderr.on('data', (d) => log('[server:err] ' + d.toString().trim()));
  await new Promise((r) => setTimeout(r, 1200));

  const browser = await puppeteer.launch({
    executablePath: '/home/hatch/workspace/chrome/opt/google/chrome/chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--window-size=1280,760', '--autoplay-policy=no-user-gesture-required'],
    defaultViewport: { width: 1280, height: 720 },
  });

  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => { results.errors.push('pageerror: ' + e.message); log('PAGE ERROR: ' + e.message); });
    page.on('console', (m) => { if (m.type() === 'error') { results.errors.push('console: ' + m.text()); log('CONSOLE ERROR: ' + m.text()); } });

    // Title screen loads, canvas is the game's own size.
    await page.goto('http://localhost:8080/?shot=title', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 1500));
    const size = await page.evaluate(() => {
      const c = document.getElementById('game');
      return c ? { w: c.width, h: c.height } : null;
    });
    pass('title screen loads, canvas 960x640', size && size.w === 960 && size.h === 640, JSON.stringify(size));

    // The 4 staged shots.
    const shots = [['title', '1-title.png'], ['garden', '2-garden.png'], ['harvest', '3-harvest.png'], ['festival', '4-festival.png']];
    for (const [shot, file] of shots) {
      await page.goto(`http://localhost:8080/?shot=${shot}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 900));
      await page.screenshot({ path: `screenshots/${file}` });
      log(`shot ${file} saved`);
    }

    // Live play: start the game, walk + water for 3s, no crash.
    await page.goto('http://localhost:8080/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 800));
    await page.keyboard.press('Enter');
    await new Promise((r) => setTimeout(r, 400));
    await page.keyboard.down('KeyD');
    await new Promise((r) => setTimeout(r, 900));
    await page.keyboard.up('KeyD');
    await page.keyboard.down('Space');
    await new Promise((r) => setTimeout(r, 300));
    await page.keyboard.up('Space');
    await new Promise((r) => setTimeout(r, 1800));
    const alive = await page.evaluate(() => {
      const w = window.__sv;
      return w ? w.state : 'no-state';
    });
    pass('live play: no crash after 3s of walking + watering', alive === 'playing', `state=${alive}`);
    await page.screenshot({ path: 'screenshots/5-live.png' });
    log('shot 5-live.png saved (extra, for my own check)');

    pass('zero JS errors across all loads', results.errors.length === 0, results.errors.join(' | '));
  } catch (e) {
    log('PLAYTEST EXCEPTION: ' + e.stack);
    pass('playtest ran without exception', false, e.message);
  } finally {
    await browser.close();
    server.kill();
  }
  const passed = results.checks.filter((c) => c.ok).length;
  log(`\n=== ${passed}/${results.checks.length} checks passed ===`);
  process.exit(0);
}
main();
