// Curb Voltage: plugged into a lamp post, and the lamp post has never been so happy.
import { BODY, L, R, hand, step, tool } from '../pose.js';
import { brace, kneel, mix, round, sway } from '../moves.js';
import { LATER, TAU } from '../jobs/common.js';
import { beats, busk, during, groove, hit, neck, salutes, sings, slung, stays, swings } from './common.js';
import { seated } from './drums.js';

export const CURB_VOLTAGE = {
  // Gets higher off the ground as the evening goes on.
  'mu-curb-rush': {
    stage(p, q) {
      groove(p, q, 1, 0.5);
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      const [jump, make] = [during(q, 4, 11), during(q, 12, 16)];
      p.aside *= 1 - make;
      p.turn = mix(p.turn, 0.34, make);
      const up = Math.abs(Math.sin(q.beat * Math.PI));
      p.rise += up * 0.16 * jump;
      p.drop = 0.05 + (1 - up) * 0.1 * jump;
      stays(p, 'curb-rig', 0.52, 0.4);
      sings(p, 'curb-mic', { tilt: -0.3 });
      const pump = hit(q);
      hand(p, L, mix(0.36, 0.5 + swings(q, 1.5) * 0.08, make), mix(mix(1.24 + pump * 0.16, 1.68 + pump * 0.2,
        jump) - p.drop,
        1.07 + (1 - hit(q, 0.5)) * 0.1, make), mix(mix(0.5, 0.2, jump), 0.44, make), 0.35);
      Object.assign(p, { nod: 0.08 + pump * 0.18, look: mix(p.look, 0.4, make), lean: 0.12 });
      if (make < 0.3) salutes(p, q);
    },
    work(p, t) {
      // The drums are on the pavement, and are played with whichever foot is not busy.
      const q = busk(t, 104, ['cross', 'kick', 'cross', 'snap']);
      const beat = q.beat % 4;
      const stamp = Math.max(0, 1 - Math.abs(beat - 3) * 2.4);
      groove(p, q, 1, 0.4);
      p.aside = 0;
      p.turn *= 0.4;
      tool(p, 'curb-sampler', BODY, 0, 0, 0, -0.12, 0.02, 0.56);
      const shuffle = swings(q, 2);
      step(p, L, 0.05 + shuffle * 0.07, Math.max(0, shuffle) * 0.07, shuffle * 0.14);
      step(p, R, mix(-shuffle * 0.07, 0.0, stamp), mix(Math.max(0, -shuffle) * 0.07, 0.09 + 0.1 * Math.abs(beat - 3),
        stamp), mix(-shuffle * 0.14, 0.52, stamp));
      sings(p, 'curb-mic', { tilt: -0.3 });
      hand(p, L, 0.38 + shuffle * 0.1, 1.26 + hit(q) * 0.14, 0.42, 0.4);
      Object.assign(p, { nod: 0.1 + hit(q) * 0.14, lean: 0.12 - stamp * 0.2, look: swings(q, 8) * 0.3 });
    },
    walk(p, t, beat) {
      // From one hand to the other and back, without looking.
      const u = round(t, 1.3) * 2;
      const [k, way] = [Math.min(1, (u % 1) / 0.7), u < 1 ? 1 : -1];
      hand(p, L, 0.25, 1.1, 0.28, 0.2);
      hand(p, R, -0.25, 1.1, 0.28, 0.2);
      tool(p, 'curb-mic', BODY, 0, 0, way * k * TAU, way * mix(-0.25, 0.25, k), 1.12 + Math.sin(k * Math.PI) * 0.34,
        0.3);
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.05, sway: Math.cos(beat) * 0.1, nod: -0.04 });
    },
  },
  // One foot on the ground, one on the pedal, and the ponytail a danger to shipping.
  'mu-curb-jinx': {
    stage(p, q) {
      groove(p, q, -1, 0.4);
      if (Math.abs(p.turn) > 1) p.turn *= 0.4;
      const [thrash, solo] = [during(q, 2, 8), during(q, 9, 15)];
      p.aside *= 0.4;
      const stamp = hit(q, 8);
      const pedal = stays(p, 'curb-pedal', -0.14, 0.5);
      if (stamp > 0.1) step(p, R, 0.0, mix(0.02, 0.1, stamp), mix(-0.05, pedal.z - 0.1, stamp));
      p.drop += 0.06 + thrash * hit(q) * 0.08;
      neck(p, 'curb-guitar', { at: [-0.12, 0.96, 0.29], up: 0.34 + solo * 0.5 + swings(q, 4) * 0.08, far: 0.62
        - solo * swings(q, 1, 0, 0.2), pick: swings(q, 0.5) * 0.08 });
      Object.assign(p, { nod: mix(0.08 + hit(q) * 0.46 * thrash, -0.2, solo), lean: mix(0.22, -0.26, solo),
        tilt: swings(q,
        2) * 0.2 * thrash, sway: p.sway + swings(q, 2) * 0.08 });
    },
    work(p, t) {
      const q = busk(t, 120, ['snap', 'snap', 'snap', 'snap']);
      const tune = LATER(round(t, 15));
      brace(p, 0.07, 0.1, 0.08);
      tool(p, 'curb-pedal', BODY, 0, 0.2, 0, -0.2, 0, 0.56);
      if (tune > 0.02) kneel(p, tune);
      neck(p, 'curb-guitar', { at: [-0.12, 0.98, 0.29], up: 0.44, far: 0.62 - swings(q, 4, 0, 0.18) * (1 - tune),
        pick: swings(q, 0.5) * 0.08 });
      // It does not sound broken enough yet.
      if (tune > 0.02) between3(p, tune, [-0.2, 0.16, 0.52]);
      Object.assign(p, { nod: mix(0.1 + hit(q) * 0.3, 0.4, tune), lean: 0.12 + 0.3 * tune, tilt: swings(q, 2) * 0.12
        * (1 - tune), look: -0.1 * tune });
    },
    walk(p, t, beat) {
      slung(p, 'curb-guitar');
      hand(p, R, -0.24, 1.0, 0.2, 0.2);
      tool(p, 'curb-pedal', R, -1.2, 0, 0.3).size = 0.8;
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.04, sway: Math.cos(beat) * 0.08, tilt: sway(t,
        1.8) * 0.1 });
    },
  },
  // Big hands, small pads, no complaints from either.
  'mu-curb-brick': {
    stage(p, q, house) {
      seated(p, q, house, 'curb-kit', 'curb-stick');
      p.nod += hit(q) * 0.1;
      p.drop += hit(q, 2, 1) * 0.03;
    },
    work(p, t) {
      const q = busk(t, 96, ['snap', 'snap', 'snap', 'snap']);
      const roll = during(q, 12, 16);
      brace(p, 0.06, 0.12, 0.04);
      tool(p, 'curb-pad', BODY, 0.12, 0, 0, 0, 1.0 - p.drop, 0.42);
      const at = (side) => [side * (0.12 + swings(q, 3) * 0.03), 1.04 - p.drop, 0.42 + swings(q, 2) * 0.04];
      beats(p, 'curb-stick', L, hit(q, roll > 0.3 ? 0.25 : 1, 0.5), at(1), 0.34);
      beats(p, 'curb-stick', R, hit(q, roll > 0.3 ? 0.25 : 0.5, roll > 0.3 ? 0.125 : 0), at(-1), 0.34);
      Object.assign(p, { nod: 0.24 + hit(q) * 0.16 - roll * 0.14, sway: swings(q, 4) * 0.08, look: swings(q,
        16) * 0.3 });
    },
    walk(p, t, beat) {
      // Marches to it. There is no other way to walk to it.
      tool(p, 'curb-pad', BODY, 0.12, 0, 0, 0, 1.0, 0.42);
      const at = (side) => Math.max(0, Math.sin(beat * 2 + (side > 0 ? 0 : Math.PI))) ** 2;
      beats(p, 'curb-stick', L, at(1), [0.12, 1.04, 0.42], 0.34);
      beats(p, 'curb-stick', R, at(-1), [-0.12, 1.04, 0.42], 0.34);
      Object.assign(p, { sway: Math.cos(beat) * 0.08, nod: 0.1 });
    },
  },
};

/** The right hand off the strings and over to (`x`, `y`, `z`). */
function between3(p, k, [x, y, z]) {
  const from = p.hands[R];
  hand(p, R, mix(from.x, x, k), mix(from.y, y, k), mix(from.z, z, k), 0.2);
}
