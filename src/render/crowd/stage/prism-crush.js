// Prism Crush: rehearsed until it looks like fun, and then until it is.
import { BODY, HEAD, L, R, hand, step, tool } from '../pose.js';
import { brace, mix, round, sway } from '../moves.js';
import { TAU, akimbo } from '../jobs/common.js';
import { busk, during, groove, hit, neck, salutes, sings, slung, swings } from './common.js';
import { dance } from './phrases.js';

const headset = (p) => tool(p, 'prism-headset', HEAD, 0, 0, 0, 0, 0.13, 0.015);

/** Arms that go from one shape to the next and stop dead in it: four shapes, two beats each. */
const SHAPES = [[0.52, 1.42, 0.14, -0.14, 1.5, 0.3], [0.16, 1.84, 0.12, -0.5, 1.2, 0.16], [0.14, 1.3, 0.34, -0.52, 1.42,
  0.14], [0.5, 1.2, 0.16, -0.16, 1.84, 0.12]];
function pops(p, beat, side = 1) {
  const n = Math.floor(beat / 2);
  const [from, to] = [SHAPES[(n + 3) % 4], SHAPES[n % 4]];
  const u = Math.min(1, (beat / 2 - n) / 0.22);
  const at = (i) => mix(from[i], to[i], u * u * (3 - 2 * u));
  const jolt = Math.exp(-((beat / 2 - n) * 9)) * 0.02;
  hand(p, side > 0 ? L : R, side * at(0), at(1) - p.drop + jolt, at(2), 0.4);
  hand(p, side > 0 ? R : L, side * at(3), at(4) - p.drop - jolt, at(5), 0.4);
}

export const PRISM_CRUSH = {
  // Two fingers, one heart, every camera.
  'mu-prism-mio': {
    stage(p, q) {
      const { reach, up, arc, ahead } = dance(p, q);
      const heart = during(q, 13.5, 16);
      sings(p, 'prism-mic', { away: during(q, 6, 8) * 0.5 });
      hand(p, L, mix(reach, 0.2, heart), mix(up + arc, 1.62, heart) - p.drop * 0.6, mix(ahead, 0.4, heart), 0.45);
      if (heart > 0.5) tool(p, 'prism-heart', L, 0, 0, 0, -0.04, 0.2 + swings(q, 1, 0, 0.04), 0.1).size = heart * 0.8;
      p.rise += hit(q) * 0.03;
      salutes(p, q);
    },
    work(p, t) {
      // The same eight counts, again, from the top.
      const q = busk(t, 116, ['glide', 'snap', 'mirror', 'turn']);
      const { reach, up, arc, ahead } = dance(p, q);
      p.aside *= 0.5;
      sings(p, 'prism-mic');
      hand(p, L, reach, up + arc, ahead, 0.45);
    },
    walk(p, t, beat) {
      hand(p, R, -0.2, 1.1, 0.24);
      tool(p, 'prism-mic', R, 0.2);
      hand(p, L, 0.42, 1.56 + sway(t, 0.7) * 0.05, 0.16, 0.3);
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.05, tilt: sway(t, 1.4) * 0.12,
        sway: Math.cos(beat) * 0.06 });
    },
  },
  // Plays the solo with one hand to have the other one free for the crowd.
  'mu-prism-aza': {
    stage(p, q) {
      groove(p, q, -1, 0.5);
      const [solo, up] = [during(q, 8, 13), during(q, 13, 16)];
      const run = swings(q, 2);
      neck(p, 'prism-keytar', { at: [-0.1, 1.06, 0.29], up: 0.36 + solo * 0.36 + up * 0.2, far: 0.5,
        along: -0.12 + run * 0.12, pick: 0.03 + hit(q, 0.5) * 0.02 });
      if (up > 0.4) hand(p, R, -0.34, 1.86 + hit(q) * 0.06, 0.16, 0.3);
      Object.assign(p, { nod: 0.1 + hit(q) * 0.14 - solo * 0.24, lean: p.lean - 0.16 * solo });
      p.sway += swings(q, 2) * 0.06;
    },
    work(p, t) {
      const q = busk(t, 104, ['cruise', 'sway', 'cruise', 'sway']);
      groove(p, q, 1, 0.45);
      const run = swings(q, 3) * swings(q, 0.5, 0.7, 1);
      neck(p, 'prism-keytar', { at: [-0.1, 1.06, 0.29], up: 0.4, far: 0.5, along: -0.12 + run * 0.13,
        pick: 0.03 + hit(q, 0.5) * 0.02 });
      Object.assign(p, { nod: 0.24 - during(q, 9, 14) * 0.3, tilt: swings(q, 4) * 0.08 });
    },
    walk(p, t, beat) {
      slung(p, 'prism-keytar');
      akimbo(p, R);
      Object.assign(p, { sway: Math.cos(beat) * 0.09, twist: Math.sin(beat) * 0.12, nod: -0.05 });
    },
  },
  // Counts everybody in, and out, and does the difficult part in between.
  'mu-prism-lux': {
    stage(p, q) {
      const { reach, up, arc, ahead } = dance(p, q, 1);
      headset(p);
      if (q.beat % 16 < 8) {
        for (const [i, k] of [[L, 1], [R, -1]]) hand(p, i, k * (reach + 0.06), up + k * arc, ahead + 0.05, 0.47);
      } else pops(p, q.beat % 8);
      p.drop += hit(q) * 0.05;
      p.nod += hit(q, 2) * 0.12;
      salutes(p, q);
      salutes(p, q, R);
    },
    work(p, t) {
      // Pops, locks, one wave from hand to hand, and round on the ball of a foot.
      const beat = ((t * 108) / 60) % 16;
      const [spin, wave] = [Math.min(1, Math.max(0, beat - 14)), Math.min(1, Math.max(0, (beat - 8) / 5))];
      brace(p, 0.07 + Math.abs(Math.sin(beat * Math.PI)) * 0.05, 0.1, 0.03);
      headset(p);
      if (beat < 8 || beat > 14) pops(p, beat, beat > 14 ? -1 : 1);
      else {
        const at = (from) => Math.exp(-(((wave * 1.4 - from) / 0.14) ** 2)) * 0.26;
        hand(p, R, -0.6, 1.36 + at(0.1), 0.12, 0.3 + at(0.3) * 2);
        hand(p, L, 0.6, 1.36 + at(1.3), 0.12, 0.3 + at(1.05) * 2);
        p.sway = Math.sin(wave * Math.PI * 2) * 0.12;
        p.rise = at(0.7) * 0.1;
      }
      p.turn = spin * spin * (3 - 2 * spin) * TAU;
      step(p, R, -0.1, 0.1 * Math.sin(spin * Math.PI), -0.03);
      Object.assign(p, { nod: 0.08, look: sway(t, 4.4) * 0.3 });
    },
    walk(p, t, beat) {
      headset(p);
      const u = round(t, 1.1);
      hand(p, L, 0.38, 1.16 + Math.sin(beat) * 0.12, 0.24, 0.3);
      hand(p, R, -0.38, 1.16 - Math.sin(beat) * 0.12, 0.24, 0.3);
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.04, nod: 0.06 + Math.sin(u * TAU) * 0.09, twist:
        Math.sin(beat) * 0.16 });
    },
  },
};