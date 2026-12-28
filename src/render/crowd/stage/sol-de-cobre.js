// Sol de Cobre: nobody has ever stood still for all of it.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, mix, round, sway } from '../moves.js';
import { LATER } from '../jobs/common.js';
import { beats, busk, during, groove, hit, salutes, sings, swings } from './common.js';
import { dance } from './phrases.js';

/** Hips first: two steps to one side, two to the other. */
function cumbia(p, q, wide = 0.12) {
  const [hips, side] = [swings(q, 2), swings(q, 4)];
  Object.assign(p, { sway: hips * 0.13, twist: side * 0.2, drop: 0.05 + hit(q) * 0.03, aside: side * wide });
  step(p, L, 0.02 - side * wide * 0.4, Math.max(0, hips) * 0.07, 0.06 - Math.max(0, hips) * 0.16);
  step(p, R, -0.02 - side * wide * 0.4, Math.max(0, -hips) * 0.07, 0.02 - Math.max(0, -hips) * 0.16);
}

function shake(p, side, q, y = 1.3, out = 0.3) {
  const s = side === L ? 1 : -1;
  const k = hit(q, 0.5, side === L ? 0 : 0.25);
  hand(p, side, s * out, y - k * 0.08 - p.drop, 0.32 + k * 0.06, 0.3);
  tool(p, 'sol-maraca', side, 0.25 + k * 0.6, 0, s * -0.2);
}

/** Open as `k` goes to 1. The bellows follow from one end to the other. */
function squeeze(p, k, bend = 0) {
  const [x, y] = [mix(0.16, 0.33, k), 1.16 - p.drop];
  const fall = 0.05 * k + bend * 0.05;
  const z = 0.31;
  const tilt = 0.12 + 0.3 * k;
  tool(p, 'sol-treble', BODY, 0, 0, tilt, -x, y - fall, z).ry = Math.PI;
  tool(p, 'sol-bass', BODY, 0, Math.PI, -tilt, x, y - fall, z);
  // Both ends face the people in front, so each of them is turned about rather than mirrored.
  p.tools[p.count - 2].ry = 0;
  p.tools[p.count - 2].rz = Math.PI + tilt;
  p.tools[p.count - 1].ry = 0;
  p.tools[p.count - 1].rz = Math.PI - tilt;
  along(p, 'sol-bellows', -x + 0.01, y - fall, z, x - 0.01, y - fall, z);
  hand(p, R, -x - 0.17, y - 0.02 - fall, z + 0.05, 0.4);
  hand(p, L, x + 0.17, y - 0.02 - fall, z + 0.05, 0.4);
}

export const SOL_DE_COBRE = {
  // Asks the question, shakes the answer.
  'mu-sol-alba': {
    stage(p, q) {
      const { up, arc } = dance(p, q);
      const verse = q.beat % 16 < 10;
      p.sway += swings(q, 2) * 0.09;
      if (verse) {
        sings(p, 'sol-mic');
        shake(p, L, q, mix(1.24, up + arc, 0.4), 0.4);
      } else {
        // The break: a maraca in either hand, and all of it above the shoulders.
        shake(p, L, q, 1.62 + swings(q, 4) * 0.12, 0.38);
        shake(p, R, q, 1.62 - swings(q, 4) * 0.12, 0.38);
      }
      p.nod = verse ? -0.04 : -0.14;
      salutes(p, q);
    },
    work(p, t) {
      const q = busk(t, 98, ['sway', 'sway', 'sway', 'sway']);
      cumbia(p, q, 0.16);
      const high = during(q, 10, 15);
      shake(p, L, q, mix(1.24, 1.66, high));
      shake(p, R, q, mix(1.24, 1.6, high));
      Object.assign(p, { nod: -0.1 * high, look: swings(q, 8) * 0.3, turn: swings(q, 16) * 0.3 });
    },
    walk(p, t, beat) {
      const k = Math.abs(Math.sin(beat));
      hand(p, R, -0.3, 1.18 + k * 0.05, 0.26, 0.2);
      tool(p, 'sol-maraca', R, 0.3 + k * 0.5);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.12 });
    },
  },
  // In and out like breathing, and about as easy to stop.
  'mu-sol-teo': {
    stage(p, q) {
      cumbia(p, q, 0.26);
      const high = during(q, 9, 15);
      squeeze(p, swings(q, 2, 0, 1), swings(q, 4));
      Object.assign(p, { lean: mix(0.08, -0.2, high), nod: mix(0.12, -0.2, high), tilt: swings(q, 4) * 0.12 });
    },
    work(p, t) {
      const q = busk(t, 92, ['sway', 'sway', 'sway', 'sway']);
      cumbia(p, q, 0.06);
      squeeze(p, swings(q, 4, 0, 1), swings(q, 8));
      Object.assign(p, { nod: 0.14 + swings(q, 8) * 0.12, tilt: 0.14, look: swings(q, 16) * 0.3 });
    },
    walk(p, t, beat) {
      p.drop = 0;
      squeeze(p, sway(t, 2.2, 0, 0.7));
      Object.assign(p, { sway: Math.cos(beat) * 0.07, nod: 0.08 });
    },
  },
  // The rolls are for the dancers. The cowbell is for him.
  'mu-sol-nico': {
    stage(p, q) {
      cumbia(p, q, 0);
      const [roll, bell] = [during(q, 13, 16), q.beat % 8 > 4];
      tool(p, 'sol-timbales', BODY, 0, 0, 0, 0, 0, 0.56);
      const [left, right, cow] = [[0.19, 1.02, 0.6], [-0.19, 1.02, 0.6], [0.06, 1.2, 0.6]];
      beats(p, 'axle-stick', L, hit(q, roll > 0.3 ? 0.25 : 1, 0.5), left);
      beats(p, 'axle-stick', R, hit(q, roll > 0.3 ? 0.25 : 0.5, roll > 0.3 ? 0.125 : 0),
        bell && roll < 0.3 ? cow : right);
      Object.assign(p, { nod: 0.1 + hit(q) * 0.12, lean: 0.1 - roll * 0.14, look: swings(q, 8) * 0.25 });
      salutes(p, q);
    },
    work(p, t) {
      const q = busk(t, 98, ['sway', 'sway', 'sway', 'sway']);
      const laugh = LATER(round(t, 11));
      cumbia(p, q, 0.08);
      hand(p, L, 0.2, 1.2 - p.drop, 0.34, 0.2);
      tool(p, 'sol-guiro', L, 0, 0, 0.7);
      const scrape = q.beat % 2 < 1 ? swings(q, 1, 0, 1) : swings(q, 0.5, 0.2, 0.7);
      const [x, y, z] = [mix(-0.02, 0.16, scrape), 1.36 - scrape * 0.12 - p.drop, 0.44];
      hand(p, R, x - 0.12, y - 0.02, z, 0.4);
      along(p, 'axle-stick', x - 0.12, y - 0.02, z, x + 0.2, y - 0.03, z - 0.03).size = 0.7;
      Object.assign(p, { nod: mix(0.08, -0.24, laugh), lean: -0.1 * laugh, look: swings(q, 16) * 0.35 });
    },
    walk(p, t, beat) {
      hand(p, L, 0.26, 1.06, 0.24, 0.2);
      tool(p, 'sol-guiro', L, 0, 0, 0.5);
      const tap = Math.max(0, Math.sin(beat * 2)) ** 2;
      hand(p, R, -0.05, 1.2 + (1 - tap) * 0.1, 0.36, 0.3);
      along(p, 'axle-stick', -0.05, 1.2 + (1 - tap) * 0.1, 0.36, 0.24, 1.18, 0.3).size = 0.8;
      p.sway = Math.cos(beat) * 0.09;
    },
  },
};