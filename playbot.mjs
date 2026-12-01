// SPROUT VALE — playbot: actually PLAYS the game like a human would.
// Walks to the nearest plot that needs attention (weed > ready crop >
// thirsty crop > empty plot to plant), waters, plants, harvests, and ends
// days. Runs ~3 in-game days, logs coins/harvest, saves real gameplay
// screenshots to screenshots-live/.
import { spawn } from 'node:child_process';
import { writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/metamask/automation/node_modules/puppeteer-core');

const LOG = 'playbot.log';
const OUT = 'screenshots-live';
mkdirSync(OUT, { recursive: true });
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

    await page.goto('http://localhost:8080/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 800));
    await page.keyboard.press('Enter');
    await new Promise((r) => setTimeout(r, 500));

    const state = () => page.evaluate(() => {
      const w = window.__sv;
      if (!w) return null;
      return {
        state: w.state, day: w.day, coins: w.coins, earned: w.earned,
        harvested: w.harvestedTotal, planted: w.plantedTotal, watered: w.wateredTotal,
        dayTimer: w.dayTimer, selected: w.selected, seeds: w.seeds,
        gardener: { x: w.gardener.x, y: w.gardener.y },
        plots: w.plots.map((p) => ({ x: p.x + 55, y: p.y + 55, crop: p.crop, growth: p.growth, moisture: p.moisture, weed: p.weed })),
      };
    });

    const keys = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' };
    const held = new Set();
    const setKey = async (name, on) => {
      const code = keys[name];
      if (on && !held.has(name)) { await page.keyboard.down(code); held.add(name); }
      if (!on && held.has(name)) { await page.keyboard.up(code); held.delete(name); }
    };

    const t0 = Date.now();
    const DUR = 200000; // ~3 days (75s/day) + buffer
    let lastShot = 0;
    let lastAct = 0;
    let targetPlot = null;
    let peakCoins = 0;
    while (Date.now() - t0 < DUR) {
      const s = await state();
      if (!s) { await new Promise((r) => setTimeout(r, 200)); continue; }
      peakCoins = Math.max(peakCoins, s.coins + s.earned);
      if (s.state === 'festival') { log(`FESTIVAL reached — coins ${s.coins}, earned ${s.earned}, harvested ${s.harvested}`); break; }
      if (s.state !== 'playing') { await new Promise((r) => setTimeout(r, 200)); continue; }

      // Pick a target plot: ready crop > weed > thirsty crop > empty plot.
      const gx = s.gardener.x, gy = s.gardener.y;
      const pickTarget = () => {
        const score = (p) => {
          if (p.weed) return 1;
          if (p.crop && p.growth >= 1) return 0;
          if (p.crop && p.moisture < 60) return 2;
          if (!p.crop) return 3;
          return 4;
        };
        let best = null, bestScore = 99, bestD = Infinity;
        for (const p of s.plots) {
          const sc = score(p);
          const d = (p.x - gx) ** 2 + (p.y - gy) ** 2;
          if (sc < bestScore || (sc === bestScore && d < bestD)) { best = p; bestScore = sc; bestD = d; }
        }
        return best;
      };
      if (!targetPlot || Date.now() - lastAct > 4000) {
        targetPlot = pickTarget();
        lastAct = Date.now();
      }
      const tx = targetPlot.x, ty = targetPlot.y;
      const dx = tx - gx, dy = ty - gy;
      const dist = Math.hypot(dx, dy);
      await setKey('right', dx > 14);
      await setKey('left', dx < -14);
      await setKey('down', dy > 14);
      await setKey('up', dy < -14);

      // Act when standing on the target plot.
      if (dist < 30) {
        for (const name of [...held]) await setKey(name, false);
        if (targetPlot.weed || (targetPlot.crop && targetPlot.growth >= 1) || !targetPlot.crop) {
          await page.keyboard.press('KeyE');
        } else if (targetPlot.crop && targetPlot.moisture < 60) {
          await page.keyboard.down('Space');
          await new Promise((r) => setTimeout(r, 250));
          await page.keyboard.up('Space');
        }
        targetPlot = null;
        lastAct = Date.now();
      }

      // Buy seeds when rich and out of the selected seed (press Shift+2 for carrot).
      if (s.coins >= 10 && s.seeds.carrot === 0) {
        await page.keyboard.down('ShiftLeft');
        await page.keyboard.press('Digit2');
        await page.keyboard.up('ShiftLeft');
      }

      // Screenshot every ~25s.
      if (Date.now() - lastShot > 25000) {
        lastShot = Date.now();
        const n = Math.round((Date.now() - t0) / 1000);
        await page.screenshot({ path: `${OUT}/live-${String(n).padStart(3, '0')}s.png` });
        log(`shot live-${n}s.png — day ${s.day}, coins ${s.coins}, earned ${s.earned}, harvested ${s.harvested}, planted ${s.planted}`);
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    for (const name of [...held]) await setKey(name, false);
    const final = await state();
    if (final) {
      log(`FINAL — state ${final.state}, day ${final.day}, coins ${final.coins}, earned ${final.earned}, harvested ${final.harvested}, planted ${final.planted}, watered ${final.watered}`);
      await page.screenshot({ path: `${OUT}/live-final.png` });
      pass('game runs and stays playable', final.state === 'playing' || final.state === 'festival', `state ${final.state}, day ${final.day}`);
      pass('coins earned from harvests', final.earned > 0, `earned ${final.earned}c`);
      pass('crops harvested', final.harvested > 0, `harvested ${final.harvested}`);
      pass('crops planted and watered', final.planted > 3 && final.watered > 0, `planted ${final.planted}, watered ${final.watered}`);
      pass('reached day 2+ (days advance)', final.day >= 2, `day ${final.day}`);
    } else {
      pass('game runs and stays playable', false, 'no state readable');
    }
    pass('zero JS errors during live play', results.errors.length === 0, results.errors.join(' | '));
  } catch (e) {
    log('PLAYBOT EXCEPTION: ' + e.stack);
    pass('playbot ran without exception', false, e.message);
  } finally {
    await browser.close();
    server.kill();
  }
  const passed = results.checks.filter((c) => c.ok).length;
  log(`\n=== ${passed}/${results.checks.length} checks passed ===`);
  process.exit(0);
}
main();
