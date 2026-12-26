// Sounds only one fighter makes: saws, ghosts, chains, a stomach and a kitchen.
import { crackle, drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';
import { WARBRINGER } from './warbringer.js';
import { MACHWRAITH } from './machwraith.js';
import { BLACKTOP } from './blacktop.js';
import { SKYREAVER } from './skyreaver.js';
import { DRIFTER } from './skidrift.js';
import { HAULER } from './tombhaul.js';

const STEEL = [[1870, 0.8, 0.5], [2790, 0.7, 0.42], [4130, 0.55, 0.3], [6240, 0.4, 0.2]];
const TOLL = [[98, 1, 2.6], [196, 0.7, 2.1], [236, 0.5, 1.6], [294, 0.4, 1.2], [392, 0.34, 0.9], [523, 0.2, 0.6]];
const PAN = [[430, 1, 0.5], [890, 0.7, 0.36], [1510, 0.5, 0.24], [2620, 0.3, 0.14]];

/** A small, angry engine with teeth. */
function saw(rng, time, from, to) {
  const out = sheet(time);
  tone(out, { from, to, time, wave: 'saw', gain: 0.9, rise: 0.06, curve: 1, wobble: [31, 0.06], detune: 0.013 });
  tone(out, { from: from * 2.02, to: to * 2.02, time, wave: 'square', gain: 0.35, rise: 0.06, curve: 1.2 });
  hiss(out, rng, { from: 2600, to: 3400, time, gain: 0.5, width: 0.3, rise: 0.05, curve: 1.2, beats: 58 });
  return finish(dull(drive(out, 2.6), 5200), 0.75);
}

/** Air through something that used to be a throat. `sweep` lists [Hz, seconds from the start]. */
function voice(rng, time, sweep, { rough = 0.1, breath = 0.3, wave = 'tri', shake = 7 } = {}) {
  const out = sheet(time);
  for (let i = 1; i < sweep.length; i++) {
    const [from, at] = sweep[i - 1];
    const [to, until] = sweep[i];
    const long = until - at;
    for (const [k, gain] of [[1, 1], [2, 0.5], [3, 0.32]]) {
      tone(out, { at, from: from * k, to: to * k, time: long * 1.12, wave, gain, rise: i === 1 ? 0.06 : 0.1, curve: 0.6,
        wobble: [shake, rough * 0.4] });
    }
  }
  hiss(out, rng, { from: sweep[0][0] * 3, to: sweep.at(-1)[0] * 3, time, gain: breath, width: 0.4, rise: 0.1 });
  return finish(drive(out, 1.5), 0.75);
}

export const ROSTER = {
  // Sawtooth
  sawRev: (rng) => saw(rng, 0.62, 74, 210),
  sawGrind1: (rng) => saw(rng, 0.3, 190, 150),
  sawGrind2: (rng) => saw(rng, 0.3, 230, 140),
  sawZing(rng) {
    const out = sheet(0.7);
    ring(out, { modes: STEEL, gain: 0.9 });
    ring(out, { modes: STEEL, gain: 0.5, pitch: 1.021 });
    hiss(out, rng, { from: 6400, to: 2400, time: 0.16, gain: 1, width: 0.3, curve: 2 });
    return finish(street(out, 0.3, 0.4), 0.8);
  },
  slice(rng) {
    const out = sheet(0.42);
    hiss(out, rng, { from: 2100, to: 7200, time: 0.14, gain: 1, width: 0.25, rise: 0.5, curve: 1.2 });
    ring(out, { at: 0.07, modes: STEEL, gain: 0.5, pitch: 1.3 });
    return finish(out, 0.7);
  },
  // Pallbearer
  toll(rng) {
    const out = sheet(2.7);
    ring(out, { modes: TOLL });
    ring(out, { modes: TOLL, gain: 0.4, pitch: 1.007 });
    hiss(out, rng, { from: 1500, to: 300, time: 0.04, gain: 0.8, curve: 3 });
    return finish(street(out, 0.35, 1.2), 0.9);
  },
  ghost1: (rng) => voice(rng, 1, [[310, 0], [620, 0.35], [240, 1]], { rough: 0.35, breath: 0.8, wave: 'sine' }),
  ghost2: (rng) => voice(rng, 1.1, [[520, 0], [380, 0.4], [700, 0.6], [260, 1.1]], { rough: 0.4, breath: 0.7,
    wave: 'sine' }),
  lid(rng) {
    const out = sheet(0.6);
    ring(out, { modes: [[128, 1, 0.3], [211, 0.8, 0.22], [347, 0.6, 0.16], [590, 0.4, 0.1]] });
    tone(out, { from: 120, to: 52, time: 0.2, gain: 1, rise: 0.01 });
    hiss(out, rng, { from: 1300, to: 260, time: 0.1, gain: 0.8, curve: 3 });
    return finish(drive(out, 1.6), 0.9);
  },
  nail(rng) {
    const out = sheet(0.4);
    ring(out, { modes: [[2210, 0.8, 0.2], [3480, 0.6, 0.14], [5120, 0.4, 0.08]] });
    ring(out, { modes: [[164, 1, 0.16], [272, 0.7, 0.12]] });
    hiss(out, rng, { from: 3000, to: 800, time: 0.03, gain: 0.9, curve: 3 });
    return finish(out, 0.85);
  },
  sweep(rng) {
    const out = sheet(0.8);
    hiss(out, rng, { from: 160, to: 1500, time: 0.6, gain: 1.2, width: 0.3, rise: 0.5, curve: 1.2 });
    ring(out, { at: 0.3, modes: STEEL, gain: 0.3, pitch: 0.7 });
    return finish(street(out, 0.3, 0.5), 0.75);
  },
  // Gallows
  chainOut(rng) {
    const out = sheet(0.7);
    crackle(out, rng, { time: 0.62, rate: 55, rateTo: 34, pitch: [900, 3400], gain: 0.8, length: 0.03, grit: 0.15 });
    hiss(out, rng, { from: 500, to: 2200, time: 0.5, gain: 0.4, width: 0.4, rise: 0.3 });
    return finish(out, 0.75);
  },
  winch(rng) {
    const out = sheet(0.8);
    tone(out, { from: 62, to: 96, time: 0.78, wave: 'saw', gain: 0.7, rise: 0.1, curve: 0.7, wobble: [24, 0.05] });
    for (let i = 0; i < 14; i++) {
      ring(out, { at: i * 0.052, modes: [[1240 + i * 24, 0.4, 0.05], [2330, 0.3, 0.03]], gain: rng.range(0.6, 1) });
    }
    return finish(drive(out, 1.9), 0.7);
  },
  whirl(rng) {
    const out = sheet(0.5);
    hiss(out, rng, { from: 170, to: 620, time: 0.48, gain: 1.2, width: 0.35, rise: 0.5, curve: 1 });
    crackle(out, rng, { time: 0.4, rate: 26, pitch: [800, 2400], gain: 0.25, length: 0.03, grit: 0.2 });
    return finish(out, 0.75);
  },
  // Guttermaw
  suck(rng) {
    const out = sheet(1);
    hiss(out, rng, { from: 280, to: 1900, time: 0.98, gain: 1.2, width: 0.3, rise: 0.4, curve: 0.8, beats: 21 });
    tone(out, { from: 82, to: 170, time: 0.95, wave: 'saw', gain: 0.4, rise: 0.3, curve: 0.8 });
    return finish(dull(drive(out, 1.5), 3600), 0.75);
  },
  gulp(rng) {
    const out = sheet(0.5);
    tone(out, { from: 340, to: 74, time: 0.2, gain: 1.2, bend: 0.6, rise: 0.05 });
    tone(out, { at: 0.17, from: 96, to: 230, time: 0.13, gain: 1, rise: 0.1 });
    hiss(out, rng, { from: 900, to: 300, time: 0.16, gain: 0.5, width: 0.3 });
    return finish(out, 0.85);
  },
  burp(rng) {
    const out = sheet(1);
    tone(out, { from: 92, to: 58, time: 0.92, wave: 'saw', gain: 1, rise: 0.05, curve: 0.7, wobble: [27, 0.3] });
    hiss(out, rng, { from: 420, to: 180, time: 0.9, gain: 0.7, width: 0.3, beats: 34, curve: 0.9 });
    return finish(street(dull(drive(out, 2.4), 1500), 0.3, 0.5), 0.9);
  },
  cannon(rng) {
    const out = sheet(0.7);
    tone(out, { from: 210, to: 46, time: 0.3, gain: 1.4, bend: 0.5, rise: 0.008 });
    hiss(out, rng, { from: 2600, to: 280, time: 0.24, gain: 1.2, curve: 2.4, rise: 0.01 });
    tone(out, { from: 420, to: 130, time: 0.12, wave: 'tri', gain: 0.5, rise: 0.02 });
    return finish(street(drive(out, 1.7), 0.25, 0.4), 0.9);
  },
  brushes(rng) {
    const out = sheet(0.8);
    hiss(out, rng, { from: 1500, to: 1900, time: 0.8, gain: 1, width: 0.7, rise: 0.15, curve: 0.8, beats: 16 });
    hiss(out, rng, { from: 420, time: 0.8, gain: 0.5, width: 0.5, rise: 0.15, curve: 0.8, beats: 8 });
    return finish(out, 0.6);
  },
  // Grease Trap
  sizzle(rng) {
    const out = sheet(1.2);
    hiss(out, rng, { from: 5200, to: 4200, time: 1.18, gain: 0.6, width: 0.6, rise: 0.03, curve: 1.3 });
    crackle(out, rng, { time: 1.1, rate: 90, rateTo: 40, pitch: [2200, 6400], gain: 0.5, length: 0.008, grit: 0.7 });
    return finish(out, 0.65);
  },
  pan(rng) {
    const out = sheet(0.7);
    ring(out, { modes: PAN });
    ring(out, { modes: PAN, gain: 0.5, pitch: 1.03 });
    hiss(out, rng, { from: 3200, to: 900, time: 0.05, gain: 0.8, curve: 3 });
    return finish(out, 0.85);
  },
  orderUp() {
    const out = sheet(1.3);
    ring(out, { modes: [[2093, 1, 1.1], [4190, 0.5, 0.6], [6280, 0.25, 0.3]] });
    ring(out, { at: 0.16, modes: [[2093, 0.8, 1], [4190, 0.4, 0.5]] });
    return finish(out, 0.7);
  },
  ...BLACKTOP,
  ...WARBRINGER,
  ...HAULER,
  ...DRIFTER,
  ...SKYREAVER,
  ...MACHWRAITH,
  // The public
  scream1: (rng) => voice(rng, 0.8, [[520, 0], [980, 0.14], [820, 0.5], [420, 0.8]], { rough: 0.2, shake: 11 }),
  scream2: (rng) => voice(rng, 0.95, [[380, 0], [700, 0.2], [760, 0.6], [300, 0.95]], { rough: 0.16, shake: 9 }),
  scream3: (rng) => voice(rng, 1.1, [[660, 0], [1240, 0.2], [1120, 0.7], [560, 1.1]], { rough: 0.24, shake: 12 }),
  yelp1: (rng) => voice(rng, 0.26, [[600, 0], [1050, 0.1], [500, 0.26]], { shake: 0 }),
  yelp2: (rng) => voice(rng, 0.24, [[420, 0], [760, 0.08], [330, 0.24]], { shake: 0 }),
};
