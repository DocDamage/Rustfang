// Ten pairs of neighbors who live outdoors, and what each of them is known for on their corner.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, sway, track } from '../moves.js';
import { FIRST, LATER, between, both } from './common.js';

const TOSS = track(0, 0, 0.5, 1, 1, 0);

function knit(p, t) {
  const a = t * 7;
  hand(p, L, 0.1 + Math.sin(a) * 0.02, 1.16 + Math.cos(a) * 0.015, 0.34, 0.4);
  hand(p, R, -0.1 - Math.sin(a) * 0.02, 1.16 - Math.cos(a) * 0.015, 0.34, 0.4);
  tool(p, 'knitting', BODY, 0, 0, Math.sin(a) * 0.05, 0, 1.17, 0.36);
}

function harp(p, t) {
  const slide = sway(t, 1.1) * 0.03;
  hand(p, L, 0.09 + slide, 1.52, 0.2, 0.7);
  hand(p, R, -0.09 + slide, 1.52, 0.2, 0.7 + sway(t, 0.3) * 0.2);
  tool(p, 'harmonica', BODY, 0, 0, 0, slide, 1.54, 0.21);
  const u = round(t, 1.4);
  tool(p, 'note', BODY, 0, 0, sway(t, 0.8) * 0.4, 0.2, 1.66 + u * 0.36, 0.34).size = Math.min(1, (1 - u) * 3) * 0.45;
}

/** A cat that goes where it likes, which is where they are going. */
const beside = (p, name, t, beat) => {
  tool(p, name, BODY, 0, sway(t, 4) * 0.2, 0, 0.44, Math.abs(Math.sin(beat)) * 0.04, 0.1);
};

export const NEIGHBORS = {
  // First coffee of the day, and room at the wall for you.
  'Pair 01': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [drink, hello] = [FIRST(u), LATER(u)];
      const [y, z] = [mix(1.16, 1.48, drink), mix(0.32, 0.23, drink)];
      hand(p, R, -0.05, y, z, 0.3);
      between(p, L, hello, [0.06, y, z], [0.36 + sway(t, 0.6) * 0.1, 1.62, 0.2], 0.3);
      tool(p, 'mug', BODY, -0.7 * drink, 1.2, 0, 0, y, z + 0.02);
      if (drink < 0.4) tool(p, 'steam', BODY, 0, t, 0, 0.01, y + 0.12 + sway(t, 1.3) * 0.02, z + 0.02);
      Object.assign(p, { nod: mix(0.14, -0.14, drink), look: mix(p.look, 0.4, hello) });
    },
    walk(p) {
      hand(p, R, -0.14, 1.14, 0.3);
      tool(p, 'mug', R);
    },
  },
  // Seven letters, "home to all". Do not tell them.
  'Pair 02': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const [write, ha] = [FIRST(u), LATER(u)];
      hand(p, L, 0.11, 1.2, 0.33);
      tool(p, 'crossword', L, -0.6, 0, 0.08);
      hand(p, R, mix(mix(-0.12, 0.02 + sway(t, 0.36) * 0.03, write), -0.12, ha), mix(mix(1.64, 1.26, write),
        1.7 + sway(t,
        0.4) * 0.02, ha), mix(mix(0.12, 0.37, write), 0.08, ha), 0.6 * (1 - write));
      tool(p, 'pen', R, mix(0.4, 1.4, write));
      Object.assign(p, { nod: 0.32 - ha * 0.3, tilt: 0.14 * (1 - write), look: mix(0.05, sway(t, 3) * 0.4, ha) });
    },
    walk(p) {
      hand(p, L, 0.12, 1.14, 0.3);
      tool(p, 'crossword', L, -0.6);
      p.nod = 0.22;
    },
  },
  // The cat has an address. It just prefers the company.
  'Pair 03': {
    work(p, t) {
      kneel(p, 1);
      const s = sway(t, 1.5);
      hand(p, R, -0.03, 0.5 + s * 0.03, 0.56 + s * 0.09, 0.2);
      hand(p, L, 0.2, 0.62, 0.34, 0.3);
      tool(p, 'cat', BODY, 0, 2.6 + sway(t, 3.4) * 0.14, s * 0.04, 0, 0, 0.66).size = 1.2;
      Object.assign(p, { lean: 0.42, nod: 0.3, tilt: sway(t, 4.7) * 0.2 });
    },
    walk(p, t, beat) {
      beside(p, 'cat', t, beat);
      p.look = 0.3 + p.look * 0.4;
      p.nod = 0.1;
    },
  },
  // Best kick drum on the avenue. It held paint.
  'Pair 04': {
    work(p, t) {
      kneel(p, 0.95);
      const [a, b] = [Math.abs(Math.sin(t * 6.6)), Math.abs(Math.cos(t * 6.6))];
      const fill = LATER(round(t, 6));
      const x = 0.09 + fill * 0.03;
      hand(p, L, x + 0.05, 0.66 + a * (0.12 + fill * 0.12), 0.42, 0.4);
      hand(p, R, -x - 0.05, 0.66 + b * (0.12 + fill * 0.12), 0.42, 0.4);
      tool(p, 'stick', L, 1.75 - a * 0.9, 0, 0.2);
      tool(p, 'stick', R, 1.75 - b * 0.9, 0, -0.2);
      tool(p, 'drum', BODY, 0, 2.6, 0, 0, 0, 0.72).size = 1.3;
      Object.assign(p, { lean: 0.26, nod: 0.14 + sway(t, 0.476) * 0.12, twist: sway(t, 1.9) * 0.14, look: sway(t, 3.8)
        * 0.3 });
    },
    walk(p) {
      hand(p, L, 0.33, 0.92, 0.12, 0.2);
      tool(p, 'drum', L, 0, 0, 0, 0.06, -0.3);
      hand(p, R, -0.22, 1.04, 0.22);
      tool(p, 'stick', R, 0.2);
      tool(p, 'stick', R, 0.2, 0, 0.16);
    },
  },
  // Everybody on this street is in that book.
  'Pair 05': {
    work(p, t) {
      idle(p, t);
      const size = LATER(round(t, 8));
      const [a, b] = [sway(t, 0.52), sway(t, 0.83)];
      hand(p, L, 0.12, 1.14, 0.33);
      tool(p, 'sketchpad', L, -0.6, 0, 0.06);
      between(p, R, size, [0.0 + a * 0.05, 1.24 + b * 0.04, 0.4], [-0.08, 1.56, 0.66], 0.3);
      tool(p, 'pen', R, mix(1.4, 0, size));
      const up = Math.max(size, TOSS(round(t, 2.3)) > 0.7 ? 1 : 0);
      Object.assign(p, { nod: mix(0.36, -0.04, up), tilt: 0.16 * size, look: 0.04 });
    },
    walk(p) {
      hand(p, L, 0.24, 1.02, 0.16, 0.2);
      tool(p, 'sketchpad', L, 0, 1.4);
    },
  },
  // It started as a scarf. It may end as a scarf for a bus.
  'Pair 06': {
    work(p, t) {
      idle(p, t);
      const see = LATER(round(t, 9));
      if (see > 0.5) {
        both(p, 0.14, 1.52, 0.44, 0.2);
        tool(p, 'knitting', BODY, 0, sway(t, 2) * 0.2, 0, 0, 1.52, 0.46);
      } else knit(p, t);
      tool(p, 'yarn', BODY, 0, t * 0.8, 0, 0.36, 0, 0.42);
      along(p, 'line', 0.36, 0.14, 0.42, 0.06, mix(1.1, 1.4, see), 0.38).size = 0.3;
      Object.assign(p, { nod: mix(0.34, -0.06, see), look: 0.04, tilt: 0.12 * see });
    },
    walk(p, t) {
      knit(p, t);
      p.nod = 0.24;
    },
  },
  // Plays anything, as long as it is the blues.
  'Pair 07': {
    work(p, t) {
      brace(p, 0.03, 0.03, 0.06);
      harp(p, t);
      const tap = Math.max(0, sway(t, 0.62));
      step(p, R, -0.03, tap * 0.05, 0.02);
      Object.assign(p, { nod: 0.06 + sway(t, 0.62) * 0.08, sway: sway(t, 2.5) * 0.05, tilt: sway(t, 2.5) * 0.12, lean:
        0.06 });
    },
    walk(p, t) { harp(p, t); },
  },
  // Paw. Other paw. All right, everybody gets a biscuit.
  'Pair 08': {
    work(p, t) {
      const paw = LATER(round(t, 7));
      kneel(p, 1);
      between(p, R, paw, [-0.04 + sway(t, 1.1) * 0.05, 0.62, 0.62], [-0.08, 0.5, 0.52], 0.2);
      hand(p, L, 0.22, 0.66, 0.4 + sway(t, 1.1) * 0.05, 0.3);
      tool(p, 'dog', BODY, -0.26 * paw, 2.9 + Math.sin(t * 11) * 0.05, 0, 0, 0.02 + 0.05 * paw, 0.95).size = 0.95;
      Object.assign(p, { lean: 0.36, nod: 0.2, tilt: 0.18 + sway(t, 3) * 0.1 });
    },
    walk(p, t, beat) {
      beside(p, 'dog', t, beat);
      hand(p, L, 0.3, 0.98, 0.2, 0.2);
      along(p, 'lead', 0.3, 0.98, 0.2, 0.44, 0.48, 0.38);
    },
  },
  // This one. Wait. This next one. No, wait for the good bit.
  'Pair 09': {
    work(p, t) {
      const s = sway(t, 0.94);
      const wild = LATER(round(t, 7));
      brace(p, 0.07 + Math.abs(s) * 0.03, 0.07, 0.06);
      hand(p, L, 0.3 + s * 0.08, mix(1.12, 1.7, wild) + s * 0.08, 0.26, 0.4);
      hand(p, R, -0.3 + s * 0.08, mix(1.12, 1.7, wild) - s * 0.08, 0.26, 0.4);
      step(p, s > 0 ? L : R, s > 0 ? 0.14 : -0.14, Math.abs(s) * 0.05, 0.05);
      tool(p, 'boombox', BODY, 0, 0.3, 0, 0.5, 0.12 + Math.abs(Math.sin(t * 6.7)) * 0.012, 0.6);
      const u = round(t, 1.5);
      tool(p, 'note', BODY, 0, 0, s * 0.4, 0.5, 0.42 + u * 0.7, 0.62).size = Math.min(1, (1 - u) * 3) * 0.5;
      Object.assign(p, { twist: s * 0.26, sway: s * 0.07, nod: 0.1 + sway(t, 0.47) * 0.1 });
    },
    walk(p, t) {
      hand(p, R, -0.33, 1.62, 0.12, 0.6);
      tool(p, 'boombox', BODY, 0, 1.45, 0, -0.27, 1.62, 0.02);
      Object.assign(p, { nod: sway(t, 0.5) * 0.12, tilt: 0.1 });
    },
  },
  // Three is easy. Ask about the year with the torches.
  'Pair 10': {
    work(p, t) {
      brace(p, 0.04, 0.05, 0.05);
      const rate = 1.45;
      for (let i = 0; i < 3; i++) {
        const at = t / rate + i / 3;
        const [n, u] = [Math.floor(at * 2), (at * 2) % 1];
        const way = n % 2 ? 1 : -1;
        const f = Math.min(1, u / 0.78);
        const x = u < 0.78 ? mix(-0.1, 0.24, f) * way : mix(0.24, 0.1, (u - 0.78) / 0.22) * way;
        tool(p, 'juggle', BODY, t * 5, i, 0, x, 1.16 + Math.sin(f * Math.PI) * 0.72 - (u > 0.78 ? Math.sin(((u - 0.78)
          / 0.22) * Math.PI) * 0.06 : 0), 0.38);
      }
      const [a, b] = [sway(t, rate / 3), sway(t, rate / 3, -1, 1, 0.5)];
      hand(p, L, 0.17 + a * 0.06, 1.08 + b * 0.03, 0.36, 0.2);
      hand(p, R, -0.17 - b * 0.06, 1.08 + a * 0.03, 0.36, 0.2);
      Object.assign(p, { nod: -0.14, look: sway(t, 0.97) * 0.1 });
    },
    walk(p, t) {
      const u = round(t, 0.9);
      const y = 1.1 + Math.sin(u * Math.PI) * 0.5;
      hand(p, R, -0.2, 1.06 - Math.max(0, Math.cos(u * Math.PI * 2)) * 0.05, 0.32);
      tool(p, 'juggle', BODY, t * 6, 0, 0, -0.2, y, 0.33);
    },
  },
};
