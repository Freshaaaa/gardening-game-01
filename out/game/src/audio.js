// SPROUT VALE — audio: all sounds synthesized with WebAudio, no files.
// A soft pluck for planting, a splash for watering, a chime for harvest.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, dur, type, gain, when = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function sfxPlant() {
  tone(320, 0.12, 'triangle', 0.12);
  tone(480, 0.1, 'triangle', 0.08, 0.05);
}

export function sfxWater() {
  // A little splash: descending noise-ish blips.
  tone(900, 0.08, 'sine', 0.06);
  tone(700, 0.1, 'sine', 0.06, 0.06);
  tone(500, 0.12, 'sine', 0.05, 0.12);
}

export function sfxHarvest() {
  tone(523, 0.12, 'triangle', 0.12);
  tone(659, 0.12, 'triangle', 0.12, 0.07);
  tone(784, 0.18, 'triangle', 0.12, 0.14);
}

export function sfxCoin() {
  tone(988, 0.08, 'sine', 0.1);
  tone(1319, 0.14, 'sine', 0.1, 0.06);
}

export function sfxDay() {
  tone(392, 0.2, 'triangle', 0.1);
  tone(523, 0.25, 'triangle', 0.1, 0.15);
}

export function sfxError() {
  tone(180, 0.12, 'square', 0.05);
}

export function sfxWeed() {
  tone(220, 0.1, 'sawtooth', 0.05);
  tone(160, 0.12, 'sawtooth', 0.05, 0.06);
}

export function sfxFestival() {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.13));
}
