// Leather, iron, wood and a crowd.
import { drive, dull, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

/** A ball hitting something: a low knock with the air inside it ringing. */
function knock(rng, { hz, long, ring: air, skin, peak }) {
  const out = sheet(long + 0.05);
  tone(out, { from: hz * 1.5, to: hz, time: long, gain: 1, bend: 0.4, rise: 0.008, curve: 3 });
  ring(out, { modes: [[air, 0.34, long * 0.9], [air * 1.61, 0.16, long * 0.6]] });
  hiss(out, rng, { from: skin, to: skin * 0.4, time: 0.03, gain: 0.7, curve: 3 });
  return finish(out, peak);
}

export const SPORTS = {
  ballBounce: (rng) => knock(rng, { hz: 92, long: 0.17, ring: 330, skin: 1500, peak: 0.8 }),
  ballCatch: (rng) => knock(rng, { hz: 150, long: 0.07, ring: 240, skin: 2100, peak: 0.6 }),
  ballRim(rng) {
    const out = sheet(0.75);
    ring(out, { modes: [[418, 0.9, 0.55], [733, 0.6, 0.42], [1187, 0.42, 0.3], [1960, 0.2, 0.17]] });
    tone(out, { from: 120, to: 80, time: 0.08, gain: 0.8 });
    hiss(out, rng, { from: 2600, time: 0.02, gain: 0.5 });
    return finish(out, 0.7);
  },
  ballSwish(rng) {
    const out = sheet(0.42);
    hiss(out, rng, { from: 2300, to: 5600, time: 0.16, gain: 1, width: 0.7, rise: 0.25, curve: 1.6 });
    hiss(out, rng, { at: 0.1, from: 4200, to: 1500, time: 0.28, gain: 0.7, width: 0.6, rise: 0.12, beats: 34 });
    return finish(out, 0.62);
  },
  whistle(rng) {
    const out = sheet(0.72);
    tone(out, { from: 2860, to: 2920, time: 0.6, gain: 0.8, rise: 0.04, curve: 0.5, wobble: [38, 0.05],
      detune: 0.021 });
    hiss(out, rng, { from: 3100, time: 0.6, gain: 0.45, width: 0.3, rise: 0.05, curve: 0.6, beats: 38 });
    return finish(street(out, 0.3, 0.6), 0.6);
  },
  /** A few hundred throats, up and slowly down. */
  crowdCheer(rng) {
    const out = sheet(3.1);
    for (const [hz, gain] of [[620, 1], [1050, 0.8], [1720, 0.45], [380, 0.7]]) {
      hiss(out, rng, { from: hz * 0.8, to: hz * 1.12, time: 2.9, gain, width: 0.34, rise: 0.16, curve: 1.5,
        beats: 5.3 });
    }
    for (let i = 0; i < 26; i++) {
      const hz = rng.range(260, 720), at = rng.range(0, 1.5);
      tone(out, { at, from: hz, to: hz * rng.range(0.9, 1.4), time: rng.range(0.5, 1.2), wave: 'saw', gain: 0.05,
        rise: 0.3, wobble: [5.5, 0.02] });
    }
    return finish(street(dull(out, 3400), 0.35, 0.9), 0.75);
  },
  grunt(rng) {
    const out = sheet(0.24);
    tone(out, { from: 172, to: 104, time: 0.2, wave: 'saw', gain: 0.8, rise: 0.12, curve: 1.8, wobble: [27, 0.03] });
    hiss(out, rng, { from: 900, to: 480, time: 0.2, gain: 0.7, rise: 0.12, width: 0.4 });
    return finish(dull(out, 1500), 0.5);
  },
  tackle(rng) {
    const out = sheet(0.42);
    tone(out, { from: 130, to: 44, time: 0.24, gain: 1.2, bend: 0.5, rise: 0.01 });
    hiss(out, rng, { from: 1900, to: 340, time: 0.13, gain: 1, curve: 2.4 });
    ring(out, { at: 0.012, modes: [[540, 0.34, 0.08], [1240, 0.2, 0.05]] });
    return finish(drive(out, 1.7), 0.85);
  },
  /** Hickory meeting horsehide. */
  batCrack(rng) {
    const out = sheet(0.5);
    ring(out, { modes: [[1160, 1, 0.09], [1890, 0.7, 0.06], [2930, 0.45, 0.04], [520, 0.6, 0.12]] });
    hiss(out, rng, { from: 4400, to: 1600, time: 0.035, gain: 1.2, curve: 3 });
    return finish(street(drive(out, 1.5), 0.45, 0.7), 0.95);
  },
  ballKick(rng) {
    const out = sheet(0.32);
    tone(out, { from: 210, to: 62, time: 0.16, gain: 1.1, bend: 0.4, rise: 0.006, curve: 2.4 });
    ring(out, { modes: [[296, 0.4, 0.13], [470, 0.2, 0.09]] });
    hiss(out, rng, { from: 1300, to: 500, time: 0.04, gain: 0.8, curve: 3 });
    return finish(out, 0.85);
  },
  gloveSmack(rng) {
    const out = sheet(0.24);
    hiss(out, rng, { from: 2400, to: 700, time: 0.06, gain: 1.2, curve: 3 });
    tone(out, { from: 240, to: 120, time: 0.08, gain: 0.9, rise: 0.01 });
    return finish(street(out, 0.3, 0.4), 0.7);
  },
};
