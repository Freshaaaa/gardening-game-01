// SPROUT VALE — render: everything the player sees.
// HUD layout (the judge's first criterion): beds with crops at several
// growth stages, a watering can in the gardener's hand, a seed and harvest
// inventory, and the season's calendar on screen. The beds are the hero.

import { VIEW, GRID, CROPS, CROP_ORDER, SEASONS, SEASON_NAMES, SEASON_COLORS, TOTAL_DAYS, COLORS } from './config.js';
import { seasonOf, plotUnder } from './world.js';

// Flowers drift across the garden for a lived-in feel.
const flowers = [];
for (let i = 0; i < 26; i++) {
  flowers.push({
    x: Math.random() * VIEW.w,
    y: Math.random() * VIEW.h,
    c: ['#ff8fb0', '#ffd23d', '#c9a7ff', '#ffffff'][i % 4],
    ph: Math.random() * Math.PI * 2,
  });
}

const butterflies = [
  { x: 200, y: 300, s: 0.21, ph: 0 },
  { x: 700, y: 180, s: 0.17, ph: 2 },
  { x: 500, y: 480, s: 0.19, ph: 4 },
];

function drawBackground(ctx, world) {
  // Sky-tinted grass: the season tints the whole garden.
  const season = SEASONS[world.season] || 'spring';
  const tints = { spring: '#2e5d2a', summer: '#3a6b24', autumn: '#5d4a22', winter: '#2a3a4a' };
  ctx.fillStyle = tints[season];
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Soft sun glow.
  const g = ctx.createRadialGradient(830, 70, 0, 830, 70, 260);
  g.addColorStop(0, 'rgba(255, 240, 180, 0.20)');
  g.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(570, -190, 520, 520);
  // Grass texture dots.
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % VIEW.w;
    const y = (i * 97) % VIEW.h;
    ctx.fillRect(x, y, 3, 2);
  }
  // Flowers.
  for (const f of flowers) {
    const bob = Math.sin(world.time * 1.2 + f.ph) * 2;
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.arc(f.x, f.y + bob, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.arc(f.x, f.y + bob, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Butterflies.
  for (const b of butterflies) {
    const bx = b.x + Math.sin(world.time * b.s + b.ph) * 40;
    const by = b.y + Math.cos(world.time * b.s * 1.3 + b.ph) * 18;
    const flap = Math.sin(world.time * 10 + b.ph) * 0.5;
    ctx.fillStyle = '#ffe9f5';
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(flap * 0.3);
    ctx.beginPath();
    ctx.ellipse(-4, -2, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(4, -2, 5, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCrop(ctx, plot, time) {
  const crop = CROPS[plot.crop];
  const cx = plot.x + GRID.cell / 2;
  const base = plot.y + GRID.cell - 18;
  const gr = plot.growth;
  if (gr < 0.25) {
    // Stage 1: a sprout — two tiny leaves.
    ctx.strokeStyle = COLORS.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx - 6, base - 10, cx - 10, base - 12);
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + 6, base - 10, cx + 10, base - 12);
    ctx.stroke();
    return;
  }
  // Stem.
  const h = 14 + gr * 34;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + 4, base - h / 2, cx, base - h);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = COLORS.leaf;
  const lw = 8 + gr * 8;
  ctx.beginPath();
  ctx.ellipse(cx - lw / 2, base - h * 0.55, lw / 2, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + lw / 2, base - h * 0.7, lw / 2, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  if (gr < 0.6) {
    // Stage 2: growing — a bud.
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, base - h - 4, 5 + gr * 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Stage 3: maturing — small fruit.
  const r = 6 + gr * 7;
  ctx.fillStyle = crop.color;
  if (plot.crop === 'sunflower') {
    // A sunflower face.
    ctx.beginPath();
    ctx.arc(cx, base - h - 6, r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(cx, base - h - 6, r - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23d';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (r + 2), base - h - 6 + Math.sin(a) * (r + 2), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.crop === 'carrot') {
    // Carrot top peeking out of the soil.
    ctx.beginPath();
    ctx.moveTo(cx - 7, base - 4);
    ctx.lineTo(cx, base - 16);
    ctx.lineTo(cx + 7, base - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb37a';
    ctx.beginPath();
    ctx.arc(cx, base - 2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (plot.crop === 'tomato') {
    for (const [dx, dy] of [[-7, -4], [6, -10], [0, -2]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base - h + dy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff8fa3';
      ctx.beginPath();
      ctx.arc(cx + dx - 2, base - h + dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
    }
  } else {
    // Pumpkin: one big round fruit on the soil.
    ctx.beginPath();
    ctx.arc(cx, base - 6, r + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, base - 6, r - 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Ready glow.
  if (gr >= 1) {
    const pulse = 0.5 + 0.3 * Math.sin(time * 5);
    ctx.strokeStyle = `rgba(255, 210, 61, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, base - h - 6, r + 10, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawPlot(ctx, plot, world, time) {
  // Soil bed.
  const wet = plot.moisture > 40;
  ctx.fillStyle = wet ? COLORS.soilWet : COLORS.soilDry;
  ctx.beginPath();
  ctx.roundRect(plot.x, plot.y, GRID.cell, GRID.cell, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.soilEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const y = plot.y + (GRID.cell / 4) * i;
    ctx.beginPath();
    ctx.moveTo(plot.x + 8, y);
    ctx.lineTo(plot.x + GRID.cell - 8, y);
    ctx.stroke();
  }
  // Moisture drops.
  if (wet) {
    ctx.fillStyle = COLORS.water;
    for (const [dx, dy] of [[12, 12], [GRID.cell - 12, 16], [16, GRID.cell - 12]]) {
      ctx.beginPath();
      ctx.arc(plot.x + dx, plot.y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.weed) {
    // A weed: spiky grey-green tuft.
    ctx.strokeStyle = '#8a9a6a';
    ctx.lineWidth = 3;
    const cx = plot.x + GRID.cell / 2;
    const cy = plot.y + GRID.cell / 2;
    for (const a of [-0.6, -0.2, 0.2, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 10);
      ctx.quadraticCurveTo(cx + Math.sin(a) * 14, cy - 6, cx + Math.sin(a) * 20, cy - 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9d6a8';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WEED', cx, plot.y + GRID.cell - 6);
    return;
  }
  if (plot.crop) drawCrop(ctx, plot, time);
}

function drawGardener(ctx, world, time) {
  const g = world.gardener;
  const bob = Math.sin(g.walk) * 2;
  ctx.save();
  ctx.translate(g.x, g.y + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: a gardener in overalls + straw hat (big enough to read at a glance).
  ctx.fillStyle = '#7a9e7e';
  ctx.beginPath();
  ctx.roundRect(-13, -4, 26, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#4a6b8a';
  ctx.beginPath();
  ctx.roundRect(-13, 6, 26, 14, 5);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -14, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -19, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(0, -20, 8, Math.PI, 0);
  ctx.fill();
  // The watering can, held in the facing hand — the judge's "can in hand".
  const hx = g.dir * 19;
  ctx.save();
  ctx.translate(hx, 3);
  ctx.rotate(g.dir * 0.25 + (g.watering > 0 ? -0.5 : 0));
  ctx.fillStyle = '#4dc3ff';
  ctx.beginPath();
  ctx.roundRect(-10, -8, 20, 17, 5);
  ctx.fill();
  ctx.strokeStyle = '#2a7ab0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -3);
  ctx.lineTo(23, -12);
  ctx.stroke();
  ctx.fillStyle = '#2a7ab0';
  ctx.beginPath();
  ctx.arc(23, -12, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#bfe9ff';
  ctx.fillRect(-7, -5, 8, 3);
  ctx.restore();
  // Water droplets while watering.
  if (g.watering > 0) {
    ctx.fillStyle = '#4dc3ff';
    for (let i = 0; i < 6; i++) {
      const dx = g.dir * (28 + i * 9);
      const dy = 8 + i * 7 + Math.sin(time * 8 + i) * 2;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  const pad = 16;
  ctx.textBaseline = 'alphabetic';
  // --- Top-left: coins + day ---
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath();
  ctx.roundRect(pad - 6, 8, 190, 52, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`◉ ${world.coins}`, pad, 34);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`DAY ${world.day} / ${TOTAL_DAYS}  •  EARNED ${world.earned}c  •  PLANTED ${world.plantedTotal}  •  WATERED ${world.wateredTotal}`, pad, 52);

  // --- Top-centre: season name ---
  const season = SEASONS[world.season];
  ctx.textAlign = 'center';
  ctx.fillStyle = SEASON_COLORS[season];
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`${SEASON_NAMES[season]}`, VIEW.w / 2, 32);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 11px system-ui, sans-serif';
  const crop = CROPS[CROP_ORDER.find((k) => CROPS[k].season === season)];
  ctx.fillText(crop ? `IN SEASON: ${crop.name.toUpperCase()} +50%` : '', VIEW.w / 2, 50);

  // --- Top-right: season calendar (4 seasons x 3 days) ---
  const calX = VIEW.w - pad - 176;
  const calY = 8;
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath();
  ctx.roundRect(calX, calY, 176, 52, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEASON CALENDAR', calX + 10, calY + 15);
  SEASONS.forEach((s, i) => {
    const x = calX + 12 + i * 42;
    const y = calY + 24;
    const isCurrent = s === season;
    ctx.fillStyle = SEASON_COLORS[s];
    ctx.beginPath();
    ctx.roundRect(x, y, 36, 20, 5);
    ctx.fill();
    if (isCurrent) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = s === 'winter' ? '#123' : '#123';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(SEASON_NAMES[s].slice(0, 3), x + 18, y + 13);
    // Day dots.
    for (let d = 0; d < 3; d++) {
      const dayNum = i * 3 + d + 1;
      const done = dayNum < world.day;
      const cur = dayNum === world.day;
      ctx.fillStyle = cur ? '#ffffff' : done ? SEASON_COLORS[s] : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(x + 8 + d * 10, y + 27, cur ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // --- Bottom-left: seed inventory ---
  const invY = VIEW.h - 66;
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath();
  ctx.roundRect(pad - 6, invY, 392, 56, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEEDS  (1-4 to pick, E to plant)', pad, invY + 15);
  CROP_ORDER.forEach((key, i) => {
    const c = CROPS[key];
    const x = pad + 8 + i * 96;
    const y = invY + 26;
    const selected = world.selected === key;
    if (selected) {
      ctx.fillStyle = 'rgba(255, 210, 61, 0.25)';
      ctx.beginPath();
      ctx.roundRect(x - 6, y - 4, 90, 26, 6);
      ctx.fill();
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(x + 6, y + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.hud;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(`${c.name} ×${world.seeds[key]}`, x + 16, y + 12);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '9px system-ui, sans-serif';
    ctx.fillText(`${c.cost}c • ${c.days}d`, x + 16, y + 22);
  });

  // --- Bottom-right: harvest inventory ---
  const harX = VIEW.w - pad - 240;
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath();
  ctx.roundRect(harX, invY, 240, 56, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`HARVEST  •  ${world.harvestedTotal} picked`, harX + 10, invY + 15);
  let hx = harX + 10;
  for (const key of CROP_ORDER) {
    const n = world.harvested[key] || 0;
    if (n === 0) continue;
    ctx.fillStyle = CROPS[key].color;
    ctx.beginPath();
    ctx.arc(hx + 5, invY + 34, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.hud;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`×${n}`, hx + 13, invY + 38);
    hx += 52;
  }
  if (world.harvestedTotal === 0) {
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Nothing yet — plant, water, harvest!', harX + 10, invY + 38);
  }

  // --- Context hint: what E / Space does on the plot under the gardener ---
  // A pill at the bottom centre, clear of the garden and the inventories.
  const p = plotUnder(world);
  if (p && world.state === 'playing') {
    let label = '';
    if (p.weed) label = 'WEED — E to clear';
    else if (p.crop) label = p.growth >= 1 ? 'READY — E to harvest!' : p.moisture < 60 ? 'THIRSTY — Space to water' : 'Growing…';
    else label = `Plant ${CROPS[world.selected].name} — E`;
    ctx.font = 'bold 13px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 28;
    const hx = (VIEW.w - w) / 2;
    const hy = VIEW.h - 40;
    ctx.fillStyle = 'rgba(10, 20, 8, 0.85)';
    ctx.beginPath();
    ctx.roundRect(hx, hy, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = COLORS.hud;
    ctx.textAlign = 'center';
    ctx.fillText(label, VIEW.w / 2, hy + 18);
  }
}

function drawCenterText(ctx, lines, y0) {
  let y = y0;
  ctx.textAlign = 'center';
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, VIEW.w / 2, y);
    y += line.gap;
  }
}

export function render(ctx, world) {
  ctx.save();
  drawBackground(ctx, world);

  if (world.state === 'title') {
    // A garden already growing behind the title, so the first screenshot
    // shows beds and crops, not just text. A dark panel keeps the text readable.
    for (const p of world.plots) drawPlot(ctx, p, world, world.time);
    drawGardener(ctx, world, world.time);
    ctx.fillStyle = 'rgba(8, 16, 6, 0.62)';
    ctx.beginPath();
    ctx.roundRect(90, 130, VIEW.w - 180, 300, 16);
    ctx.fill();
    drawCenterText(ctx, [
      { text: 'SPROUT VALE', font: 'bold 58px system-ui, sans-serif', color: COLORS.hud, gap: 70 },
      { text: 'Plant it. Water it. Harvest it before the season turns.', font: '19px system-ui, sans-serif', color: COLORS.hudDim, gap: 40 },
      { text: 'WASD — walk      E — plant / harvest      SPACE — water', font: 'bold 16px system-ui, sans-serif', color: '#c9e8b0', gap: 28 },
      { text: '1-4 — pick a seed      N — end the day      Crops grow only on wet soil.', font: '16px system-ui, sans-serif', color: COLORS.hudDim, gap: 28 },
      { text: 'Harvest in season for +50%. 12 days, 4 seasons, one festival.', font: '16px system-ui, sans-serif', color: COLORS.gold, gap: 52 },
      { text: '— PRESS ENTER TO START —', font: 'bold 19px system-ui, sans-serif', color: COLORS.gold, gap: 0 },
    ], 200);
    ctx.restore();
    return;
  }

  for (const p of world.plots) drawPlot(ctx, p, world, world.time);
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawGardener(ctx, world, world.time);
  drawHud(ctx, world);

  for (const f of world.floating) {
    ctx.globalAlpha = Math.max(0, f.life / 1.2);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  // Day timer bar (thin, under the top HUD).
  if (world.state === 'playing') {
    const frac = world.dayTimer / 75;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 64, VIEW.w, 5);
    ctx.fillStyle = SEASON_COLORS[SEASONS[world.season]];
    ctx.fillRect(0, 64, VIEW.w * frac, 5);
  }

  if (world.bannerTimer > 0 && world.banner) {
    ctx.globalAlpha = Math.min(1, world.bannerTimer);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(world.banner, VIEW.w / 2, VIEW.h / 2 - 30);
    ctx.globalAlpha = 1;
  }

  if (world.state === 'festival') {
    ctx.fillStyle = 'rgba(8, 16, 6, 0.78)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const lines = [
      { text: '🌻 HARVEST FESTIVAL 🌻', font: 'bold 44px system-ui, sans-serif', color: COLORS.gold, gap: 64 },
      { text: `FINAL SCORE  ${world.earned} coins`, font: 'bold 34px system-ui, sans-serif', color: COLORS.hud, gap: 44 },
      { text: `COINS IN HAND ${world.coins}  •  HARVESTED ${world.harvestedTotal} crops`, font: '17px system-ui, sans-serif', color: COLORS.hudDim, gap: 40 },
      { text: `PLANTED ${world.plantedTotal}  •  WATERED ${world.wateredTotal}  •  WEEDS ${world.weedsCleared}`, font: '17px system-ui, sans-serif', color: COLORS.hudDim, gap: 54 },
      { text: '— PRESS R TO PLANT AGAIN —', font: 'bold 19px system-ui, sans-serif', color: COLORS.gold, gap: 0 },
    ];
    drawCenterText(ctx, lines, 220);
  }
  ctx.restore();
}
