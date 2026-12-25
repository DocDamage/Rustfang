// A city block letting go of the city, and the black water that takes it.
import { crackle, drive, dull, endless, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

export const WATER = {
  /** An old civil-defence horn: two rotors a little out of tune, winding up and down. */
  sirenLoop(rng) {
    const out = sheet(5.4);
    for (const [hz, gain] of [[262, 1], [327, 0.7]]) {
      for (let i = 0; i < 2; i++) {
        tone(out, { at: i * 2.45, from: hz * 0.72, to: hz * 1.5, time: 1.5, wave: 'saw', gain: gain * 0.6, rise: 0.4,
          curve: 0.4, bend: 0.6, detune: 0.012 });
        tone(out, { at: i * 2.45 + 1.15, from: hz * 1.5, to: hz * 0.72, time: 1.5, wave: 'saw', gain: gain * 0.6,
          rise: 0.3, curve: 0.5, bend: 1.4, detune: 0.012 });
      }
    }
    dull(drive(out, 1.6), 1900);
    hiss(out, rng, { from: 700, to: 900, time: 5.4, gain: 0.12, width: 0.4, rise: 0.4, curve: 0.5 });
    return endless(street(out, 0.35, 0.9), 0.6, 0.75);
  },
  /** Everything under the street giving way at once, for as long as it takes. */
  sinkLoop(rng) {
    const out = sheet(3.6);
    hiss(out, rng, { from: 70, to: 90, time: 3.6, gain: 3, width: 0.9, rise: 0.3, curve: 0.4, low: true });
    hiss(out, rng, { from: 420, to: 620, time: 3.6, gain: 0.9, width: 0.6, rise: 0.4, curve: 0.4 });
    crackle(out, rng, { time: 3.5, rate: 46, pitch: [120, 900], gain: 0.5, length: 0.07 });
    return endless(drive(out, 1.6), 0.6, 0.8);
  },
  blockFall(rng) {
    const out = sheet(5.8);
    tone(out, { from: 74, to: 24, time: 1.6, gain: 1.7, bend: 0.4, rise: 0.004 });
    tone(out, { from: 58, to: 31, time: 5.6, wave: 'saw', gain: 0.7, rise: 0.1, curve: 0.9, wobble: [1.1, 0.12] });
    crackle(out, rng, { time: 1.4, rate: 190, rateTo: 60, pitch: [130, 1500], gain: 0.9, length: 0.06 });
    hiss(out, rng, { at: 1.4, from: 260, to: 1500, time: 4.3, gain: 1.1, width: 0.9, rise: 0.3, curve: 1.2 });
    for (let i = 0; i < 5; i++) {
      ring(out, { at: 0.3 + i * 0.62, modes: [[83 + i * 9, 0.8, 0.9], [201, 0.5, 0.5]], gain: rng.range(0.4, 0.9) });
    }
    return finish(street(drive(out, 1.9), 0.45, 1.5), 0.95);
  },
  splash(rng) {
    const out = sheet(2.4);
    tone(out, { from: 120, to: 34, time: 0.4, gain: 1.3, bend: 0.5, rise: 0.01 });
    hiss(out, rng, { from: 480, to: 2600, time: 0.9, gain: 1.4, width: 1, rise: 0.05, curve: 1.8 });
    hiss(out, rng, { at: 0.5, from: 2400, to: 900, time: 1.7, gain: 0.8, width: 0.8, rise: 0.15, curve: 1.6 });
    for (let i = 0; i < 16; i++) { // bubbles
      const hz = rng.range(160, 420);
      tone(out, { at: 0.7 + i * 0.09 + rng.next() * 0.05, from: hz, to: hz * 1.8, time: 0.08, gain: 0.35, rise: 0.2 });
    }
    return finish(street(out, 0.25, 0.7), 0.9);
  },
  lampPop(rng) {
    const out = sheet(0.6);
    hiss(out, rng, { from: 5200, to: 900, time: 0.07, gain: 1.4, curve: 3, rise: 0.004 });
    crackle(out, rng, { at: 0.03, time: 0.5, rate: 120, rateTo: 10, pitch: [2600, 7600], gain: 0.5, length: 0.02 });
    tone(out, { at: 0.02, from: 118, to: 96, time: 0.4, wave: 'saw', gain: 0.35, wobble: [50, 0.2] });
    return finish(out, 0.8);
  },
};
