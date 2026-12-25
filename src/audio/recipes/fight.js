// Blows, shields and blood.
import { crackle, drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

const GONG = [[113, 1, 2.1], [187, 0.8, 1.7], [291, 0.65, 1.4], [418, 0.5, 1], [667, 0.42, 0.7], [1013, 0.3, 0.45],
  [1730, 0.24, 0.3], [2890, 0.18, 0.16]];
const BLADE = [[1240, 0.8, 0.7], [1985, 0.7, 0.55], [2970, 0.5, 0.42], [4310, 0.35, 0.3], [5900, 0.22, 0.2]];

function whoosh(rng, time, from, to) {
  const out = sheet(time);
  hiss(out, rng, { from, to, time: time * 0.98, gain: 1, width: 0.35, rise: 0.42, curve: 1.4, bend: 1.4 });
  return finish(out, 0.6);
}

/** Something thick and wet hitting something flat. */
function splat(rng, size) {
  const out = sheet(0.34 + size * 0.3);
  hiss(out, rng, { from: 1900, to: 210, time: 0.1 + size * 0.07, gain: 1.1, width: 0.5, bend: 0.5, rise: 0.01 });
  tone(out, { from: 170, to: 55, time: 0.12, gain: 0.8, bend: 0.5, rise: 0.02 });
  for (let i = 0; i < 5 + size * 9; i++) {
    const at = 0.05 + rng.next() * (0.2 + size * 0.24);
    const hz = rng.range(260, 900);
    tone(out, { at, from: hz, to: hz * rng.range(1.5, 2.4), time: 0.03, gain: 0.3 * rng.next(), rise: 0.2 });
    hiss(out, rng, { at, from: 1400, to: 400, time: 0.035, gain: 0.35 * rng.next(), width: 0.4 });
  }
  return finish(out, 0.85);
}

export const FIGHT = {
  whoosh: (rng) => whoosh(rng, 0.22, 500, 1700),
  whooshBig: (rng) => whoosh(rng, 0.36, 210, 1000),
  splat1: (rng) => splat(rng, 0.2),
  splat2: (rng) => splat(rng, 0.6),
  splat3: (rng) => splat(rng, 1),
  /** The low half of a heavy punch, felt more than heard. */
  thump(rng) {
    const out = sheet(0.5);
    tone(out, { from: 165, to: 34, time: 0.42, gain: 1.4, bend: 0.35, curve: 2, rise: 0.006 });
    hiss(out, rng, { from: 1500, to: 200, time: 0.09, gain: 0.9, curve: 3, rise: 0.01 });
    return finish(drive(out, 1.9), 0.95);
  },
  /** Bodywork folding. */
  crunch(rng) {
    const out = sheet(0.75);
    crackle(out, rng, { time: 0.4, rate: 260, rateTo: 40, pitch: [240, 2100], gain: 0.7, length: 0.035 });
    tone(out, { from: 130, to: 38, time: 0.3, gain: 1.2, bend: 0.4, rise: 0.01 });
    ring(out, { modes: GONG, gain: 0.14, pitch: 1.7 });
    return finish(drive(out, 2.4), 0.95);
  },
  clang(rng) {
    const out = sheet(0.8);
    ring(out, { modes: BLADE, gain: 0.8 });
    ring(out, { modes: BLADE, gain: 0.4, pitch: 1.013 });
    hiss(out, rng, { from: 5200, to: 2200, time: 0.05, gain: 0.9, curve: 3 });
    return finish(street(out, 0.25, 0.5), 0.85);
  },
  /** Two fighters meeting at full speed. */
  gong(rng) {
    const out = sheet(2.2);
    ring(out, { modes: GONG, gain: 0.9 });
    ring(out, { modes: GONG, gain: 0.5, pitch: 1.009 });
    tone(out, { from: 140, to: 30, time: 0.5, gain: 1.3, bend: 0.4, rise: 0.005 });
    hiss(out, rng, { from: 3800, to: 500, time: 0.2, gain: 0.9, curve: 3 });
    return finish(street(drive(out, 1.5), 0.3, 0.9), 0.95);
  },
  shieldUp(rng) {
    const out = sheet(0.4);
    tone(out, { from: 210, to: 640, time: 0.36, wave: 'tri', gain: 0.6, rise: 0.1, bend: 0.5, detune: 0.014 });
    hiss(out, rng, { from: 1200, to: 4300, time: 0.3, gain: 0.35, width: 0.2, rise: 0.2 });
    return finish(out, 0.55);
  },
  shieldHit(rng) {
    const out = sheet(0.5);
    ring(out, { modes: [[340, 1, 0.4], [510, 0.8, 0.34], [1190, 0.5, 0.2], [1810, 0.4, 0.14]] });
    hiss(out, rng, { from: 3000, to: 700, time: 0.08, gain: 0.8, curve: 3 });
    tone(out, { from: 900, to: 300, time: 0.2, wave: 'tri', gain: 0.4, rise: 0.02 });
    return finish(out, 0.8);
  },
  bell() {
    const out = sheet(2.4);
    ring(out, { modes: [[622, 1, 2.2], [1240, 0.6, 1.6], [1866, 0.45, 1.1], [2960, 0.3, 0.6], [628, 0.7, 2]] });
    return finish(out, 0.8);
  },
  /** The page freezing on the biggest hits: a gap where the sound falls away. */
  freeze(rng) {
    const out = sheet(1.5);
    hiss(out, rng, { from: 5000, to: 900, time: 0.045, gain: 1.6, curve: 2, rise: 0.02 });
    tone(out, { at: 0.02, from: 92, to: 24, time: 1.3, gain: 1.5, bend: 0.5, curve: 1.8, rise: 0.01 });
    tone(out, { at: 0.02, from: 184, to: 48, time: 0.5, gain: 0.5, bend: 0.5, curve: 2, rise: 0.01 });
    return finish(drive(out, 1.6), 0.95);
  },
  /** Ink hitting the page: finishers and ultimates. */
  sting(rng) {
    const out = sheet(1.6);
    for (const hz of [73.4, 110, 146.8, 174.6]) {
      tone(out, { at: 0.05, from: hz, time: 1.4, wave: 'saw', gain: 0.4, rise: 0.01, curve: 2.2, detune: 0.008 });
    }
    drive(out, 2.6);
    dull(out, 2300);
    hiss(out, rng, { from: 2600, to: 160, time: 0.22, gain: 1.3, width: 0.5, curve: 2, bend: 0.5 });
    tone(out, { from: 120, to: 32, time: 0.6, gain: 1.2, bend: 0.4, rise: 0.005 });
    return finish(street(out, 0.4, 1), 0.95);
  },
  ignite(rng) {
    const out = sheet(1.1);
    hiss(out, rng, { from: 260, to: 1900, time: 1.05, gain: 1, width: 0.7, rise: 0.12, curve: 1.6, bend: 0.4 });
    tone(out, { from: 60, to: 130, time: 0.4, gain: 0.9, rise: 0.3 });
    crackle(out, rng, { at: 0.2, time: 0.8, rate: 45, rateTo: 20, pitch: [900, 4200], gain: 0.35, length: 0.012 });
    return finish(out, 0.85);
  },
};
