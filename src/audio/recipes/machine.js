// The machines themselves: servos, locks, footsteps, roars.
import { crackle, drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

const IRON = [[186, 1, 0.5], [421, 0.7, 0.36], [733, 0.5, 0.28], [1190, 0.42, 0.2], [2210, 0.3, 0.13],
  [3570, 0.2, 0.08]];

/** A motor winding from one speed to another. */
function servo(rng, time, from, to) {
  const out = sheet(time);
  tone(out, { from, to, time, wave: 'saw', gain: 0.32, rise: 0.12, curve: 0.8, bend: 0.7, detune: 0.012 });
  tone(out, { from: from * 3.02, to: to * 3.02, time, gain: 0.26, rise: 0.12, curve: 0.8, bend: 0.7 });
  hiss(out, rng, { from: from * 8, to: to * 8, time, gain: 0.2, width: 0.3, rise: 0.15, curve: 1 });
  return finish(dull(out, 5200), 0.7);
}

function step(rng, pitch) {
  const out = sheet(0.42);
  tone(out, { from: 118 * pitch, to: 42 * pitch, time: 0.16, gain: 1.1, bend: 0.5, curve: 2.4, rise: 0.01 });
  ring(out, { modes: IRON, gain: 0.2, pitch: 0.8 * pitch });
  hiss(out, rng, { from: 900, to: 300, time: 0.09, gain: 0.5, curve: 3 });
  crackle(out, rng, { at: 0.03, time: 0.16, rate: 60, rateTo: 15, pitch: [700, 2600], gain: 0.14 });
  return finish(out, 0.8);
}

export const MACHINE = {
  servoUp: (rng) => servo(rng, 0.34, 130, 330),
  servoDown: (rng) => servo(rng, 0.3, 300, 120),
  servoShort: (rng) => servo(rng, 0.16, 190, 270),
  step1: (rng) => step(rng, 1),
  step2: (rng) => step(rng, 0.92),
  step3: (rng) => step(rng, 1.09),
  /** Every part snapping home at once. */
  lock(rng) {
    const out = sheet(0.7);
    for (const [at, gain] of [[0, 0.35], [0.035, 0.5], [0.075, 1]]) {
      ring(out, { at, modes: IRON, gain: gain * 0.7, pitch: 1.12 - at });
      hiss(out, rng, { at, from: 3400, to: 900, time: 0.05, gain, curve: 3 });
    }
    tone(out, { at: 0.075, from: 150, to: 40, time: 0.26, gain: 1.3, bend: 0.5, rise: 0.01 });
    return finish(street(drive(out, 1.6), 0.3, 0.5));
  },
  /** Plates unfolding one after another. */
  ratchet(rng) {
    const out = sheet(0.32);
    for (let i = 0; i < 7; i++) {
      const at = i * 0.036 + rng.next() * 0.006;
      ring(out, { at, modes: [[1500 + i * 130, 0.5, 0.05], [2900 + i * 170, 0.35, 0.03]], gain: 0.6 + i * 0.06 });
      hiss(out, rng, { at, from: 4200, time: 0.016, gain: 0.6, curve: 3 });
    }
    return finish(out, 0.7);
  },
  rattle(rng) {
    const out = sheet(0.85);
    for (let i = 0; i < 13; i++) {
      const at = 0.02 + i * 0.056;
      ring(out, { at, modes: IRON, gain: 0.22 * (1 - i / 16), pitch: rng.range(1.2, 2) });
    }
    crackle(out, rng, { time: 0.8, rate: 80, rateTo: 25, pitch: [500, 2800], gain: 0.4 });
    return finish(out, 0.7);
  },
  /** An engine note forced through a throat. */
  roar(rng) {
    const time = 1.25;
    const out = sheet(time + 0.25);
    const wobble = [27, 0.09];
    tone(out, { from: 58, to: 92, time, wave: 'saw', gain: 0.8, rise: 0.1, curve: 1.1, bend: 0.35, wobble,
      detune: 0.02 });
    tone(out, { from: 88, to: 137, time, wave: 'saw', gain: 0.5, rise: 0.14, curve: 1.2, bend: 0.35, wobble });
    tone(out, { from: 29, to: 46, time, wave: 'square', gain: 0.5, rise: 0.08, curve: 1, wobble });
    drive(out, 2.4);
    const throat = out.slice();
    dull(throat, 420);
    dull(out, 1500);
    for (let i = 0; i < out.length; i++) out[i] = out[i] * 0.7 + throat[i] * 0.9;
    hiss(out, rng, { from: 700, to: 1500, time, gain: 0.45, width: 0.25, rise: 0.15, curve: 1.3, beats: 27 });
    return finish(street(drive(out, 1.5), 0.45, 0.8));
  },
  /** Heh. Heh. Heh. */
  chuckle(rng) {
    const out = sheet(0.95);
    [[0, 82, 1], [0.2, 76, 0.9], [0.39, 70, 0.8], [0.58, 62, 0.75]].forEach(([at, hz, gain]) => {
      tone(out, { at, from: hz * 1.2, to: hz, time: 0.15, wave: 'saw', gain, rise: 0.12, curve: 1.4, detune: 0.03 });
      hiss(out, rng, { at, from: 620, to: 430, time: 0.13, gain: gain * 0.6, width: 0.22, rise: 0.15 });
    });
    return finish(street(dull(drive(out, 2.2), 1700), 0.25, 0.5), 0.8);
  },
  knuckles(rng) {
    const out = sheet(0.4);
    ring(out, { modes: IRON, gain: 0.8, pitch: 1.5 });
    hiss(out, rng, { from: 2600, to: 800, time: 0.05, gain: 0.8, curve: 3 });
    return finish(out, 0.75);
  },
  /** Two machines leaning on each other with everything they have. */
  strain(rng) {
    const out = sheet(0.9);
    tone(out, { from: 210, to: 268, time: 0.88, wave: 'saw', gain: 0.4, rise: 0.2, curve: 0.8, wobble: [31, 0.05],
      detune: 0.021 });
    tone(out, { from: 64, to: 80, time: 0.88, wave: 'square', gain: 0.4, rise: 0.2, curve: 0.8, wobble: [13, 0.06] });
    hiss(out, rng, { from: 1900, to: 2600, time: 0.88, gain: 0.3, width: 0.12, rise: 0.3, curve: 1, beats: 23 });
    return finish(dull(drive(out, 1.8), 3400), 0.75);
  },
  steam(rng) {
    const out = sheet(0.9);
    hiss(out, rng, { from: 5200, to: 2600, time: 0.88, gain: 1, width: 0.9, rise: 0.04, curve: 1.6 });
    return finish(out, 0.55);
  },
};
