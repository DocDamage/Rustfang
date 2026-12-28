// Shops, days out, and evenings.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { idle, mix, round, stoop, sway, track } from '../moves.js';

const FIRST = track(0, 0, 0.08, 1, 0.42, 1, 0.52, 0, 1, 0);
const LATER = track(0, 0, 0.5, 0, 0.6, 1, 0.92, 1, 1, 0);
const BOW = track(0, 0, 0.55, 0, 0.68, 1, 0.84, 1, 0.96, 0, 1, 0);
const LIFT = track(0, 0, 0.15, 0, 0.35, 0.5, 0.5, 1, 0.62, 1, 0.78, 0.5, 0.94, 0, 1, 0);
const OLLIE = track(0, 0, 0.3, 0, 0.42, 1, 0.52, 1, 0.66, 0, 1, 0);
const CROUCH = track(0, 0, 0.12, 0.3, 0.28, 1, 0.38, 0, 0.62, 0, 0.7, 0.8, 0.9, 0.3, 1, 0);
const KICK = track(0, 0, 0.45, 0, 0.6, 1, 0.75, 1, 1, 0);

function crate(p, y, z) {
  hand(p, L, 0.24, y, z);
  hand(p, R, -0.24, y, z);
  tool(p, 'crate', BODY, 0, 0, 0, 0, y, z + 0.04);
}

function push(p, t = 0) {
  hand(p, L, 0.19, 1.0, 0.4);
  hand(p, R, -0.19, 1.0, 0.4);
  tool(p, 'stroller', BODY, 0, 0, 0, 0, 0, 0.92 + t);
  p.lean = 0.08;
}

function onBoard(p, sink, k = 0) {
  p.turn = -Math.PI / 2;
  p.drop = 0.1 + sink * 0.24;
  step(p, L, 0.16, 0.1, 0);
  step(p, R, -0.16, 0.1 * (1 - k), k * 0.16);
}

function tray(p) {
  hand(p, L, 0.24, 1.0, 0.36);
  tool(p, 'tray', BODY, 0, 0, 0, 0, 1.0, 0.36);
}

export const LEISURE = {
  // Get them while they are hot.
  'Street Vendor': {
    work(p, t) {
      idle(p, t);
      const call = FIRST(round(t, 5));
      tray(p);
      hand(p, R, mix(-0.12, -0.36, call), mix(1.14, 1.78 + sway(t, 0.7) * 0.05, call), mix(0.4, 0.2, call), 0.1);
      tool(p, 'hotdog', R, 0, 0, sway(t, 0.7) * 0.4 * call);
      Object.assign(p, { nod: mix(0.3, -0.15, call), look: sway(t, 6) * 0.7 * call, twist: sway(t, 6) * 0.2 });
    },
    walk(p) {
      tray(p);
      hand(p, R, -0.24, 1.0, 0.36);
    },
  },
  // Pours from high up, because they can.
  'Barista': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 6);
      const [pour, give] = [FIRST(u), LATER(u)];
      hand(p, L, mix(0.05, 0.1, give), mix(1.08, 1.16, give), mix(0.36, 0.66, give));
      tool(p, 'cup', L);
      hand(p, R, -0.07, mix(1.16, 1.44 + sway(t, 0.9) * 0.03, pour), 0.36, 0.4 * pour);
      tool(p, 'jug', R, 0, 0, -1.15 * pour);
      Object.assign(p, { nod: mix(0.05, 0.34, pour), lean: 0.08 * give, tilt: 0.12 * pour });
    },
    walk(p) {
      hand(p, L, 0.16, 1.1, 0.32);
      hand(p, R, -0.16, 1.1, 0.32);
      tool(p, 'cup', L);
      tool(p, 'cup', R);
    },
  },
  // Taxi! And then, welcome.
  'Hotel Door Attendant': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7.5);
      const [hail, bow] = [FIRST(u), BOW(u)];
      hand(p, R, mix(-0.26, -0.34, hail), mix(0.92, 1.96 + sway(t, 0.7) * 0.05, hail), mix(0.05, 0.16, hail));
      hand(p, L, mix(0.1, 0.64, bow), mix(0.98, 1.0, bow), mix(0.26, 0.3, bow));
      Object.assign(p, { lean: 0.55 * bow, nod: 0.15 * bow, look: mix(sway(t, 3) * 0.6 * hail, 0.3, bow),
        twist: 0.2 * bow });
    },
    walk(p) { hand(p, R, -0.08, 0.98, -0.16); },
  },
  // Oranges, up from the floor and onto the shelf.
  'Grocery Clerk': {
    work(p, t) {
      const up = LIFT(round(t, 5));
      stoop(p, Math.max(0, 1 - up * 2) * 0.9);
      const high = Math.max(0, up * 2 - 1);
      crate(p, mix(0.42, 1.0, Math.min(1, up * 2)) + high * 0.4, mix(0.56, 0.4, Math.min(1, up * 2)) + high * 0.16);
      p.nod += 0.1;
    },
    walk(p) { crate(p, 1.0, 0.38); },
  },
  // Jogs on the spot, then holds a foot behind them.
  'Morning Runner': {
    gait: 'jog',
    work(p, t) {
      const u = round(t, 8);
      if (u < 0.55) {
        const s = Math.sin(t * 9.5);
        Object.assign(p, { kneeL: 0.3 + Math.max(0, s) * 1.1, kneeR: 0.3 + Math.max(0, -s) * 1.1, lean: 0.06,
          legL: 0.15 + Math.max(0, s) * 0.55, legR: 0.15 + Math.max(0, -s) * 0.55, rise: Math.abs(s) * 0.03,
          armL: -s * 0.6, armR: s * 0.6, elbowL: 1.6, elbowR: 1.6, twist: s * 0.12 });
        return;
      }
      const k = Math.min(1, (u - 0.55) * 12) * Math.min(1, (1 - u) * 12);
      const right = Math.floor(t / 8) % 2;
      Object.assign(p, right ? { legR: -0.1 * k, kneeR: 2.25 * k } : { legL: -0.1 * k, kneeL: 2.25 * k });
      hand(p, right ? R : L, (right ? -1 : 1) * 0.14, mix(0.8, 0.66, k), mix(0.1, -0.26, k));
      hand(p, right ? L : R, (right ? 1 : -1) * 0.62, 1.3, 0.12);
    },
  },
  // Smile! One more. And one of that.
  'Tourist': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [snap, point] = [FIRST(u), LATER(u)];
      const y = mix(1.2, 1.6, snap);
      p.drop = 0.18 * snap;
      hand(p, L, 0.08, y, mix(0.3, 0.27, snap), 0.4 * snap);
      hand(p, R, mix(-0.08, -0.3, point), mix(y, 1.7, point), mix(mix(0.3, 0.27, snap), 0.6, point), 0.4 * snap);
      tool(p, 'camera', L, 0, 0, 0, -0.08);
      Object.assign(p, { nod: mix(-0.1, -0.35, point), lean: 0.12 * snap, look: mix(0, -0.35, point),
        twist: sway(t, 7) * 0.2 });
    },
    walk(p, t) {
      hand(p, L, 0.1, 1.18, 0.3);
      tool(p, 'camera', L, 0, 0, 0, -0.08);
      Object.assign(p, { look: sway(t, 5) * 0.9, nod: -0.25 });
    },
  },
  // Pops it, spins it, lands it. Mostly.
  'Skater': {
    gait: 'skate',
    flee: true,
    work(p, t) {
      const u = round(t, 2.6);
      const up = OLLIE(u);
      onBoard(p, CROUCH(u));
      p.rise = up * 0.42;
      p.look = 1.1;
      for (const side of [L, R]) p.feet[side].y += up * 0.12;
      hand(p, L, 0.5 + up * 0.12, 1.12 + up * 0.35, 0.12);
      hand(p, R, -0.5 - up * 0.12, 1.12 + up * 0.35, 0.12);
      const flip = Math.min(1, Math.max(0, (u - 0.3) / 0.36)) * Math.PI * 2;
      tool(p, 'board', BODY, 0, Math.PI / 2, flip, 0, 0.05, 0);
    },
    walk(p, t) {
      const kick = KICK(round(t, 2.4));
      onBoard(p, 0.3 + kick * 0.25, 0);
      step(p, L, 0.16, 0.1, 0);
      step(p, R, mix(-0.16, -0.5, kick), 0.1 - Math.sin(kick * Math.PI) * 0.06, 0.06 * kick);
      hand(p, L, 0.46, 1.05 + sway(t, 1.7) * 0.08, 0.16);
      hand(p, R, -0.46, 1.08 - sway(t, 1.7) * 0.08, 0.1);
      Object.assign(p, { look: 1.1, lean: 0.16 });
      tool(p, 'board', BODY, 0, Math.PI / 2, 0, 0, 0.05, 0);
    },
  },
  // Peekaboo.
  'Local Parent': {
    flee: true,
    work(p, t) {
      idle(p, t);
      const u = round(t, 5);
      const peek = FIRST(u);
      push(p, sway(t, 1.3) * 0.05 * (1 - peek));
      p.lean = 0.12 + peek * 0.4;
      if (peek > 0.03) {
        const open = Math.max(0, Math.sin(t * 5)) * 0.16;
        hand(p, L, mix(0.19, 0.07 + open, peek), mix(1, 1.4, peek), mix(0.4, 0.52, peek), 0.3);
        hand(p, R, mix(-0.19, -0.07 - open, peek), mix(1, 1.4, peek), mix(0.4, 0.52, peek), 0.3);
      }
      p.nod = 0.25;
    },
    walk(p) { push(p); },
  },
  // Any requests?
  'Jazz Musician': {
    work(p, t) {
      const [beat, bar] = [sway(t, 1.1), sway(t, 4.4)];
      const high = Math.max(0, sway(t, 8.8)) ** 2;
      p.drop = 0.03 + Math.max(0, beat) * 0.04;
      step(p, L, 0.04, Math.max(0, beat) * 0.03, 0.12);
      step(p, R, -0.04, 0, -0.04);
      Object.assign(p, { sway: bar * 0.09, twist: bar * 0.22, lean: mix(0.14, -0.24, high), nod: mix(0.16, -0.12,
        high) });
      const y = high * 0.12;
      hand(p, L, 0.03, 1.26 + y, 0.3 + y);
      hand(p, R, -0.1, 0.98 + y, 0.34 + y);
      tool(p, 'sax', BODY, -0.18 - high * 0.35, bar * 0.2, 0.08, -0.03, 1.08 + y, 0.33 + y);
    },
    walk(p) { tool(p, 'sax', R, 0.2, 1.4); },
  },
  // Yes, but what does it mean?
  'Gallery Visitor': {
    work(p, t) {
      idle(p, t);
      const frame = LATER(round(t, 9));
      hand(p, L, mix(-0.1, 0.17, frame), mix(1.14, 1.58, frame), mix(0.27, 0.56, frame), 0.2);
      hand(p, R, mix(-0.01, -0.17, frame), mix(1.47 + sway(t, 1.6) * 0.012, 1.58, frame), mix(0.21, 0.56, frame), 0.1);
      Object.assign(p, { tilt: sway(t, 5) * 0.22, nod: 0.02, lean: mix(-0.04, -0.12, frame) });
      p.shift = -0.03 * frame;
    },
    walk(p) {
      hand(p, L, 0.05, 0.96, -0.17);
      hand(p, R, -0.05, 0.96, -0.17);
    },
  },
  // Still dancing.
  'Night Owl': {
    work(p, t) {
      const [beat, bar] = [sway(t, 0.96), sway(t, 1.92)];
      p.drop = 0.05 + Math.max(0, beat) * 0.07;
      step(p, L, 0.06, Math.max(0, bar) * 0.09, 0.02);
      step(p, R, -0.06, Math.max(0, -bar) * 0.09, 0.02);
      const pump = Math.floor(t / 7.68) % 2;
      hand(p, L, 0.3 + bar * 0.08, pump ? 1.86 + beat * 0.12 : 1.2 + bar * 0.2, 0.28, 0.2);
      hand(p, R, -0.3 + bar * 0.08, pump ? 1.86 - beat * 0.12 : 1.2 - bar * 0.2, 0.28, 0.2);
      Object.assign(p, { sway: bar * 0.13, twist: bar * 0.4, nod: beat * 0.16, look: bar * 0.3, shift: beat * 0.02 });
    },
  },
  // In my day this was all streetcars.
  'Grandparent': {
    gait: 'cane',
    work(p, t) {
      idle(p, t);
      const angry = LATER(round(t, 8));
      p.lean = 0.2 - angry * 0.1;
      p.nod = -0.12;
      if (angry < 0.02) {
        hand(p, L, 0.02, 0.9, 0.36);
        hand(p, R, -0.02, 0.9, 0.36);
        along(p, 'cane', 0, 0, 0.42, 0, 0.9, 0.36);
        return;
      }
      const shake = sway(t, 0.38) * 0.1 * angry;
      hand(p, L, mix(0.02, 0.27, angry), mix(0.9, 1.0, angry), mix(0.36, 0.08, angry), 0.6);
      const [x, y, z] = [mix(-0.02, -0.3, angry), mix(0.9, 1.56 + shake, angry), mix(0.36, 0.4, angry)];
      hand(p, R, x, y, z);
      along(p, 'cane', x + 0.05 * angry, mix(0, y + 0.86, angry), mix(0.42, z + 0.3, angry), x, y, z);
    },
    walk(p, t, beat = 0) {
      const z = 0.26 + Math.sin(beat) * 0.16;
      hand(p, R, -0.27, 0.92, z);
      along(p, 'cane', -0.29, Math.max(0, Math.cos(beat)) * 0.07, z + 0.05 + Math.sin(beat) * 0.12, -0.27, 0.92, z);
      Object.assign(p, { lean: 0.18, nod: -0.1 });
    },
  },
};

