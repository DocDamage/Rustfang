// Short signals for the player, and the loops that run for as long as something does.
import { crackle, drive, dull, endless, finish, hiss, ring, sheet, street, tone } from '../synth/kit.js';

/** A rough brass stab, one note after another. */
function stab(notes, gap, long) {
  const out = sheet(notes.length * gap + long + 0.1);
  notes.forEach((hz, i) => {
    const time = i === notes.length - 1 ? long : gap * 1.3;
    tone(out, { at: i * gap, from: hz, time, wave: 'saw', gain: 0.7, rise: 0.03, curve: 1.6, detune: 0.007 });
    tone(out, { at: i * gap, from: hz / 2, time, wave: 'square', gain: 0.4, rise: 0.03, curve: 1.6 });
  });
  return finish(street(dull(drive(out, 1.8), 2600), 0.3, 0.6), 0.8);
}

export const CUES = {
  tune(rng) {
    const out = sheet(0.14);
    hiss(out, rng, { from: 4200, to: 950, time: 0.13, gain: 0.68, width: 0.46, curve: 1.8 });
    ring(out, { modes: [[1730, 0.13, 0.06]] });
    return finish(out, 0.56);
  },
  tick(rng) {
    const out = sheet(0.07);
    ring(out, { modes: [[1050, 0.7, 0.05]] });
    hiss(out, rng, { from: 2400, time: 0.012, gain: 0.5 });
    return finish(out, 0.4);
  },
  /** A rubber stamp on paper. */
  stamp(rng) {
    const out = sheet(0.3);
    tone(out, { from: 210, to: 62, time: 0.13, gain: 1.1, bend: 0.5, rise: 0.01 });
    hiss(out, rng, { from: 1500, to: 420, time: 0.07, gain: 0.8, curve: 3 });
    return finish(out, 0.75);
  },
  page(rng) {
    const out = sheet(0.24);
    hiss(out, rng, { from: 2600, to: 5200, time: 0.22, gain: 1, width: 0.6, rise: 0.35 });
    return finish(out, 0.35);
  },
  perfect() {
    const out = sheet(0.55);
    ring(out, { modes: [[880, 0.8, 0.4], [1320, 0.6, 0.35]] });
    ring(out, { at: 0.06, modes: [[1320, 0.8, 0.45], [1980, 0.5, 0.35], [2640, 0.3, 0.2]] });
    return finish(out, 0.6);
  },
  rage(rng) {
    const out = sheet(1.1);
    tone(out, { from: 73, to: 220, time: 0.75, wave: 'saw', gain: 0.8, rise: 0.7, curve: 1, bend: 1.6, detune: 0.012 });
    hiss(out, rng, { from: 400, to: 3600, time: 0.75, gain: 0.5, width: 0.3, rise: 0.8, bend: 2 });
    ring(out, { at: 0.72, modes: [[220, 1, 0.35], [330, 0.8, 0.3], [660, 0.5, 0.2]] });
    return finish(dull(drive(out, 1.6), 3800), 0.7);
  },
  denied() {
    const out = sheet(0.26);
    tone(out, { from: 150, time: 0.1, wave: 'square', gain: 0.6, curve: 0.6 });
    tone(out, { at: 0.12, from: 118, time: 0.12, wave: 'square', gain: 0.6, curve: 0.8 });
    return finish(dull(out, 1300), 0.45);
  },
  win: () => stab([146.8, 146.8, 220, 293.7], 0.16, 1),
  lose: () => stab([174.6, 164.8, 138.6, 110], 0.24, 1.2),
  /** An old man talking to himself behind glass: a buzz whose vowel keeps changing, and no words in it. */
  mutter(rng) {
    const out = sheet(1.05);
    let at = 0;
    while (at < 0.8) {
      const long = rng.range(0.07, 0.17);
      const hz = rng.range(96, 138);
      tone(out, { at, from: hz, to: hz * rng.range(0.82, 1.08), time: long, wave: 'saw', gain: 0.5, rise: 0.25,
        curve: 1 });
      ring(out, { at, modes: [[rng.pick([310, 430, 560]), 0.16, long * 0.7],
        [rng.pick([880, 1150, 1700]), 0.07, long * 0.5]] });
      at += long + (rng.next() < 0.25 ? 0.1 : 0.015);
    }
    return finish(dull(out, 950), 0.6);
  },
  /** Paper instead of blood. */
  confetti(rng) {
    const out = sheet(0.6);
    tone(out, { from: 520, to: 160, time: 0.07, gain: 1, rise: 0.02 });
    hiss(out, rng, { from: 3400, to: 1200, time: 0.05, gain: 1, curve: 3 });
    crackle(out, rng, { at: 0.05, time: 0.5, rate: 60, rateTo: 15, pitch: [2600, 6200], gain: 0.2, length: 0.012 });
    return finish(out, 0.65);
  },
  jetLoop(rng) {
    const out = sheet(2.5);
    hiss(out, rng, { from: 560, time: 2.5, gain: 1, width: 0.7, rise: 0.001, curve: 0 });
    hiss(out, rng, { from: 120, time: 2.5, gain: 1.4, width: 0.5, rise: 0.001, curve: 0 });
    return endless(drive(out, 1.6), 0.5, 0.7);
  },
  hoverLoop(rng) {
    const out = sheet(2.5);
    tone(out, { from: 98, time: 2.5, wave: 'saw', gain: 0.5, rise: 0.001, curve: 0, wobble: [7, 0.02], detune: 0.01 });
    hiss(out, rng, { from: 880, time: 2.5, gain: 0.7, width: 0.35, rise: 0.001, curve: 0, beats: 22 });
    return endless(dull(out, 2600), 0.5, 0.6);
  },
  grindLoop(rng) {
    const out = sheet(2.5);
    hiss(out, rng, { from: 2700, time: 2.5, gain: 1, width: 0.16, rise: 0.001, curve: 0, beats: 31 });
    hiss(out, rng, { from: 4600, time: 2.5, gain: 0.6, width: 0.12, rise: 0.001, curve: 0 });
    return endless(out, 0.5, 0.55);
  },
  windLoop(rng) {
    const out = sheet(3.5);
    hiss(out, rng, { from: 460, time: 3.5, gain: 1, width: 0.3, rise: 0.001, curve: 0, beats: 0.8 });
    return endless(out, 0.8, 0.6);
  },
  rollLoop(rng) {
    const out = sheet(2.5);
    crackle(out, rng, { time: 2.4, rate: 60, pitch: [70, 420], gain: 0.8, length: 0.07 });
    hiss(out, rng, { from: 95, time: 2.5, gain: 2, width: 0.5, rise: 0.001, curve: 0, beats: 6 });
    return endless(drive(out, 1.5), 0.5, 0.75);
  },
  /** Light rain on asphalt, with the odd fat drop. */
  rainLoop(rng) {
    const out = sheet(5);
    hiss(out, rng, { from: 5600, time: 5, gain: 0.45, width: 1.2, rise: 0.001, curve: 0 });
    hiss(out, rng, { from: 1700, time: 5, gain: 0.2, width: 0.9, rise: 0.001, curve: 0 });
    for (let i = 0; i < 190; i++) {
      const hz = rng.range(1300, 4600);
      tone(out, { at: rng.next() * 4.9, from: hz, to: hz * 1.4, time: 0.02, gain: 0.28 * rng.next() ** 2, rise: 0.1 });
    }
    return endless(out, 0.8, 0.5);
  },
};
