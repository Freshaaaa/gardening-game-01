// SPROUT VALE — shots: deterministic setups for the maker's screenshots.
// Open the game with ?shot=title | garden | harvest | festival and it stages
// that moment immediately, so the screenshots are real renders of the game's
// own code, taken in a browser. The query param never affects normal play.

import { VIEW, GRID, CROPS } from './config.js';
import { setSeed } from './random.js';

export function applyShot(world, name) {
  if (!name) return false;
  if (name === 'title') {
    world.state = 'title';
    // A full garden growing behind the title.
    setSeed(2026);
    const demo = [
      [0, 0, 'carrot', 0.55], [1, 0, 'tomato', 0.8], [2, 0, 'sunflower', 1], [3, 0, 'pumpkin', 0.35], [4, 0, 'tomato', 0.5], [5, 0, 'carrot', 0.9],
      [0, 1, 'sunflower', 0.3], [1, 1, 'carrot', 1], [2, 1, 'pumpkin', 0.6], [3, 1, 'tomato', 0.45], [4, 1, 'sunflower', 0.75], [5, 1, 'pumpkin', 0.2],
      [0, 2, 'tomato', 0.2], [1, 2, 'pumpkin', 1], [2, 2, 'carrot', 0.7], [3, 2, 'sunflower', 0.9], [4, 2, 'carrot', 0.4], [5, 2, 'tomato', 0.65],
      [0, 3, 'pumpkin', 0.5], [1, 3, 'sunflower', 0.85], [2, 3, 'tomato', 0.3], [3, 3, 'carrot', 1], [4, 3, 'pumpkin', 0.7], [5, 3, 'sunflower', 0.45],
    ];
    for (const [c, r, crop, growth] of demo) {
      const p = world.plots[r * GRID.cols + c];
      p.crop = crop;
      p.growth = growth;
      p.moisture = growth > 0.5 ? 70 : 25;
      if (growth >= 1) p.sparkle = 1;
    }
    world.plots[5].weed = true;
    world.plots[13].weed = true;
    // Gardener standing in view at the bottom, watering can in hand.
    world.gardener.x = 480;
    world.gardener.y = 580;
    world.gardener.dir = 1;
    return true;
  }
  if (name === 'garden') {
    // Mid-game, day 4 of summer: beds at every growth stage, the gardener
    // watering a tomato, inventory stocked, calendar showing summer.
    setSeed(1337);
    world.state = 'playing';
    world.day = 4;
    world.season = 1;
    world.dayTimer = 52;
    world.coins = 86;
    world.earned = 64;
    world.harvestedTotal = 9;
    world.harvested = { sunflower: 4, carrot: 3, tomato: 2 };
    world.plantedTotal = 18;
    world.wateredTotal = 22;
    world.seeds = { sunflower: 5, carrot: 4, tomato: 3, pumpkin: 2 };
    world.selected = 'tomato';
    const demo = [
      [0, 0, 'carrot', 0.15, 80], [1, 0, 'tomato', 0.55, 70], [2, 0, 'sunflower', 1, 40], [3, 0, 'pumpkin', 0.3, 90], [4, 0, 'tomato', 0.85, 60], [5, 0, 'carrot', 1, 30],
      [0, 1, 'sunflower', 0.45, 75], [1, 1, 'pumpkin', 0.6, 85], [2, 1, 'carrot', 0.9, 50], [3, 1, 'tomato', 0.25, 95], [4, 1, 'sunflower', 1, 35], [5, 1, 'pumpkin', 0.1, 65],
      [0, 2, 'tomato', 1, 45], [1, 2, 'carrot', 0.4, 70], [2, 2, 'sunflower', 0.7, 80], [3, 2, 'pumpkin', 0.95, 55], [4, 2, 'tomato', 0.35, 90], [5, 2, 'carrot', 0.65, 40],
      [0, 3, 'pumpkin', 0.5, 60], [1, 3, 'sunflower', 1, 30], [2, 3, 'tomato', 0.75, 70], [3, 3, 'carrot', 0.2, 85], [4, 3, 'sunflower', 0.55, 50], [5, 3, 'tomato', 1, 40],
    ];
    for (const [c, r, crop, growth, moisture] of demo) {
      const p = world.plots[r * GRID.cols + c];
      p.crop = crop;
      p.growth = growth;
      p.moisture = moisture;
      if (growth >= 1) p.sparkle = 1;
    }
    world.plots[3 * GRID.cols + 5].weed = true;
    // Gardener mid-water on the tomato at (1,0).
    const tp = world.plots[1];
    world.gardener.x = tp.x + GRID.cell / 2;
    world.gardener.y = tp.y + GRID.cell + 34;
    world.gardener.dir = 1;
    world.gardener.watering = 0.5;
    return true;
  }
  if (name === 'harvest') {
    // Late autumn, day 10: a big harvest moment — many crops ready, the
    // gardener hauling a pumpkin, coins piling up.
    setSeed(9021);
    world.state = 'playing';
    world.day = 10;
    world.season = 2;
    world.dayTimer = 38;
    world.coins = 286;
    world.earned = 258;
    world.harvestedTotal = 36;
    world.harvested = { sunflower: 12, carrot: 10, tomato: 8, pumpkin: 6 };
    world.plantedTotal = 52;
    world.wateredTotal = 74;
    world.seeds = { sunflower: 6, carrot: 5, tomato: 4, pumpkin: 3 };
    world.selected = 'pumpkin';
    const demo = [
      [0, 0, 'pumpkin', 1, 40], [1, 0, 'tomato', 1, 35], [2, 0, 'carrot', 1, 30], [3, 0, 'sunflower', 0.8, 70], [4, 0, 'pumpkin', 0.6, 85], [5, 0, 'tomato', 1, 40],
      [0, 1, 'carrot', 1, 30], [1, 1, 'sunflower', 0.5, 80], [2, 1, 'pumpkin', 1, 35], [3, 1, 'tomato', 0.9, 60], [4, 1, 'carrot', 0.35, 90], [5, 1, 'sunflower', 1, 30],
      [0, 2, 'tomato', 0.7, 65], [1, 2, 'pumpkin', 1, 40], [2, 2, 'carrot', 1, 25], [3, 2, 'sunflower', 0.9, 55], [4, 2, 'tomato', 1, 35], [5, 2, 'pumpkin', 0.45, 75],
      [0, 3, 'sunflower', 1, 30], [1, 3, 'carrot', 0.6, 70], [2, 3, 'pumpkin', 1, 40], [3, 3, 'tomato', 0.55, 80], [4, 3, 'carrot', 1, 30], [5, 3, 'sunflower', 0.75, 60],
    ];
    for (const [c, r, crop, growth, moisture] of demo) {
      const p = world.plots[r * GRID.cols + c];
      p.crop = crop;
      p.growth = growth;
      p.moisture = moisture;
      if (growth >= 1) p.sparkle = 1;
    }
    const tp = world.plots[2 * GRID.cols + 2];
    world.gardener.x = tp.x + GRID.cell / 2;
    world.gardener.y = tp.y + GRID.cell + 34;
    world.gardener.dir = -1;
    world.floating.push({ x: tp.x + GRID.cell / 2, y: tp.y - 10, text: '+60c ★SEASON', color: '#ffd23d', life: 1.2 });
    return true;
  }
  if (name === 'festival') {
    // The Harvest Festival: end of 12 days, final score on screen, the
    // winter garden still showing its last crops behind the overlay.
    setSeed(777);
    world.state = 'festival';
    world.day = 12;
    world.season = 3;
    world.coins = 486;
    world.earned = 462;
    world.harvestedTotal = 58;
    world.harvested = { sunflower: 18, carrot: 16, tomato: 14, pumpkin: 10 };
    world.plantedTotal = 74;
    world.wateredTotal = 118;
    world.weedsCleared = 11;
    const demo = [
      [0, 0, 'pumpkin', 1], [1, 0, 'tomato', 0.8], [2, 0, 'carrot', 1], [3, 0, 'sunflower', 0.6], [4, 0, 'pumpkin', 0.4], [5, 0, 'tomato', 1],
      [0, 1, 'carrot', 0.7], [1, 1, 'sunflower', 1], [2, 1, 'pumpkin', 0.9], [3, 1, 'tomato', 0.5], [4, 1, 'carrot', 1], [5, 1, 'sunflower', 0.3],
      [0, 2, 'tomato', 1], [1, 2, 'pumpkin', 0.6], [2, 2, 'carrot', 0.8], [3, 2, 'sunflower', 1], [4, 2, 'tomato', 0.4], [5, 2, 'pumpkin', 1],
      [0, 3, 'sunflower', 0.5], [1, 3, 'carrot', 1], [2, 3, 'pumpkin', 0.7], [3, 3, 'tomato', 1], [4, 3, 'carrot', 0.6], [5, 3, 'sunflower', 0.9],
    ];
    for (const [c, r, crop, growth] of demo) {
      const p = world.plots[r * GRID.cols + c];
      p.crop = crop;
      p.growth = growth;
      p.moisture = 40;
      if (growth >= 1) p.sparkle = 1;
    }
    return true;
  }
  return false;
}
