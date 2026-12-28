// Briar County: songs about roads, and a few about the dog.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, mix, round, sway } from '../moves.js';
import { LATER } from '../jobs/common.js';
import { busk, during, groove, hit, neck, salutes, slung, stand, swings } from './common.js';

/** Keeps time with a boot. */
function stomp(p, q, side = R, every = 1) {
  const k = 1 - hit(q, every);
  step(p, side, side === R ? -0.05 : 0.05, 0.05 * k, 0.1);
}

const acoustic = (p, q, far = 0.6) => neck(p, 'briar-guitar', { at: [-0.1, 1.04, 0.29], up: 0.4, far, along: 0.02,
  pick: swings(q, 1) * 0.1 });

/** Under the chin on the left, with the bow across it `u` of the way along, from 0 to 1. */
function fiddle(p, u, up = 0) {
  const y = 1.45 - p.drop + up;
  const [x, z, tx, tz] = [0.07, 0.12, 0.43, 0.5];
  along(p, 'briar-fiddle', x, y, z, tx, y + 0.03, tz, Math.atan2(x - tx, z - tz));
  hand(p, L, tx - 0.02, y - 0.02, tz - 0.02, 0.1);
  // It crosses the strings between the bridge and the fingers, and the hand follows from there.
  const [bx, bz] = [x + (tx - x) * 0.3, z + (tz - z) * 0.3];
  const [dx, dz] = [-0.62, 0.62];
  const far = mix(0.08, 0.46, u);
  const [hx, hy, hz] = [bx + dx * far, y + 0.05 - far * 0.16, bz + dz * far];
  hand(p, R, hx, hy, hz, 0.35);
  along(p, 'briar-bow', hx, hy, hz, bx - dx * 0.4, y + 0.09, bz - dz * 0.4);
  p.tilt = 0.18;
  p.look = 0.35;
}

export const BRIAR_COUNTY = {
  // Leans in for the verse and back for the chorus.
  'mu-briar-june': {
    stage(p, q) {
      groove(p, q, 1, 0.3);
      if (Math.abs(p.turn) > 1) p.turn *= 0.2;
      p.aside *= 0.3;
      const chorus = during(q, 8, 15);
      stand(p, 'briar-stand', 0.5);
      acoustic(p, q, 0.6 - swings(q, 16, 0, 0.12));
      Object.assign(p, { nod: mix(0.04, -0.2, chorus), lean: mix(0.16, -0.08, chorus), sway: swings(q, 4) * 0.07 });
      if (q.flash && q.good) hand(p, R, -0.16, 1.74, 0.2, 0.5);
    },
    work(p, t) {
      const q = busk(t, 96, ['sway', 'sway', 'sway', 'sway']);
      const tip = LATER(round(t, 14));
      brace(p, 0.02, 0.05, 0.06);
      stomp(p, q, R, 2);
      acoustic(p, q, 0.62 - swings(q, 8, 0, 0.1));
      if (tip > 0.02) hand(p, R, mix(-0.1, -0.14, tip), mix(1.05, 1.76, tip), mix(0.36, 0.18, tip), 0.5);
      Object.assign(p, { sway: swings(q, 4) * 0.06, nod: mix(-0.06, 0.2, tip), look: swings(q, 16) * 0.3 });
    },
    walk(p, t, beat) {
      slung(p, 'briar-guitar');
      hand(p, R, -0.1, 1.24, 0.26, 0.2);
      Object.assign(p, { sway: Math.cos(beat) * 0.06, look: sway(t, 7) * 0.3 });
    },
  },
  // Has played this one faster. Is about to again.
  'mu-briar-pike': {
    stage(p, q) {
      const fast = during(q, 8, 15.5);
      brace(p, 0.05 + hit(q) * 0.04, 0.06, 0.05);
      stomp(p, q, L);
      neck(p, 'briar-banjo', { at: [-0.12, 1.06, 0.29], up: 0.44 + fast * 0.2, far: 0.6 - swings(q, fast > 0.5 ? 1 : 4,
        0,
        0.24), along: 0.01, pick: swings(q, 0.25) * 0.025 });
      Object.assign(p, { nod: 0.14 + hit(q) * 0.14, lean: 0.1 + fast * 0.12, sway: swings(q, 2) * 0.06,
        twist: swings(q, 8)
        * 0.2, aside: swings(q, 16) * 0.12 });
      salutes(p, q, R);
    },
    work(p, t) {
      const q = busk(t, 126, ['tick', 'tick', 'tick', 'tick']);
      brace(p, 0.04, 0.05, 0.05);
      stomp(p, q, L);
      neck(p, 'briar-banjo', { at: [-0.12, 1.06, 0.29], up: 0.46, far: 0.62 - swings(q, 3, 0, 0.26), along: 0.01,
        pick: swings(q, 0.25) * 0.025 });
      Object.assign(p, { nod: 0.24 + hit(q) * 0.08, tilt: 0.1 * swings(q, 8), sway: swings(q, 2) * 0.03 });
    },
    walk(p) {
      hand(p, L, 0.27, 1.0, 0.18);
      along(p, 'briar-banjo', 0.28, 1.04, -0.22, 0.24, 1.12, 0.6);
      p.nod = 0.06;
    },
  },
  // Slow bows until somebody claps, and then stand back.
  'mu-briar-wren': {
    stage(p, q) {
      const reel = during(q, 8, 15.5);
      groove(p, q, -1, 0.4);
      if (Math.abs(p.turn) > 1.6) p.turn = 0;
      fiddle(p, reel > 0.5 ? swings(q, 0.5, 0.2, 0.75) : swings(q, 2, 0, 1), reel * 0.03);
      Object.assign(p, { sway: swings(q, 4) * 0.1, lean: 0.06 + reel * 0.12, drop: p.drop + hit(q) * 0.03 * reel });
    },
    work(p, t) {
      const q = busk(t, 88, ['sway', 'sway', 'sway', 'sway']);
      brace(p, 0.03, 0.04, 0.06);
      stomp(p, q, R, 2);
      fiddle(p, q.beat % 16 > 11 ? swings(q, 0.5, 0.2, 0.7) : swings(q, 4, 0, 1));
      Object.assign(p, { sway: swings(q, 8) * 0.08, twist: swings(q, 16) * 0.14 });
    },
    walk(p, t, beat) {
      hand(p, L, 0.28, 0.94, 0.06);
      along(p, 'briar-fiddle', 0.29, 0.62, -0.1, 0.27, 1.1, 0.14);
      hand(p, R, -0.27, 0.9, 0.08);
      tool(p, 'briar-bow', R, 2.2 + Math.sin(beat) * 0.12);
      p.sway = Math.cos(beat) * 0.05;
    },
  },
};