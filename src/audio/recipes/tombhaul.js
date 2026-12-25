// Tombhaul: hydraulics, rubber as tall as a door, stone, and a laugh from a long way down.
import { crackle, drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

const SLAB = [[148, 1, 0.14], [262, 0.8, 0.1], [611, 0.5, 0.07], [1130, 0.4, 0.04]];

export const HAULER = {
  hydraulic(rng) {
    const out = sheet(0.6);
    hiss(out, rng, { from: 3800, to: 1500, time: 0.34, gain: 0.9, width: 0.5, rise: 0.04, curve: 1.6 });
    tone(out, { from: 78, to: 190, time: 0.3, wave: 'saw', gain: 0.6, rise: 0.05, curve: 1, wobble: [38, 0.06] });
    tone(out, { at: 0.28, from: 120, to: 60, time: 0.16, gain: 0.9, rise: 0.01 });
    return finish(drive(out, 1.4), 0.75);
  },
  stamp(rng) {
    const out = sheet(1.2);
    tone(out, { from: 96, to: 27, time: 0.7, gain: 1.6, bend: 0.4, rise: 0.004 });
    hiss(out, rng, { from: 900, to: 120, time: 0.4, gain: 1.1, width: 0.7, curve: 2.4, rise: 0.004 });
    crackle(out, rng, { time: 0.9, rate: 70, rateTo: 12, pitch: [300, 1700], gain: 0.5, length: 0.02, grit: 0.6 });
    return finish(street(drive(out, 2), 0.3, 0.7), 0.95);
  },
  tyreRoll(rng) {
    const out = sheet(0.9);
    hiss(out, rng, { from: 260, to: 420, time: 0.88, gain: 1.1, width: 0.4, rise: 0.1, curve: 0.9, beats: 13 });
    tone(out, { from: 64, to: 88, time: 0.86, gain: 0.7, rise: 0.1, curve: 0.9, wobble: [13, 0.12] });
    return finish(dull(out, 2200), 0.75);
  },
  bigTyre(rng) {
    const out = sheet(0.8);
    hiss(out, rng, { from: 140, to: 210, time: 0.78, gain: 1.3, width: 0.5, rise: 0.08, curve: 0.8, beats: 9 });
    tone(out, { from: 41, to: 52, time: 0.78, wave: 'saw', gain: 0.8, rise: 0.08, curve: 0.8, wobble: [18, 0.1] });
    crackle(out, rng, { time: 0.7, rate: 44, pitch: [240, 1300], gain: 0.6, length: 0.03, grit: 0.7 });
    return finish(dull(drive(out, 2.2), 2600), 0.85);
  },
  stone(rng) {
    const out = sheet(0.5);
    ring(out, { modes: SLAB });
    tone(out, { from: 150, to: 58, time: 0.14, gain: 1, rise: 0.004 });
    hiss(out, rng, { from: 2400, to: 500, time: 0.12, gain: 1, width: 0.6, curve: 3, rise: 0.002 });
    crackle(out, rng, { time: 0.4, rate: 60, rateTo: 14, pitch: [700, 2600], gain: 0.35, length: 0.012, grit: 0.7 });
    return finish(out, 0.85);
  },
  chuckle(rng) {
    const out = sheet(1.5);
    for (let i = 0; i < 5; i++) {
      const at = 0.04 + i * 0.25;
      for (const [k, gain] of [[1, 1], [2, 0.6], [3, 0.4], [5, 0.2]]) {
        tone(out, { at, from: (92 - i * 5) * k, to: (66 - i * 3) * k, time: 0.2, wave: 'saw',
          gain: gain * (1 - i * 0.1),
          rise: 0.12, curve: 0.9, wobble: [31, 0.08] });
      }
      hiss(out, rng, { at, from: 620, to: 380, time: 0.17, gain: 0.5, width: 0.4, rise: 0.1 });
    }
    return finish(street(dull(drive(out, 2), 1700), 0.3, 0.6), 0.85);
  },
};
