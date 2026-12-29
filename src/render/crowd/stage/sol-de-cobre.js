// Sol de Cobre: nobody has ever stood still for all of it.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { mix, round, sway } from '../moves.js';
import { LATER } from '../jobs/common.js';
import { busk, during, hit, salutes, swings } from './common.js';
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
  const half = mix(0.046, 0.155, k);
  const y = 1.27 - p.drop - 0.022 * k;
  const z = 0.278;
  const tilt = 0.08 + 0.17 * bend;
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const tx = -half * c, ty = y - half * s;
  const bx = half * c, by = y + half * s;
  tool(p, 'sol-treble', BODY, 0, 0, Math.PI + tilt, tx, ty, z).right = 1;
  tool(p, 'sol-bass', BODY, 0, 0, Math.PI + tilt, bx, by, z).left = 1;
  along(p, 'sol-bellows', tx, ty, z, bx, by, z);

  // The keyboard grip and the bass strap are authored at these case-local offsets.
  const key = 0.017 * bend;
  hand(p, R, tx - 0.195 * c - key * s, ty - 0.195 * s + key * c, z + 0.070, 0.48, -0.6);
  hand(p, L, bx + 0.184 * c, by + 0.184 * s, z + 0.030, 0.48, -0.6);
}

function timbaleStroke(p, side, stroke, bell = 0, flourish = 0) {
  const s = side === L ? 1 : -1;
  const lift = 1 - stroke;
  // Place the bead one radius above the head or the cowbell's shoulder.
  const transfer = .074 * Math.sin(Math.PI * bell);
  const tip = [mix(s * .19, .111, bell), mix(1.023, 1.19, bell) + lift * .21 + transfer + flourish * .5,
    mix(.56, .58, bell) - lift * .025 - flourish * .23];
  const grip = .064;
  const reach = .365 - grip;
  const dx = s * mix(.042, .198, bell);
  const dy = mix(.133, -.088, lift);
  const dz = Math.sqrt(reach * reach - dx * dx - dy * dy);
  const palm = [tip[0] + dx, tip[1] + dy, tip[2] - dz];
  hand(p, side, ...palm, .48, -.1);
  const stick = along(p, 'axle-stick', ...palm, ...tip);
  stick[side === L ? 'left' : 'right'] = grip;
}

function scrapeGuiro(p, palm, rock, scrape, lift) {
  hand(p, L, ...palm, .31, -.22);
  tool(p, 'sol-guiro', L, 0, 0, rock);
  const y = mix(.103, -.093, scrape);
  const end = [palm[0] + .1 * Math.cos(rock) - y * Math.sin(rock),
    palm[1] + .1 * Math.sin(rock) + y * Math.cos(rock), palm[2] + .059 + lift];
  const size = .74;
  const from = [end[0] - .205, end[1] + .048, end[2] + .071];
  hand(p, R, ...from, .39, .12);
  const scraper = along(p, 'axle-stick', ...from, ...end);
  scraper.right = .064;
  scraper.size = size;
}

export const SOL_DE_COBRE = {
  // Asks the question, shakes the answer.
  'mu-sol-alba': {
    stage(p, q) {
      const { up, arc } = dance(p, q);
      const verse = q.beat % 16 < 10;
      const houseTravel = p.aside;
      cumbia(p, q, 0.22);
      p.aside += houseTravel * 0.38;
      if (verse) {
        hand(p, R, -0.045, 1.405 - p.drop - p.lean * 0.12, 0.205 + p.lean * 0.38, 0.08);
        tool(p, 'sol-mic', R, -0.64);
        shake(p, L, q, mix(1.24, up + arc, 0.4), 0.4);
      } else {
        // Alternate which maraca leads while the low shoulder stays free to answer.
        shake(p, L, q, 1.55 + swings(q, 4) * 0.12, 0.36);
        shake(p, R, q, 1.55 - swings(q, 4) * 0.12, 0.36);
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
      const roll = during(q, 13, 16);
      const bell = during(q, 4.05, 8, 8) * (1 - roll);
      const flourish = q.good ? q.flash * .74 : 0;
      p.sway *= .48;
      p.twist *= .46;
      tool(p, 'sol-timbales', BODY, 0, 0, 0, 0, 0, 0.56);
      timbaleStroke(p, L, mix(hit(q, 1, .5), hit(q, .25), roll) * (1 - flourish), 0, flourish);
      timbaleStroke(p, R, mix(hit(q, .5), hit(q, .25, .125), roll), bell);
      Object.assign(p, { nod: 0.1 + hit(q) * 0.12, lean: 0.1 - roll * 0.14, look: swings(q, 8) * 0.25 });
    },
    work(p, t) {
      const q = busk(t, 98, ['sway', 'sway', 'sway', 'sway']);
      const laugh = LATER(round(t, 11));
      cumbia(p, q, 0.08);
      const scrape = q.beat % 2 < 1 ? swings(q, 1, 0, 1) : swings(q, 0.5, 0.2, 0.7);
      scrapeGuiro(p, [.15, 1.2 - p.drop, .28], .7, scrape, .007 * hit(q, .5, .2));
      Object.assign(p, { nod: mix(0.08, -0.24, laugh), lean: -0.1 * laugh, look: swings(q, 16) * 0.35 });
    },
    walk(p, t, beat) {
      const tap = Math.max(0, Math.sin(beat * 2)) ** 2;
      scrapeGuiro(p, [.19, 1.13, .24], .49, tap, .031 * (1 - tap));
      p.sway = Math.cos(beat) * 0.09;
    },
  },
};
