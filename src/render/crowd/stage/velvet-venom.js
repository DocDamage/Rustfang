// Velvet Venom: the slow ones are worse.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { LATER, TAU } from '../jobs/common.js';
import { beats, busk, during, groove, hit, neck, salutes, slung, stand, swings } from './common.js';
import { seated, twirls } from './drums.js';

/** From side to side and never quite straight, the way a snake stands up. */
function coil(p, q, every = 8, k = 1) {
  const a = (q.beat / every) * TAU;
  Object.assign(p, { sway: Math.sin(a) * 0.13 * k, twist: Math.sin(a - 0.9) * 0.2 * k,
    tilt: Math.sin(a - 1.8) * -0.17 * k });
}

export const VELVET_VENOM = {
  // Does not blink. Somebody in row six counted.
  'mu-venom-raven': {
    stage(p, q) {
      groove(p, q, 1, 0.3);
      if (Math.abs(p.turn) > 1) p.turn = 0;
      p.aside *= 0.15;
      coil(p, q);
      const [strike, charm] = [during(q, 13, 15.5), during(q, 6, 12)];
      const { x, z } = stand(p, 'venom-stand', 0.46);
      neck(p, 'venom-guitar', { up: 0.5 + charm * 0.62 + swings(q, 8) * 0.06, far: 0.62 - charm * swings(q, 2, 0, 0.2),
        pick: swings(q, 0.5) * 0.06 });
      if (strike > 0.05) {
        // Along the stand with one finger, all the way up.
        const from = p.hands[R];
        hand(p, R, mix(from.x, x - 0.05, strike), mix(from.y, mix(0.9, 1.4, (q.beat % 16 - 13) / 2.5), strike),
          mix(from.z, z - 0.02, strike), 0.3);
      }
      Object.assign(p, { lean: mix(0.05, -0.2, charm) + strike * 0.14, nod: mix(0, -0.16, charm) + hit(q, 2) * 0.1 });
      salutes(p, q, R);
    },
    work(p, t) {
      // A tune for charming things out of baskets, played to the drains.
      const q = busk(t, 78, ['sway', 'sway', 'sway', 'sway']);
      brace(p, 0.05, 0.08, 0.08);
      coil(p, q, 8, 1.1);
      const down = LATER(round(t, 12));
      neck(p, 'venom-guitar', { up: mix(0.9, 0.2, down), far: 0.62 - swings(q, 3, 0, 0.22), pick: swings(q,
        0.5) * 0.05 });
      Object.assign(p, { lean: mix(-0.08, 0.3, down), nod: mix(-0.1, 0.26, down), look: swings(q, 16) * 0.3 });
    },
    walk(p, t, beat) {
      slung(p, 'venom-guitar');
      hand(p, R, -0.42, 1.06 + Math.sin(t * 2) * 0.08, 0.12, 0.3);
      Object.assign(p, { sway: Math.cos(beat) * 0.13, twist: Math.sin(beat) * 0.16, tilt: Math.cos(beat - 0.8) * -0.08,
        nod: -0.04, look: sway(t, 5) * 0.3 });
    },
  },
  // Plays four notes. They are the right four.
  'mu-venom-dove': {
    stage(p, q) {
      groove(p, q, -1, 0.3);
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      coil(p, q, 8, -0.7);
      const [away, slide] = [during(q, 8, 13), during(q, 14, 16)];
      p.aside *= 0.5;
      p.turn = mix(p.turn, -0.95, away);
      p.drop += 0.03 + hit(q, 2) * 0.04;
      neck(p, 'venom-bass', { at: [-0.14, 0.95, 0.27], up: 0.46 + away * 0.3, far: mix(0.78, 0.46, slide), pick: hit(q)
        * 0.05 - 0.02 });
      Object.assign(p, { look: 0.75 * away, nod: 0.04 + hit(q, 2) * 0.14, lean: mix(0.02, -0.16, away) });
    },
    work(p, t) {
      // Against a lamp post that nobody else can see.
      const q = busk(t, 82, ['sway', 'sway', 'sway', 'sway']);
      brace(p, 0.04, 0.03, 0.1);
      neck(p, 'venom-bass', { at: [-0.14, 0.96, 0.27], up: 0.5, far: 0.78 - swings(q, 8, 0, 0.2),
        pick: hit(q) * 0.05 - 0.02 });
      Object.assign(p, { lean: -0.12, sway: -0.07 + swings(q, 4) * 0.05, nod: 0.12 + hit(q, 2) * 0.08, look: swings(q,
        32)
        * 0.5, tilt: swings(q, 8) * 0.08 });
    },
    walk(p, t, beat) {
      // By the neck, like something that will not be trying that again.
      hand(p, L, 0.32, 0.96, 0.06);
      along(p, 'venom-bass', 0.36, 0.56, -0.42, 0.33, 0.98, 0.1, Math.PI / 2);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.12, nod: -0.06 });
    },
  },
  // Points at somebody before every chorus. They remember it for years.
  'mu-venom-ruby': {
    stage(p, q, house) {
      seated(p, q, house, 'venom-kit', 'venom-stick');
      const point = during(q, 1.4, 4);
      if (point > 0.3) {
        twirls(p, 'venom-stick', R, 0, [0.3, 1.5, 0.3 + point * 0.3]);
        Object.assign(p.tools[p.count - 1], { rx: 1.35, rz: 0.1 });
        Object.assign(p, { nod: 0.04, look: -0.3, tilt: 0.12 });
      }
      p.sway += swings(q, 4) * 0.08;
    },
    work(p, t) {
      const q = busk(t, 100, ['snap', 'snap', 'snap', 'snap']);
      const cross = during(q, 8, 16);
      brace(p, 0.1, 0.14, 0.02);
      tool(p, 'venom-trunk', BODY, 0, 0, 0, 0, 0, 0.6);
      const [high, low] = [[-0.22, 0.82, 0.56], [0.24, 0.7, 0.56]];
      beats(p, 'venom-stick', L, hit(q, 1, 0.5), cross > 0.5 && q.beat % 2 < 1 ? high : low);
      beats(p, 'venom-stick', R, hit(q, 0.5), cross > 0.5 && q.beat % 2 < 1 ? low : high);
      Object.assign(p, { nod: 0.18 + hit(q) * 0.16, lean: 0.24, twist: swings(q, 4) * 0.18, sway: swings(q, 4) * 0.1,
        look: swings(q, 16) * 0.3 });
    },
    walk(p, t, beat) {
      idle(p, t);
      p.plant = false;
      hand(p, L, 0.34, 1.12, 0.2, 0.4);
      tool(p, 'venom-stick', L, 0, 0, -t * 11);
      hand(p, R, -0.14, 1.36, 0.26, 0.5);
      tool(p, 'venom-stick', R, 0.2, 0, -0.9);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.12, nod: -0.04 });
    },
  },
};
