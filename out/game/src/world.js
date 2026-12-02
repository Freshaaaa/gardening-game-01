// SPROUT VALE — world: the garden state, the days, the seasons, the rules.
// One object holds everything; main.js ticks it, render.js draws it.

import { GRID, CROPS, CROP_ORDER, SEASONS, SEASON_NAMES, DAYS_PER_SEASON, TOTAL_DAYS, DAY_LENGTH, SEASON_BONUS, SOIL, WEED_CHANCE, GARDENER, SCORE } from './config.js';
import { rand, randRange, setSeed } from './random.js';
import { axis } from './input.js';
import { sfxPlant, sfxWater, sfxHarvest, sfxCoin, sfxDay, sfxError, sfxWeed, sfxFestival } from './audio.js';

export function plotAt(col, row) {
  return {
    col, row,
    x: GRID.x0 + col * (GRID.cell + GRID.gap),
    y: GRID.y0 + row * (GRID.cell + GRID.gap),
    crop: null, // crop key or null
    growth: 0, // 0..1 progress toward maturity
    moisture: 0, // 0..100
    weed: false,
    sparkle: 0, // harvest-ready glow timer
  };
}

export function newWorld(seedValue) {
  setSeed(seedValue ?? ((Math.random() * 1e9) | 0));
  const plots = [];
  for (let r = 0; r < GRID.rows; r++) {
    for (let c = 0; c < GRID.cols; c++) plots.push(plotAt(c, r));
  }
  return {
    state: 'title', // title | playing | festival
    time: 0,
    day: 1,
    dayTimer: DAY_LENGTH,
    season: 0, // index into SEASONS
    coins: GARDENER.startCoins,
    earned: 0, // total coins earned from harvests
    harvested: {}, // crop key -> count
    harvestedTotal: 0,
    plantedTotal: 0,
    wateredTotal: 0,
    weedsCleared: 0,
    seeds: { sunflower: 3, carrot: 3, tomato: 2, pumpkin: 1 }, // starting seeds
    selected: 'carrot',
    plots,
    gardener: { x: GRID.x0 + GRID.cell / 2, y: GRID.y0 + GRID.rows * (GRID.cell + GRID.gap) + 40, vx: 0, vy: 0, dir: 1, walk: 0, watering: 0 },
    banner: '',
    bannerTimer: 0,
    particles: [],
    floating: [], // {x, y, text, color, life}
    best: 0,
  };
}

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function seasonIndexOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function plotUnder(world) {
  const g = world.gardener;
  for (const p of world.plots) {
    if (g.x >= p.x - 6 && g.x <= p.x + GRID.cell + 6 && g.y >= p.y - 6 && g.y <= p.y + GRID.cell + 6) return p;
  }
  return null;
}

function burst(world, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = randRange(0, Math.PI * 2);
    const s = randRange(speed * 0.3, speed);
    world.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: randRange(0.4, 0.8), maxLife: 0.8, color, size: randRange(2, 4) });
  }
}

function floatText(world, x, y, text, color) {
  world.floating.push({ x, y, text, color, life: 1.2 });
}

export function plantSeed(world, plot) {
  const key = world.selected;
  if (world.seeds[key] <= 0) { sfxError(); return false; }
  if (plot.crop || plot.weed) return false;
  world.seeds[key]--;
  plot.crop = key;
  plot.growth = 0;
  plot.moisture = 20;
  world.plantedTotal++;
  burst(world, plot.x + GRID.cell / 2, plot.y + GRID.cell / 2, '#7ddc8a', 8, 80);
  sfxPlant();
  return true;
}

export function waterPlot(world, plot) {
  if (!plot.crop) return false;
  if (plot.moisture >= 95) return false;
  plot.moisture = SOIL.watered;
  world.wateredTotal++;
  world.gardener.watering = 0.5;
  burst(world, plot.x + GRID.cell / 2, plot.y + GRID.cell / 2, '#4dc3ff', 12, 90);
  sfxWater();
  return true;
}

export function harvestPlot(world, plot) {
  if (!plot.crop) return false;
  const crop = CROPS[plot.crop];
  if (plot.growth < 1) return false;
  const inSeason = seasonOf(world.day) === crop.season;
  const value = Math.round(crop.sell * (inSeason ? SEASON_BONUS : 1));
  world.coins += value;
  world.earned += value;
  world.harvested[plot.crop] = (world.harvested[plot.crop] || 0) + 1;
  world.harvestedTotal++;
  const cx = plot.x + GRID.cell / 2;
  const cy = plot.y + GRID.cell / 2;
  burst(world, cx, cy, crop.color, 14, 120);
  floatText(world, cx, cy - 20, `+${value}c${inSeason ? ' ★SEASON' : ''}`, inSeason ? '#ffd23d' : '#f2f7e9');
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 30;
  sfxHarvest();
  sfxCoin();
  return true;
}

export function clearWeed(world, plot) {
  if (!plot.weed) return false;
  plot.weed = false;
  world.weedsCleared++;
  world.coins += SCORE.weedClear;
  burst(world, plot.x + GRID.cell / 2, plot.y + GRID.cell / 2, '#a8bf9a', 8, 70);
  sfxWeed();
  return true;
}

export function buySeed(world, key) {
  const crop = CROPS[key];
  if (world.coins < crop.cost) { sfxError(); return false; }
  world.coins -= crop.cost;
  world.seeds[key]++;
  sfxCoin();
  return true;
}

function endDay(world) {
  // Crops grow if their soil was wet; soil dries; weeds sprout on empties.
  for (const p of world.plots) {
    if (p.crop) {
      if (p.moisture > 0) {
        const crop = CROPS[p.crop];
        p.growth = Math.min(1, p.growth + 1 / crop.days);
        if (p.growth >= 1) p.sparkle = 1;
      }
      p.moisture = Math.max(0, p.moisture - SOIL.dryPerDay);
    } else if (!p.weed && rand() < WEED_CHANCE) {
      p.weed = true;
    }
  }
  if (world.day >= TOTAL_DAYS) {
    world.state = 'festival';
    world.best = Math.max(world.best, world.earned);
    sfxFestival();
    return;
  }
  world.day++;
  world.dayTimer = DAY_LENGTH;
  const newSeason = seasonIndexOf(world.day);
  if (newSeason !== world.season) {
    world.season = newSeason;
    world.banner = `${SEASON_NAMES[SEASONS[newSeason]]} ARRIVES`;
  } else {
    world.banner = `DAY ${world.day}`;
  }
  world.bannerTimer = 2.0;
  sfxDay();
}

export function updateWorld(world, dt) {
  world.time += dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;

  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floating.length - 1; i >= 0; i--) {
    const f = world.floating[i];
    f.y -= 28 * dt;
    f.life -= dt;
    if (f.life <= 0) world.floating.splice(i, 1);
  }
  for (const p of world.plots) {
    if (p.sparkle > 0) p.sparkle = Math.max(0, p.sparkle - dt * 0.5);
  }

  if (world.state !== 'playing') return;

  const g = world.gardener;
  if (g.watering > 0) g.watering -= dt;

  // --- movement (clamped to the garden + paths) ---
  const a = axis();
  const minX = GRID.x0 - 30;
  const maxX = GRID.x0 + GRID.cols * (GRID.cell + GRID.gap) + 10;
  const minY = GRID.y0 - 40;
  const maxY = GRID.y0 + GRID.rows * (GRID.cell + GRID.gap) + 70;
  g.x += a.x * GARDENER.speed * dt;
  g.y += a.y * GARDENER.speed * dt;
  g.x = Math.max(minX, Math.min(maxX, g.x));
  g.y = Math.max(minY, Math.min(maxY, g.y));
  if (a.x !== 0) g.dir = a.x > 0 ? 1 : -1;
  if (a.x !== 0 || a.y !== 0) g.walk += dt * 10;

  // --- day timer ---
  world.dayTimer -= dt;
  if (world.dayTimer <= 0) endDay(world);
}

export function currentPlotAction(world) {
  const p = plotUnder(world);
  if (!p) return '—';
  if (p.weed) return 'Clear weed (E)';
  if (p.crop) {
    if (p.growth >= 1) return 'Harvest! (E)';
    if (p.moisture < 60) return 'Water (Space)';
    return 'Growing…';
  }
  if (world.seeds[world.selected] > 0) return `Plant ${CROPS[world.selected].name} (E)`;
  return 'No seeds — buy more (1-4)';
}
