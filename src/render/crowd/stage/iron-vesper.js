// Iron Vesper: evensong, at a hundred and twenty decibels.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { LATER, TAU } from '../jobs/common.js';
import { beats, busk, during, glides, groove, hit, neck, salutes, stand, swings } from './common.js';
import { seated, twirls } from './drums.js';

export const IRON_VESPER = {
  // Sings it like a hymn, and then takes the roof off it.
  'mu-iron-morga': {
    stage(p, q) {
      groove(p, q, 1, 0.35);
      if (Math.abs(p.turn) > 1) p.turn = 0;
      p.aside *= 0.15;
      glides(p);
      const [solo, amen] = [during(q, 5, 11), during(q, 12.5, 16)];
      stand(p, 'iron-stand', 0.46);
      neck(p, 'iron-guitar', { up: mix(0.4 + swings(q, 8) * 0.06, 1.12, solo), at: [-0.12, 1.0 + solo * 0.04, 0.27],
        far: 0.62 - solo * swings(q, 1, 0, 0.22), pick: swings(q, 0.25) * 0.05 });
      if (amen > 0.05) {
        const from = p.hands[R];
        hand(p, R, mix(from.x, -0.4, amen), mix(from.y, 1.86, amen), mix(from.z, 0.16, amen), 0.3);
      }
      Object.assign(p, { nod: mix(-0.04, 0.2 + hit(q) * 0.26, solo) - amen * 0.12, lean: mix(0.1, -0.2, Math.max(solo,
        amen)), tilt: swings(q, 8) * 0.08 });
      salutes(p, q, R);
    },
    work(p, t) {
      const q = busk(t, 66, ['sway', 'sway', 'sway', 'sway']);
      const high = during(q, 9, 15);
      brace(p, 0.01, 0.02, 0.05);
      neck(p, 'iron-guitar', { up: mix(0.5, 1.0, high), far: 0.62 - swings(q, 4, 0, 0.18), pick: swings(q,
        0.25) * 0.04 });
      Object.assign(p, { nod: mix(0.18, -0.26, high), lean: mix(0.08, -0.18, high), sway: swings(q, 8) * 0.08,
        look: swings(q, 16) * 0.2 });
    },
    walk(p, t, beat) {
      // Neck up in front, like something carried down an aisle.
      hand(p, R, -0.1, 0.98, 0.34, 0.3);
      hand(p, L, 0.05, 1.32, 0.34, 0.4);
      along(p, 'iron-guitar', -0.03, 0.96, 0.3, 0.02, 1.9, 0.38);
      Object.assign(p, { sway: Math.cos(beat) * 0.03, nod: -0.08 });
    },
  },
  // Round, and round, and round. The beard goes along with it.
  'mu-iron-cairn': {
    stage(p, q) {
      groove(p, q, -1, 0.2);
      if (Math.abs(p.turn) > 1) p.turn = 0;
      p.aside *= 0.25;
      p.drop = 0.02 + p.drop * 0.3;
      const [mill, a] = [during(q, 6, 15), (q.beat / 2) * TAU];
      neck(p, 'iron-bass', { at: [-0.15, 0.93, 0.28], up: 0.32 + during(q, 0, 5) * 0.24, far: 0.76 - swings(q, 8, 0,
        0.16),
        pick: hit(q, 0.5) * 0.05 - 0.02 });
      Object.assign(p, { lean: 0.16 + mill * (0.12 + Math.cos(a) * 0.16), sway: mill * Math.sin(a) * 0.14, tilt: mill
        * Math.sin(a + 0.5) * 0.42, nod: mix(0.1 + hit(q) * 0.36, 0.14 + Math.cos(a + 0.5) * 0.42, mill) });
      for (const side of [L, R]) Object.assign(p.feet[side], { x: side === L ? 0.03 : -0.03, y: 0, z: 0 });
    },
    work(p, t) {
      // Keeps time with a boot, and the paving gives way first.
      const q = busk(t, 72, ['sway', 'sway', 'sway', 'sway']);
      const stamp = hit(q, 2);
      brace(p, 0.02, 0.03, 0.04);
      p.feet[R].y = 0.09 * (1 - stamp) * Math.max(0, swings(q, 2, -1, 1, 0));
      neck(p, 'iron-bass', { at: [-0.15, 0.95, 0.28], up: 0.36, far: 0.78 - swings(q, 8, 0, 0.18), pick: hit(q) * 0.05
        - 0.02 });
      Object.assign(p, { nod: 0.14 + stamp * 0.26, sway: swings(q, 4) * 0.05, look: swings(q, 32) * 0.35,
        lean: 0.08 });
    },
    walk(p, t, beat) {
      hand(p, R, -0.16, 1.22, 0.26);
      along(p, 'iron-bass', -0.26, 1.54, -0.44, -0.14, 1.2, 0.3);
      hand(p, L, 0.34, 0.94, 0.08 - Math.sin(beat) * 0.12, 0.2);
      Object.assign(p, { sway: Math.cos(beat) * 0.07, nod: 0.04 });
    },
  },
  // Two of everything, because one of everything kept breaking.
  'mu-iron-ash': {
    stage(p, q, house) {
      seated(p, q, house, 'iron-kit', 'iron-stick', 4);
      const show = during(q, 3, 5);
      if (show > 0.3) twirls(p, 'iron-stick', L, q.beat * TAU * 2, [0.4, 1.5 + show * 0.24, 0.2]);
      Object.assign(p, { nod: p.nod + hit(q, 0.5) * 0.14, tilt: swings(q, 4) * 0.12 });
    },
    work(p, t) {
      const q = busk(t, 126, ['snap', 'snap', 'snap', 'snap']);
      const crash = during(q, 7, 8, 8);
      brace(p, 0.1, 0.16, 0.02);
      tool(p, 'iron-barrel', BODY, 0, 0, 0, 0, 0, 0.6);
      const [left, right, hub] = [[-0.24, 0.84, 0.56], [0.25, 0.74, 0.56], [0, 1.18, 0.76]];
      beats(p, 'iron-stick', L, hit(q, 0.5, 0.25), right);
      beats(p, 'iron-stick', R, crash > 0.1 ? hit(q) : hit(q, 0.5), crash > 0.1 ? hub : left);
      Object.assign(p, { nod: 0.24 + hit(q) * 0.24, lean: 0.24 - crash * 0.14, twist: swings(q, 4) * 0.14,
        tilt: swings(q,
        2) * 0.08 });
    },
    walk(p, t, beat) {
      // Taps them together. Everybody within a street knows what that is the start of.
      idle(p, t);
      p.plant = false;
      const tap = Math.max(0, Math.sin(beat * 2)) ** 2;
      hand(p, R, -0.18, 1.2, 0.34, 0.3);
      along(p, 'iron-stick', -0.18, 1.2, 0.34, 0.1, 1.42, 0.42);
      hand(p, L, 0.2 + (1 - tap) * 0.07, 1.22, 0.34, 0.3);
      along(p, 'iron-stick', 0.2 + (1 - tap) * 0.07, 1.22, 0.34, -0.06 + (1 - tap) * 0.16, 1.45, 0.4);
      Object.assign(p, { sway: Math.cos(beat) * 0.08, nod: 0.06 + tap * 0.1 });
    },
  },
};
