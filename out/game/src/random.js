// SPROUT VALE — random: a small seeded RNG so staged screenshots are
// deterministic (same seed, same weeds, same layout every time).

let s = 123456789;

export function setSeed(v) {
  s = (v >>> 0) || 1;
}

export function rand() {
  s = (s * 1664525 + 1013904223) >>> 0;
  return s / 4294967296;
}

export function randRange(a, b) {
  return a + rand() * (b - a);
}

export function randInt(a, b) {
  return Math.floor(randRange(a, b + 1));
}

export function pick(arr) {
  return arr[Math.floor(rand() * arr.length)];
}
