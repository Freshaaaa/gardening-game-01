// SPROUT VALE — input: keyboard state with one-shot pressed edges.
// WASD/arrows move the gardener; 1-4 pick a seed; Space waters; E plants
// or harvests (context); Enter starts; N ends the day early; R restarts.

const down = new Set();
const justPressed = new Set();
const pressedAt = new Map(); // key -> time it was pressed (ms), for the 150ms window

export function installInput() {
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    down.add(e.code);
    justPressed.add(e.code);
    pressedAt.set(e.code, performance.now());
  });
  window.addEventListener('keyup', (e) => {
    down.delete(e.code);
    pressedAt.delete(e.code);
  });
  window.addEventListener('blur', () => {
    down.clear();
    pressedAt.clear();
  });
}

export function held(code) {
  return down.has(code);
}

export function pressed(code) {
  // One-shot: true only on the frame the key went down (kept 150ms so a
  // quick tap on a slow frame is not lost).
  if (justPressed.has(code)) return true;
  const t = pressedAt.get(code);
  return t !== undefined && performance.now() - t < 150;
}

export function axis() {
  let x = 0;
  let y = 0;
  if (held('KeyA') || held('ArrowLeft')) x -= 1;
  if (held('KeyD') || held('ArrowRight')) x += 1;
  if (held('KeyW') || held('ArrowUp')) y -= 1;
  if (held('KeyS') || held('ArrowDown')) y += 1;
  if (x !== 0 && y !== 0) {
    const s = Math.SQRT1_2;
    x *= s;
    y *= s;
  }
  return { x, y };
}

export function endFrame() {
  justPressed.clear();
  // Prune stale pressed timestamps (older than the 150ms window).
  const now = performance.now();
  for (const [code, t] of pressedAt) {
    if (now - t >= 150) pressedAt.delete(code);
  }
}
