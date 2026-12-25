// Brick, glass, steel, and the tower that has had enough.
import { crackle, drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

/** A wall coming in: the blow, then everything that falls after it. */
function wall(rng, time, size) {
  const out = sheet(time);
  tone(out, { from: 125, to: 30, time: 0.45, gain: 1.5 * size, bend: 0.4, rise: 0.006 });
  hiss(out, rng, { from: 2100, to: 220, time: 0.5, gain: 1.5, width: 0.7, curve: 2.4, bend: 0.5, rise: 0.008 });
  crackle(out, rng, { time: 0.35, rate: 240, rateTo: 90, pitch: [160, 1300], gain: 0.9, length: 0.05 });
  crackle(out, rng, { at: 0.25, time: time - 0.3, rate: 95, rateTo: 9, pitch: [240, 1900], gain: 0.55, length: 0.045 });
  return finish(street(drive(out, 1.9), 0.3, 0.8), 0.95);
}

/** Long, low, and bending: steel about to go. */
function groan(rng, time, hz) {
  const out = sheet(time);
  const wobble = [0.9, 0.07];
  tone(out, { from: hz, to: hz * 0.62, time, wave: 'saw', gain: 0.7, rise: 0.25, curve: 1, wobble, detune: 0.011 });
  tone(out, { from: hz * 1.51, to: hz * 1.12, time, wave: 'saw', gain: 0.45, rise: 0.4, curve: 1.2,
    wobble: [1.7, 0.09] });
  drive(out, 2);
  dull(out, 620);
  hiss(out, rng, { from: 330, to: 170, time, gain: 0.9, width: 0.06, rise: 0.3, curve: 1.2, beats: 5 });
  for (let i = 0; i < 4; i++) {
    const at = rng.range(0.2, time - 0.8);
    ring(out, { at, modes: [[92, 0.8, 0.7], [213, 0.5, 0.5], [377, 0.35, 0.3]], gain: rng.range(0.4, 0.9) });
  }
  return finish(street(out, 0.6, 1.6), 0.9);
}

function dig(rng, pitch) {
  const out = sheet(0.4);
  tone(out, { from: 150 * pitch, to: 48, time: 0.13, gain: 1, bend: 0.5, rise: 0.01 });
  hiss(out, rng, { from: 1700 * pitch, to: 420, time: 0.09, gain: 0.9, curve: 2.6, rise: 0.01 });
  crackle(out, rng, { at: 0.03, time: 0.32, rate: 85, rateTo: 18, pitch: [420, 2300], gain: 0.32 });
  return finish(out, 0.8);
}

export const CITY = {
  wallBreak1: (rng) => wall(rng, 1.5, 0.9),
  wallBreak2: (rng) => wall(rng, 1.8, 1),
  collapse: (rng) => wall(rng, 3.2, 1.2),
  dig1: (rng) => dig(rng, 1),
  dig2: (rng) => dig(rng, 0.86),
  dig3: (rng) => dig(rng, 1.15),
  groan1: (rng) => groan(rng, 3.4, 61),
  groan2: (rng) => groan(rng, 2.6, 78),
  rubble(rng) {
    const out = sheet(1.4);
    crackle(out, rng, { time: 1.35, rate: 85, rateTo: 8, pitch: [260, 2100], gain: 0.7, length: 0.045 });
    return finish(street(out, 0.2, 0.5), 0.65);
  },
  /** Fists or feet meeting a wall they cannot break. */
  slab(rng) {
    const out = sheet(0.5);
    tone(out, { from: 140, to: 40, time: 0.22, gain: 1.3, bend: 0.5, rise: 0.008 });
    hiss(out, rng, { from: 1300, to: 260, time: 0.14, gain: 0.9, curve: 2.4 });
    crackle(out, rng, { at: 0.04, time: 0.36, rate: 70, rateTo: 14, pitch: [350, 1700], gain: 0.3 });
    return finish(drive(out, 1.5), 0.88);
  },
  /** Six seconds of a skyscraper on its way down. */
  towerFall(rng) {
    const time = 6;
    const out = sheet(time);
    hiss(out, rng, { from: 60, to: 150, time, gain: 3, width: 0.8, rise: 0.72, curve: 0.9, low: true });
    hiss(out, rng, { from: 170, to: 900, time, gain: 1.2, width: 0.5, rise: 0.8, curve: 1, bend: 2 });
    crackle(out, rng, { at: 0.4, time: time - 0.6, rate: 24, rateTo: 95, pitch: [150, 1200], gain: 0.6, length: 0.06 });
    tone(out, { from: 47, to: 29, time, wave: 'saw', gain: 0.8, rise: 0.5, curve: 0.8, wobble: [1.3, 0.08] });
    return finish(street(drive(out, 1.8), 0.4, 1.4), 0.95);
  },
  glass(rng) {
    const out = sheet(0.9);
    crackle(out, rng, { time: 0.8, rate: 130, rateTo: 14, pitch: [2300, 7200], gain: 0.6, length: 0.035, grit: 0.2 });
    hiss(out, rng, { from: 6500, to: 3200, time: 0.08, gain: 0.9, curve: 3 });
    return finish(out, 0.65);
  },
  creak(rng) {
    const out = sheet(0.6);
    tone(out, { from: 330, to: 455, time: 0.5, wave: 'saw', gain: 0.5, rise: 0.3, curve: 1.4, wobble: [37, 0.13] });
    hiss(out, rng, { from: 1300, to: 1900, time: 0.5, gain: 0.4, width: 0.1, rise: 0.3, beats: 37 });
    return finish(dull(out, 2600), 0.6);
  },
  chain(rng) {
    const out = sheet(0.7);
    for (let i = 0; i < 15; i++) {
      ring(out, { at: i * 0.036 + rng.next() * 0.01, gain: 0.5 * (1 - i / 20),
        modes: [[rng.range(1500, 2400), 0.8, 0.09], [rng.range(3100, 4700), 0.5, 0.05]] });
    }
    return finish(out, 0.6);
  },
  spring() {
    const out = sheet(0.7);
    tone(out, { from: 95, to: 380, time: 0.6, wave: 'tri', rise: 0.02, bend: 0.5, curve: 1.6, wobble: [24, 0.1] });
    ring(out, { modes: [[260, 0.7, 0.4], [545, 0.5, 0.3]] });
    return finish(out, 0.75);
  },
  zip(rng) {
    const out = sheet(0.45);
    hiss(out, rng, { from: 900, to: 3900, time: 0.43, gain: 1, width: 0.25, rise: 0.2, beats: 70 });
    return finish(out, 0.55);
  },
};
