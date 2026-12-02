// SPROUT VALE — main: the loop and the state machine.
// Title -> playing (12 days, 4 seasons) -> festival -> R.
// N ends the day early. The loop is fixed-timestep so the game plays the
// same on any machine; rendering is decoupled from the tick.

import { VIEW, DAY_LENGTH } from './config.js';
import { installInput, pressed, endFrame } from './input.js';
import { ensureAudio } from './audio.js';
import { newWorld, updateWorld, plantSeed, waterPlot, harvestPlot, clearWeed, buySeed, plotUnder, currentPlotAction } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  canvas.width = VIEW.w;
  canvas.height = VIEW.h;
}
fitCanvas();

installInput();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const world = newWorld(20261202);
window.__sv = world; // debug hook for playtests: read state, never written by the page

if (shot) {
  applyShot(world, shot);
  // Freeze the staged moment: screenshots want a still frame, not a run.
  world.frozen = true;
}

let last = performance.now();
const STEP = 1 / 60;
let acc = 0;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;

  if (!world.frozen) {
    while (acc >= STEP) {
      acc -= STEP;
      tick(STEP);
    }
  } else {
    acc = 0;
  }

  render(ctx, world);
  endFrame();
}

function tick(dt) {
  // State transitions driven by single key presses.
  if (world.state === 'title') {
    if (pressed('Enter')) {
      ensureAudio();
      world.state = 'playing';
      world.banner = 'DAY 1 — SPRING';
      world.bannerTimer = 2.0;
    }
    return;
  }
  if (world.state === 'festival') {
    if (pressed('KeyR')) {
      ensureAudio();
      const fresh = newWorld((Math.random() * 1e9) | 0);
      Object.assign(world, fresh);
      world.state = 'playing';
      world.banner = 'DAY 1 — SPRING';
      world.bannerTimer = 2.0;
    }
    return;
  }

  // Seed selection (1-4) and buying (Shift+1-4 buys one more seed).
  const keys = ['Digit1', 'Digit2', 'Digit3', 'Digit4'];
  const cropKeys = ['sunflower', 'carrot', 'tomato', 'pumpkin'];
  for (let i = 0; i < 4; i++) {
    if (pressed(keys[i])) {
      if (pressed('ShiftLeft') || pressed('ShiftRight')) {
        buySeed(world, cropKeys[i]);
      } else {
        world.selected = cropKeys[i];
      }
    }
  }

  // Context action on the plot under the gardener.
  const plot = plotUnder(world);
  if (plot) {
    if (pressed('KeyE')) {
      if (plot.weed) clearWeed(world, plot);
      else if (plot.crop && plot.growth >= 1) harvestPlot(world, plot);
      else if (!plot.crop) plantSeed(world, plot);
    }
    if (pressed('Space')) {
      waterPlot(world, plot);
    }
  }

  // End the day early.
  if (pressed('KeyN')) {
    world.dayTimer = 0.01;
  }
  if (pressed('Enter')) ensureAudio();
  updateWorld(world, dt);
}

requestAnimationFrame(frame);
