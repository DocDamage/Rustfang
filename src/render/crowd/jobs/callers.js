// People who come when called: for the dog, the story, the case, the lock or the roof.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, shoulder, sway, track } from '../moves.js';
import { FIRST, LATER, TAP, between, both } from './common.js';

const NAIL = track(0, 0, 0.42, 1, 0.58, 0, 1, 0);
const BOW = track(0, 0, 0.36, 0, 0.56, 1, 0.76, 1, 1, 0);
const FLASH = track(0, 0, 0.46, 0, 0.48, 1, 0.54, 0.6, 0.6, 0, 1, 0);

/** Two of them, going two ways. */
function pack(p, t, trot) {
  const pull = sway(t, 1.3) * 0.05;
  hand(p, L, 0.26, 1.02, 0.34 + pull, 0.2);
  hand(p, R, -0.24, 1.04, 0.36 - pull, 0.2);
  const [a, b] = [0.42 + sway(t, 3.1) * 0.1, -0.36 - sway(t, 2.3) * 0.12];
  const hop = (by) => Math.abs(Math.sin(t * 8 + by)) * 0.05 * trot;
  tool(p, 'dog', BODY, 0, sway(t, 3.1) * 0.4, 0, a, hop(0), 1.12);
  tool(p, 'pup', BODY, 0, -sway(t, 2.3) * 0.7, 0, b, hop(1.6), 1.0);
  along(p, 'lead', 0.26, 1.02, 0.34 + pull, a, 0.5 + hop(0), 1.3);
  along(p, 'lead', -0.24, 1.04, 0.36 - pull, b, 0.33 + hop(1.6), 1.12);
}

export const CALLERS = {
  // Who is a brave boy? He is not, but nobody tells him.
  'Veterinarian': {
    work(p, t) {
      const look = LATER(round(t, 8));
      kneel(p, 0.95);
      const wag = Math.sin(t * 13) * 0.06;
      hand(p, L, 0.16, 0.6 + sway(t, 1.2) * 0.04, 0.5 + sway(t, 1.2) * 0.05, 0.2);
      between(p, R, look, [-0.12, 0.66 + sway(t, 0.9) * 0.05, 0.5], [-0.3, 0.76, 0.5], 0.3);
      if (look > 0.5) tool(p, 'torch', R, 1.3, 0.3).size = 0.7;
      tool(p, 'dog', BODY, 0, -1.5 + wag, 0, 0.06, 0, 0.74);
      Object.assign(p, { lean: 0.34, nod: 0.28, tilt: sway(t, 3.1) * 0.2, look: -0.2 * look });
    },
    walk(p) {
      hand(p, L, 0.14, 1.0, 0.28, 0.3);
      hand(p, R, -0.12, 1.02, 0.3, 0.3);
      tool(p, 'cat', BODY, 0, 0.5, 0, 0.02, 1.0, 0.3);
    },
  },
  // They walk. The dogs run.
  'Dog Walker': {
    work(p, t) {
      brace(p, 0.05, 0.06, 0.14);
      pack(p, t, 1);
      Object.assign(p, { lean: -0.12, nod: 0.22, look: sway(t, 2.7) * 0.5, twist: sway(t, 1.3) * 0.1 });
    },
    walk(p, t) {
      pack(p, t, 1);
      p.lean = -0.06;
    },
  },
  // Back to you in the studio. Are we back? Hello?
  'News Reporter': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [ask, ear] = [FIRST(u), LATER(u)];
      between(p, R, ask, [-0.04, 1.36, 0.26], [-0.12, 1.42, 0.72], 0.3);
      tool(p, 'newsmic', R, mix(-0.5, 0.7, ask));
      hand(p, L, mix(0.3 + sway(t, 1.1) * 0.08, 0.12, ear), mix(1.12, 1.6, ear), mix(0.36, 0.04, ear), 0.4);
      Object.assign(p, { look: 0.1, lean: 0.12 * ask, tilt: 0.14 * ear, nod: sway(t, 0.9) * 0.06 });
    },
    walk(p) {
      hand(p, R, -0.12, 1.3, 0.26, 0.2);
      tool(p, 'newsmic', R, -0.3);
    },
  },
  // Beautiful. Now do that again, but as if you meant it.
  'Photographer': {
    work(p, t) {
      const low = LATER(round(t, 7.4));
      const click = FLASH(round(t, 1.8));
      if (low > 0.01) kneel(p, low * 0.9);
      else brace(p, 0.05, 0.08, 0.16);
      const y = 1.55 - 0.36 * low;
      both(p, 0.09, y, 0.27, 0.5);
      tool(p, 'camera', BODY, 0, 0, sway(t, 5) * 0.2, 0, y + 0.02, 0.29);
      if (click > 0.05) tool(p, 'flash', BODY, 0, 0, t, 0, y + 0.1, 0.4).size = click;
      Object.assign(p, { lean: 0.12, tilt: sway(t, 5) * 0.2, twist: sway(t, 3.7) * 0.2 });
    },
    walk(p) {
      hand(p, R, -0.14, 1.24, 0.26, 0.2);
      tool(p, 'camera', R);
    },
  },
  // Subsection nine. Subsection nine! It is always subsection nine.
  'Civil Attorney': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 6.5);
      const [tap, close] = [FIRST(u), LATER(u)];
      hand(p, L, 0.12, 1.16, 0.32);
      tool(p, 'folder', L, mix(-0.75, -0.1, close), 0, 0.1);
      between(p, R, close, [-0.03, 1.2 + TAP(round(t, 0.8)) * 0.05 * tap, 0.36], [-0.16, 1.2, 0.72], 0.2);
      tool(p, 'briefcase', BODY, 0, 1.3, 0, -0.42, 0.36, 0.05);
      Object.assign(p, { nod: mix(0.4, -0.04, close), lean: 0.1 * close, look: 0.08 });
    },
    walk(p) {
      tool(p, 'briefcase', R, 0, 1.57);
      hand(p, L, 0.12, 1.14, 0.3);
      tool(p, 'folder', L, -0.7);
      p.nod = 0.25;
    },
  },
  // It has character. That is the damp.
  'Real Estate Agent': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [show, keys] = [FIRST(u), LATER(u)];
      between(p, L, show, [0.24, 1.04, 0.2], [0.66, 1.52 + sway(t, 1.1) * 0.05, 0.06], 0.3);
      between(p, R, keys, [-0.24, 1.04, 0.2], [-0.12, 1.5, 0.52], 0.2);
      if (keys > 0.3) tool(p, 'carkey', R, 0, 0, Math.PI + sway(t, 0.4) * 0.4, 0, -0.04).size = 1.5;
      along(p, 'soldsign', -0.6, 1.46, 0.3, -0.6, 0, 0.32);
      Object.assign(p, { look: mix(p.look, 0.7, show), nod: -0.08, lean: 0.08 * keys, twist: 0.2 * show });
    },
    walk(p) { shoulder(p, 'soldsign', 1.1); },
  },
  // It started here. It always starts with the toaster.
  'Fire Investigator': {
    work(p, t) {
      kneel(p, 0.95);
      const [x, note] = [sway(t, 4.3) * 0.2, LATER(round(t, 9))];
      between(p, R, note, [-0.08 + x, 0.62, 0.56], [-0.08, 0.9, 0.42], 0.3);
      if (note < 0.5) tool(p, 'magnifier', R, 1.7);
      else tool(p, 'pen', R, 0.4);
      hand(p, L, 0.17, 0.82, 0.38);
      tool(p, 'pad', L, -0.8);
      tool(p, 'embers', BODY, 0, 0.6, 0, 0, 0, 0.92);
      tool(p, 'marker', BODY, 0, 0.3, 0, 0.45, 0, 0.6);
      Object.assign(p, { lean: 0.46 - note * 0.24, nod: 0.28, look: x * (1 - note), twist: x * 0.4 });
    },
    walk(p) {
      hand(p, L, 0.14, 1.12, 0.3);
      tool(p, 'pad', L, -0.8);
      tool(p, 'magnifier', R, 2.9);
    },
  },
  // Just one more thing.
  'Detective': {
    work(p, t) {
      idle(p, t);
      const aha = LATER(round(t, 8));
      hand(p, L, 0.12, 1.14, 0.31);
      tool(p, 'pad', L, -0.7);
      between(p, R, aha, [-0.02, 1.47 + sway(t, 1.3) * 0.02, 0.21], [-0.26, 1.72, 0.34], 0.4);
      if (aha > 0.5) tool(p, 'pen', R);
      Object.assign(p, { nod: mix(0.2, -0.1, aha), tilt: mix(0.16, 0, aha), look: sway(t, 5.7) * 0.55 * (1 - aha) });
    },
    walk(p) {
      hand(p, L, 0.12, 1.12, 0.3);
      tool(p, 'pad', L, -0.7);
      p.nod = 0.2;
    },
  },
  // Quiet tonight. Do not write that down.
  'Private Security': {
    work(p, t) {
      idle(p, t);
      const call = FIRST(round(t, 8));
      const aim = sway(t, 5.1) * 0.8;
      hand(p, R, -0.24 + aim * 0.12, 1.3, 0.34, 0.15);
      tool(p, 'torch', R, 1.5, aim);
      between(p, L, call, [0.24, 1.0, 0.2], [0.07, 1.46, 0.24], 0.4 * call);
      tool(p, 'radio', L, mix(0.2, -0.2, call));
      Object.assign(p, { look: aim, tilt: 0.1 * call, twist: aim * 0.3 });
    },
    walk(p, t) {
      hand(p, R, -0.25, 1.24, 0.32, 0.15);
      tool(p, 'torch', R, 1.7, sway(t, 3.7) * 0.6);
      tool(p, 'radio', L);
    },
  },
  // Nobody is ever in a hurry here.
  'Funeral Director': {
    work(p, t) {
      const bow = BOW(round(t, 7));
      brace(p, 0, -0.02, 0);
      const [y, z] = [1.12 - 0.2 * bow, 0.33 + 0.08 * bow];
      both(p, 0.19, y, z, 0.2);
      tool(p, 'wreath', BODY, 0.1 * bow, 0, 0, 0, y + 0.03, z + 0.05);
      Object.assign(p, { lean: 0.42 * bow, nod: 0.14 + 0.24 * bow });
    },
    walk(p) {
      both(p, 0.03, 0.94, 0.22, 0.3);
      p.nod = 0.14;
    },
  },
  // Do not look at it. Look at that!
  'Steel Welder': {
    work(p, t) {
      const x = sway(t, 5.3) * 0.3;
      const hot = Math.sin(t * 2.1) > -0.6 ? 1 : 0;
      brace(p, 0.16, 0.1, 0.12);
      hand(p, R, x - 0.14, 0.94, 0.5, 0.4);
      along(p, 'welder', x - 0.14, 0.94, 0.5, x, 0.68, 0.66);
      hand(p, L, 0.32, 0.8, 0.56, 0.2);
      tool(p, 'trestle', BODY, 0, 0, 0, 0, 0, 0.7);
      along(p, 'girder', 0.8, 0.62, 0.7, -0.8, 0.62, 0.7);
      if (hot) {
        tool(p, 'sparks', BODY, 0, t * 9, 0, x, 0.74, 0.68).size = 0.8 + Math.sin(t * 47) * 0.35;
        tool(p, 'flash', BODY, 0, 0, t * 5, x, 0.75, 0.68).size = 0.35 + Math.sin(t * 61) * 0.14;
      }
      Object.assign(p, { lean: 0.42, nod: 0.36 * hot + 0.12, twist: x * 0.4 });
    },
    walk(p) {
      hand(p, R, -0.3, 1.32, 0.26);
      along(p, 'girder', -0.27, 1.44, 0.68, -0.27, 1.52, -0.8);
    },
  },
  // It is only a long way down if you look.
  'Roofer': {
    work(p, t) {
      const u = round(t, 0.8);
      const lay = LATER(round(t, 7));
      const up = NAIL(u) * (1 - lay);
      kneel(p, 0.95);
      const x = sway(t, 7) * 0.2;
      hand(p, R, x - 0.1, 0.62 + up * 0.4, 0.6 - up * 0.2, 0.4);
      tool(p, 'hammer', R, mix(1.7, 0.1, up));
      hand(p, L, mix(x + 0.12, 0.1, lay), mix(0.5, 0.62, lay), 0.62, 0.2);
      if (lay > 0.05) tool(p, 'shingle', L, 1.2);
      tool(p, 'shingles', BODY, 0, 0, 0, 0, 0, 0.86).size = 1.1;
      Object.assign(p, { lean: 0.4 - up * 0.1, nod: 0.26, twist: x * 0.5 });
    },
    walk(p) {
      hand(p, L, 0.27, 1.02, 0.12);
      tool(p, 'shingle', L, 0, 1.5);
      tool(p, 'nailgun', R, 0.6);
    },
  },
  // Four, eleven, thirty-six. Do not ask how.
  'Locksmith': {
    work(p, t) {
      const open = LATER(round(t, 9));
      kneel(p, 1);
      const turn = sway(t, 1.6);
      between(p, R, open, [-0.02 + turn * 0.04, 0.58 + turn * 0.02, 0.44], [-0.34, 1.16, 0.34], 0.3);
      between(p, L, open, [0.24, 0.62, 0.46], [0.34, 1.16, 0.34], 0.3);
      tool(p, 'safe', BODY, 0, 0, 0, 0.02, 0.1, 0.78).size = 1.15;
      Object.assign(p, { lean: mix(0.62, 0.1, open), tilt: mix(0.6, 0, open), look: mix(-0.5, 0, open), nod: mix(0.1,
        -0.16, open) });
    },
    walk(p, t) {
      hand(p, R, -0.24, 1.06, 0.24);
      tool(p, 'bigkey', R, 0, 0, sway(t, 1.2) * 0.5);
    },
  },
  // There is never just one.
  'Pest Control': {
    work(p, t) {
      const [aim, u] = [sway(t, 3.9) * 0.55, round(t, 8)];
      const stamp = LATER(u);
      brace(p, 0.12, 0.08, 0.14);
      const [x, y, z] = [-0.16 + aim * 0.1, 0.98, 0.36];
      const [tx, ty, tz] = [aim, 0.1, 1.15];
      hand(p, R, x, y, z, 0.3);
      hand(p, L, mix(0.24, 0.32, stamp), mix(0.98, 1.3, stamp), 0.24, 0.4);
      along(p, 'sprayer', x, y, z, tx, ty, tz);
      const far = 0.7 / Math.hypot(tx - x, ty - y, tz - z);
      if (stamp < 0.4) along(p, 'mist', mix(x, tx, far), mix(y, ty, far), mix(z, tz, far), tx, ty - 0.2, tz + 0.2,
        t * 5)
        .size = 0.62 + Math.sin(t * 19) * 0.06;
      if (stamp > 0.02) step(p, R, -0.04, Math.abs(Math.sin(t * 6)) * 0.24 * stamp, 0.16);
      Object.assign(p, { lean: 0.34 * (1 - stamp * 0.5), nod: 0.3, look: aim * 0.7, twist: aim * 0.3 });
    },
    walk(p) { tool(p, 'sprayer', R, 2.6); },
  },
};
