// Sugar Circuit: more hair than some countries, and every hand in the air for all of it.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, TAU, akimbo } from '../jobs/common.js';
import { beats, busk, during, groove, hit, neck, salutes, slung, stand, swings } from './common.js';
import { seated, twirls } from './drums.js';

export const SUGAR_CIRCUIT = {
  // The solo is played behind the head. It is not a better solo for it, but nobody has ever asked for the other one.
  'mu-sugar-kip': {
    stage(p, q) {
      groove(p, q, 1, 0.45);
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      const [high, point] = [during(q, 7, 12), during(q, 13, 16)];
      p.aside *= 0.3;
      stand(p, 'sugar-stand', 0.48);
      if (high > 0.5) {
        const k = (high - 0.5) * 2;
        neck(p, 'sugar-guitar', { at: [-0.1, 1.55 + 0.17 * k, -0.15], up: 0.12, far: 0.5 - swings(q, 1, 0, 0.12),
          pick: swings(q, 0.5) * 0.04 });
        for (const side of [L, R]) p.hands[side].out = 0.9;
      } else {
        neck(p, 'sugar-guitar', { up: 0.44 + swings(q, 4) * 0.12 + high * 0.8, far: 0.62, pick: swings(q,
          0.5) * 0.07 });
      }
      if (point > 0.05) {
        const from = p.hands[R];
        hand(p, R, mix(from.x, -0.42, point), mix(from.y, 1.8 + hit(q) * 0.06, point), mix(from.z, 0.34, point), 0.3);
      }
      const hips = swings(q, 2);
      Object.assign(p, { nod: mix(-0.04, 0.16, high) - point * 0.14, lean: -0.08 - 0.12 * point, sway: hips * 0.12,
        tilt: hips * -0.12, shift: hit(q, 2) * 0.06 });
      salutes(p, q, R);
    },
    work(p, t) {
      // Sends it all the way round on the strap, and is as surprised as anybody when it comes back.
      const q = busk(t, 116, ['sway', 'snap', 'sway', 'snap']);
      const u = round(t, 9);
      const spin = Math.min(1, Math.max(0, (u - 0.78) / 0.13));
      groove(p, q, 1, 0.4);
      p.aside = 0;
      p.turn = 0;
      if (spin > 0 && spin < 1) {
        const a = spin * TAU;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        along(p, 'sugar-guitar', -0.1 * c - 0.34 * s, 1.04, 0.3 * c - 0.02, 0.24 * c - 0.34 * s, 1.24,
          0.32 * c - 0.34 * s,
          a);
        hand(p, L, 0.5, 1.5, 0.1, 0.5);
        hand(p, R, -0.5, 1.5, 0.1, 0.5);
      } else neck(p, 'sugar-guitar', { up: 0.46 + swings(q, 4) * 0.1, far: 0.62 - swings(q, 2, 0, 0.12), pick: swings(q,
        0.5) * 0.07 });
      const hips = swings(q, 2);
      Object.assign(p, { nod: -0.06 + hit(q) * 0.12, lean: -0.1, sway: hips * 0.12, tilt: hips * -0.14, look: swings(q,
        8)
        * 0.3 });
    },
    walk(p, t, beat) {
      slung(p, 'sugar-guitar');
      const shoot = Math.max(0, sway(t, 1.6)) ** 0.5;
      hand(p, R, -0.3, 1.22 + shoot * 0.14, 0.24 + shoot * 0.3, 0.3);
      akimbo(p, L);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.14, nod: -0.08, tilt: sway(t,
        3.2) * 0.1 });
    },
  },
  // Up with the neck, down with the neck, and a look for the third row.
  'mu-sugar-rio': {
    stage(p, q) {
      groove(p, q, -1, 0.4);
      if (Math.abs(p.turn) > 1) p.turn *= 0.35;
      const [dip, back] = [swings(q, 4), during(q, 10, 15)];
      p.aside *= 0.6;
      p.drop += 0.05 + back * 0.1;
      neck(p, 'sugar-bass', { at: [-0.14, 0.95, 0.28], up: 0.5 + dip * 0.26 + back * 0.3, far: 0.74, pick: hit(q,
        0.5) * 0.05
        - 0.02 });
      const hips = swings(q, 2);
      Object.assign(p, { sway: hips * 0.14, tilt: hips * -0.14, lean: mix(0.04, -0.34, back), nod: mix(0.02, -0.2, back)
        + hit(q) * 0.14, shift: hit(q) * 0.05 + back * 0.08 });
    },
    work(p, t) {
      const q = busk(t, 108, ['cruise', 'sway', 'cruise', 'sway']);
      const toss = LATER(round(t, 7));
      brace(p, 0.05, 0.1, 0.06);
      neck(p, 'sugar-bass', { at: [-0.14, 0.96, 0.28], up: 0.42 + swings(q, 4) * 0.14, far: 0.76 - swings(q, 8, 0,
        0.16),
        pick: hit(q, 0.5) * 0.05 - 0.02 });
      // The hair has to go somewhere every so often.
      const flick = Math.sin(toss * Math.PI);
      Object.assign(p, { sway: swings(q, 2) * 0.12, nod: 0.08 + flick * 0.3 - toss * 0.26, tilt: swings(q, 2) * -0.1
        + flick * 0.3, look: swings(q, 16) * 0.35 });
    },
    walk(p, t, beat) {
      slung(p, 'sugar-bass', 0.94);
      const brush = FIRST(round(t, 5));
      hand(p, R, mix(-0.32, -0.13, brush), mix(0.96, 1.72, brush), mix(0.1, 0.02, brush), 0.6);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.1, nod: -0.12 * brush,
        tilt: -0.14 * brush });
    },
  },
  // Every stick that goes up comes down. Which hand it comes down in is part of the show.
  'mu-sugar-tizzy': {
    stage(p, q, house) {
      seated(p, q, house, 'sugar-kit', 'sugar-stick');
      const toss = q.beat % 8 - 2;
      if (toss > 0 && toss < 2) {
        const k = toss / 2;
        twirls(p, 'sugar-stick', R, 0, [0.34, 1.5, 0.24]);
        Object.assign(p.tools[p.count - 1], { by: BODY, x: -0.34, y: 1.56 - p.drop + Math.sin(k * Math.PI) * 0.75,
          z: 0.26,
          rz: k * TAU * 3 });
        p.nod = -0.3 * Math.sin(k * Math.PI);
      }
      Object.assign(p, { tilt: swings(q, 2) * 0.16, sway: swings(q, 2) * 0.1 });
    },
    work(p, t) {
      const q = busk(t, 124, ['snap', 'snap', 'snap', 'snap']);
      const show = during(q, 12, 16);
      brace(p, 0.2, 0.18, 0.04);
      p.lean = 0.3;
      tool(p, 'sugar-case', BODY, 0, 0, 0, 0, 0, 0.6).size = 1.3;
      beats(p, 'sugar-stick', L, hit(q, 1, 0.5), [0.16, 0.58, 0.56], 0.3);
      beats(p, 'sugar-stick', R, hit(q, 0.5), [-0.16, 0.58, 0.56], 0.3);
      if (show > 0.3) twirls(p, 'sugar-stick', q.beat % 2 < 1 ? L : R, q.beat * TAU * 2, [0.44, 1.7, 0.2]);
      Object.assign(p, { nod: 0.2 + hit(q) * 0.2 - show * 0.36, lean: 0.3 - show * 0.24, tilt: swings(q, 2) * 0.16,
        twist: swings(q, 4) * 0.1 });
    },
    walk(p, t, beat) {
      idle(p, t);
      p.plant = false;
      const k = Math.min(1, round(t, 1.2) / 0.75);
      hand(p, R, -0.28, 1.14, 0.28, 0.3);
      tool(p, 'sugar-stick', BODY, 0, 0, k * TAU * 2, -0.28, 1.16 + Math.sin(k * Math.PI) * 0.62, 0.3);
      hand(p, L, 0.3, 1.12 + Math.sin(beat) * 0.06, 0.24, 0.3);
      tool(p, 'sugar-stick', L, 0.7);
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.04, sway: Math.cos(beat) * 0.1, nod: -0.16 * Math.sin(k
        * Math.PI), look: 0 });
    },
  },
};
