// Skidrift: current, magnets, and two notes of a horn that has never once meant "after you".
import { crackle, drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

const EDGE = [[2310, 0.9, 0.34], [3570, 0.7, 0.26], [5240, 0.5, 0.18], [7480, 0.3, 0.1]];
const PLATE = [[640, 1, 0.3], [1180, 0.7, 0.22], [2050, 0.5, 0.14], [3320, 0.3, 0.08]];

/** One cut: air, and then the edge. */
function cut(rng, from, to, pitch) {
  const out = sheet(0.36);
  hiss(out, rng, { from, to, time: 0.1, gain: 1, width: 0.24, rise: 0.4, curve: 1.3 });
  ring(out, { at: 0.05, modes: EDGE, gain: 0.45, pitch });
  crackle(out, rng, { at: 0.05, time: 0.12, rate: 110, rateTo: 30, pitch: [2600, 7200], gain: 0.4, length: 0.006,
    grit: 0.8 });
  return finish(out, 0.72);
}

export const DRIFTER = {
  zapCut1: (rng) => cut(rng, 2600, 7800, 1),
  zapCut2: (rng) => cut(rng, 3300, 6400, 1.18),
  arcHum(rng) {
    const out = sheet(0.6);
    tone(out, { from: 100, to: 104, time: 0.58, wave: 'square', gain: 0.6, rise: 0.08, curve: 0.8,
      wobble: [50, 0.02] });
    crackle(out, rng, { time: 0.55, rate: 80, pitch: [1800, 6800], gain: 0.55, length: 0.008, grit: 0.8 });
    return finish(drive(out, 1.8), 0.55);
  },
  magnetOn(rng) {
    const out = sheet(0.6);
    tone(out, { from: 60, to: 240, time: 0.2, wave: 'saw', gain: 0.7, rise: 0.05, curve: 1, wobble: [60, 0.05] });
    ring(out, { at: 0.16, modes: PLATE, gain: 1 });
    hiss(out, rng, { at: 0.16, from: 3000, to: 700, time: 0.05, gain: 0.8, curve: 3 });
    return finish(drive(out, 1.4), 0.8);
  },
  discHum(rng) {
    const out = sheet(0.5);
    tone(out, { from: 210, to: 196, time: 0.48, wave: 'saw', gain: 0.6, rise: 0.12, curve: 0.8, wobble: [16, 0.1] });
    hiss(out, rng, { from: 1400, to: 1700, time: 0.48, gain: 0.6, width: 0.25, rise: 0.12, curve: 0.8, beats: 8 });
    return finish(dull(out, 4200), 0.6);
  },
  bumper(rng) {
    const out = sheet(0.7);
    ring(out, { modes: [[1318, 1, 0.5], [2637, 0.5, 0.3], [3951, 0.3, 0.2]] });
    ring(out, { modes: PLATE, gain: 0.8 });
    tone(out, { from: 190, to: 70, time: 0.13, gain: 1, rise: 0.005 });
    hiss(out, rng, { from: 2600, to: 500, time: 0.06, gain: 0.7, curve: 3 });
    return finish(street(out, 0.2, 0.3), 0.85);
  },
  smokePop(rng) {
    const out = sheet(0.9);
    tone(out, { from: 260, to: 70, time: 0.1, gain: 1.1, rise: 0.01 });
    hiss(out, rng, { from: 2100, to: 600, time: 0.85, gain: 0.9, width: 0.7, rise: 0.02, curve: 1.8 });
    return finish(out, 0.75);
  },
  tailGun(rng) {
    const out = sheet(0.4);
    tone(out, { from: 310, to: 62, time: 0.12, gain: 1.3, bend: 0.5, rise: 0.004 });
    hiss(out, rng, { from: 4200, to: 500, time: 0.12, gain: 1.2, curve: 2.6, rise: 0.003 });
    ring(out, { modes: PLATE, gain: 0.35, pitch: 1.5 });
    return finish(street(drive(out, 2), 0.25, 0.3), 0.85);
  },
  gyroDown(rng) {
    const out = sheet(1.1);
    tone(out, { from: 920, to: 110, time: 1.05, wave: 'tri', gain: 0.9, rise: 0.04, curve: 0.9, wobble: [9, 0.05] });
    hiss(out, rng, { from: 3600, to: 500, time: 1, gain: 0.4, width: 0.2, rise: 0.04, beats: 14 });
    return finish(out, 0.7);
  },
  hornSkidrift() {
    const out = sheet(0.5);
    for (const at of [0, 0.2]) {
      for (const [hz, gain] of [[622, 1], [784, 0.8], [1244, 0.3]]) {
        tone(out, { at, from: hz, to: hz * 1.01, time: 0.14, wave: 'square', gain, rise: 0.06, curve: 0.5 });
      }
    }
    return finish(street(dull(drive(out, 1.6), 3800), 0.2, 0.3), 0.75);
  },
};
