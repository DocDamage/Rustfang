// Axle Choir: three people and enough noise for nine.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { LATER, TAU } from '../jobs/common.js';
import { beats, busk, during, groove, hit, neck, slung, stand, swings } from './common.js';
import { seated } from './drums.js';

export const AXLE_CHOIR = {
  // One boot on the monitor, and the arm all the way round for the last chord.
  'mu-axle-kit': {
    stage(p, q) {
      groove(p, q, 1, 0.4);
      const [mill, solo] = [during(q, 14, 16), during(q, 6, 13.5)];
      const a = q.beat * TAU;
      const pick = swings(q, 0.5) * 0.07;
      p.aside *= 1 - solo * 0.4;
      stand(p, 'axle-stand', 0.44);
      neck(p, 'axle-guitar', { up: 0.42 + solo * 0.32 + swings(q, 4) * 0.06,
        far: 0.5 - solo * swings(q, 1, 0, 0.115), pick, fretGrip: true });
      if (mill > 0.05) {
        hand(p, R, mix(-0.12, -0.26 - Math.sin(a) * 0.36, mill), mix(1.05, 1.36 - Math.cos(a) * 0.46, mill),
          mix(0.36, 0.24, mill), 0.3);
      }
      Object.assign(p, { nod: mix(-0.06, 0.08 + hit(q) * 0.36, solo), lean: p.lean + mix(0.12, -0.2, solo) });
      p.shift = -0.04 * solo;
    },
    work(p, t) {
      // The amplifier is the size of a lunch box and is doing its best.
      const q = busk(t, 132, ['snap', 'break', 'snap', 'cruise']);
      const solo = during(q, 4, 12);
      brace(p, 0.07, 0.1, 0.12);
      tool(p, 'axle-amp', BODY, 0, 0.5, 0, 0.62, 0, -0.1);
      neck(p, 'axle-guitar', { up: 0.4 + solo * 0.4, far: 0.54 - solo * swings(q, 1, 0, 0.15),
        pick: swings(q, 0.5) * 0.07, fretGrip: true });
      Object.assign(p, { nod: 0.1 + hit(q) * 0.36, lean: mix(0.14, -0.22, solo), sway: swings(q, 4) * 0.07, twist:
        swings(q, 8) * 0.12 });
    },
    walk(p, t, beat) {
      slung(p, 'axle-guitar');
      Object.assign(p, { nod: 0.06 + Math.sin(beat * 2) * 0.08, sway: Math.cos(beat) * 0.05 });
    },
  },
  // Has moved twice since the tour began. Both times it was loud.
  'mu-axle-grimm': {
    stage(p, q) {
      groove(p, q, -1, 0.25);
      const slap = hit(q, 1);
      p.aside *= 0.5;
      if (Math.abs(p.turn) > 1) p.turn = 0;
      p.drop += 0.07;
      neck(p, 'axle-bass', { at: [-0.15, 0.94, 0.27], up: 0.34 + during(q, 12, 16) * 0.4,
        far: 0.49 - swings(q, 8, 0, 0.10), pick: slap * 0.06 - 0.02, fretGrip: true });
      Object.assign(p, { nod: 0.1 + hit(q, 2) * 0.42, lean: 0.12 + hit(q, 2) * 0.1 });
    },
    work(p, t) {
      const q = busk(t, 76, ['sway', 'sway', 'sway', 'sway']);
      brace(p, 0.06, 0.12, 0.04);
      neck(p, 'axle-bass', { at: [-0.15, 0.95, 0.27], up: 0.36, far: 0.49 - swings(q, 16, 0, 0.14),
        pick: hit(q, 0.5) * 0.05 - 0.02, fretGrip: true });
      Object.assign(p, { nod: 0.24 + swings(q, 2) * 0.12, sway: swings(q, 4) * 0.05, look: swings(q, 32) * 0.3 });
    },
    walk(p) {
      hand(p, R, -0.16, 1.2, 0.24);
      along(p, 'axle-bass', -0.24, 1.52, -0.5, -0.14, 1.18, 0.28);
      p.nod = 0.1;
    },
  },
  // Broke the first kit. This is the second. Do not ask about the van.
  'mu-axle-rook': {
    stage(p, q, house) {
      seated(p, q, house, 'axle-kit', 'axle-stick', 2, true);
    },
    work(p, t) {
      const q = busk(t, 118, ['snap', 'snap', 'snap', 'snap']);
      const twirl = LATER(round(t, 13));
      brace(p, 0.13, 0.16, 0.02);
      tool(p, 'axle-buckets', BODY, 0, 0, 0, 0, 0, 0.56);
      const [left, right] = [[0.24, 0.82, 0.58], [-0.24, 0.82, 0.58]];
      beats(p, 'axle-stick', L, hit(q, 1, 0.5), q.beat % 4 > 3 ? [0, 0.7, 0.78] : left);
      if (twirl > 0.1) {
        hand(p, R, -0.34, mix(1, 1.72, twirl), 0.26, 0.4);
        tool(p, 'axle-stick', R, 0, 0, t * 15);
      } else beats(p, 'axle-stick', R, hit(q, 0.5), q.beat % 4 > 2 ? left : right);
      Object.assign(p, { nod: 0.24 + hit(q) * 0.2 - twirl * 0.3, lean: 0.24, twist: swings(q, 4) * 0.1 });
    },
    walk(p, t, beat) {
      idle(p, t);
      p.plant = false;
      hand(p, R, -0.32, 1.16, 0.24, 0.3);
      tool(p, 'axle-stick', R, 0, 0, t * 13);
      hand(p, L, 0.3, 1.0 + Math.abs(Math.sin(beat)) * 0.06, 0.2, 0.2);
      tool(p, 'axle-stick', L, 1.2);
      p.sway = Math.cos(beat) * 0.07;
    },
  },
};
