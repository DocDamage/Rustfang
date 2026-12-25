// Everything that shoots, burns or bounces.
import { crackle, drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

export const ARMS = {
  shot(rng) {
    const out = sheet(0.24);
    hiss(out, rng, { from: 3600, to: 700, time: 0.06, gain: 1.5, width: 0.7, curve: 2.6, rise: 0.01 });
    tone(out, { from: 260, to: 58, time: 0.1, gain: 1.1, bend: 0.5, rise: 0.01 });
    return finish(street(drive(out, 2), 0.22, 0.3), 0.8);
  },
  /** A spring, a snap of air and a small hard tick. */
  nail(rng) {
    const out = sheet(0.16);
    hiss(out, rng, { from: 6200, to: 2600, time: 0.035, gain: 1.2, width: 0.5, curve: 3 });
    ring(out, { modes: [[2700, 0.5, 0.06], [4300, 0.35, 0.04]] });
    tone(out, { from: 420, to: 160, time: 0.05, gain: 0.7, bend: 0.5, rise: 0.01 });
    return finish(out, 0.6);
  },
  scatter(rng) {
    const out = sheet(0.7);
    hiss(out, rng, { from: 2600, to: 260, time: 0.22, gain: 1.8, width: 0.9, curve: 2.4, rise: 0.006 });
    tone(out, { from: 170, to: 34, time: 0.28, gain: 1.5, bend: 0.45, rise: 0.008 });
    crackle(out, rng, { at: 0.1, time: 0.4, rate: 60, pitch: [1800, 5200], gain: 0.25, length: 0.01 });
    return finish(street(drive(out, 2.4), 0.35, 0.7), 0.95);
  },
  spew(rng) {
    const out = sheet(0.34);
    hiss(out, rng, { from: 520, to: 900, time: 0.32, gain: 1.2, width: 0.7, rise: 0.25, curve: 1.4 });
    hiss(out, rng, { from: 2400, to: 1500, time: 0.3, gain: 0.35, width: 0.5, rise: 0.3, curve: 1.3 });
    return finish(drive(out, 1.3), 0.6);
  },
  /** Two iron jaws meeting. */
  trap() {
    const out = sheet(0.5);
    ring(out, { modes: [[540, 0.9, 0.3], [1270, 0.7, 0.2], [2330, 0.5, 0.12], [3810, 0.3, 0.07]] });
    tone(out, { from: 210, to: 90, time: 0.09, gain: 1.2, bend: 0.5, rise: 0.01 });
    return finish(drive(out, 1.6), 0.85);
  },
  click(rng) {
    const out = sheet(0.1);
    ring(out, { modes: [[1900, 0.7, 0.05], [3300, 0.5, 0.03]] });
    hiss(out, rng, { from: 4000, time: 0.012, gain: 0.7 });
    return finish(out, 0.5);
  },
  rocket(rng) {
    const out = sheet(0.95);
    hiss(out, rng, { from: 420, to: 1700, time: 0.92, gain: 1, width: 0.6, rise: 0.05, curve: 1.7, bend: 0.5 });
    tone(out, { from: 95, to: 52, time: 0.5, wave: 'saw', gain: 0.5, rise: 0.03 });
    hiss(out, rng, { from: 3300, to: 1200, time: 0.09, gain: 1.1, curve: 3 });
    return finish(drive(out, 1.7), 0.85);
  },
  thunk(rng) {
    const out = sheet(0.4);
    tone(out, { from: 330, to: 88, time: 0.16, gain: 1.1, bend: 0.5, rise: 0.02 });
    hiss(out, rng, { from: 1100, to: 380, time: 0.16, gain: 0.7, width: 0.3 });
    ring(out, { modes: [[610, 0.4, 0.2], [1470, 0.3, 0.1]] });
    return finish(out, 0.8);
  },
  boing() {
    const out = sheet(0.5);
    tone(out, { from: 210, to: 430, time: 0.45, wave: 'tri', gain: 1, rise: 0.02, curve: 2, wobble: [19, 0.16] });
    ring(out, { modes: [[840, 0.4, 0.3], [1330, 0.3, 0.2]] });
    return finish(out, 0.65);
  },
  bolt(rng) {
    const out = sheet(1);
    for (let i = 0; i < 16; i++) {
      const at = rng.next() ** 1.5 * 0.45;
      hiss(out, rng, { at, from: rng.range(2400, 6800), to: 1100, time: rng.range(0.01, 0.05), width: 0.5,
        gain: rng.range(0.5, 1.4) });
    }
    tone(out, { from: 118, time: 0.55, wave: 'saw', gain: 0.6, curve: 1.6, wobble: [60, 0.3] });
    return finish(street(drive(out, 2.6), 0.4, 0.8), 0.85);
  },
  beep() {
    const out = sheet(0.14);
    tone(out, { from: 1480, time: 0.05, wave: 'square', gain: 0.5, curve: 0.5 });
    tone(out, { at: 0.07, from: 1970, time: 0.05, wave: 'square', gain: 0.5, curve: 0.5 });
    return finish(dull(out, 4200), 0.4);
  },
  whoomph(rng) {
    const out = sheet(1.2);
    hiss(out, rng, { from: 130, to: 780, time: 1.1, gain: 1.4, width: 0.6, rise: 0.09, curve: 1.8, bend: 0.4 });
    tone(out, { from: 72, to: 36, time: 0.6, gain: 1.2, rise: 0.06 });
    crackle(out, rng, { at: 0.25, time: 0.8, rate: 40, pitch: [900, 3800], gain: 0.25, length: 0.012 });
    return finish(drive(out, 1.4), 0.9);
  },
  /** Layered under the recorded explosions, for the ones that shake the street. */
  boom(rng) {
    const out = sheet(2);
    tone(out, { from: 88, to: 22, time: 1.4, gain: 1.6, bend: 0.4, curve: 1.8, rise: 0.008 });
    hiss(out, rng, { from: 900, to: 70, time: 1.7, gain: 1.4, width: 0.9, curve: 2.2, bend: 0.4, low: true });
    return finish(street(drive(out, 2), 0.35, 1.1), 0.95);
  },
  zap(rng) {
    const out = sheet(0.4);
    tone(out, { from: 2300, to: 180, time: 0.3, wave: 'saw', gain: 0.6, bend: 0.4, rise: 0.01, wobble: [90, 0.2] });
    hiss(out, rng, { from: 5200, to: 1000, time: 0.2, gain: 0.8, width: 0.4 });
    return finish(out, 0.7);
  },
};
