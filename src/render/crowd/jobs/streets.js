// Emergency services, public works and utilities at work. `work` is what they do when they stop, and `walk` what they
// carry on the way. Every `t` is in seconds.
import { BODY, L, R, along, hand, pole, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, shoulder, stoop, sway, track } from '../moves.js';

const CALL = track(0, 0, 0.1, 1, 0.42, 1, 0.52, 0, 1, 0);
const FLOW = track(0, 0, 0.44, 0, 0.54, 1, 0.92, 1, 1, 0);
const LOW = track(0, 1, 0.12, 1, 0.38, 0, 0.6, 0, 0.88, 1, 1, 1);
const HEFT = track(0, -0.8, 0.2, -0.8, 0.8, 0.8, 1, 0.8);
const DRILL = track(0, 1, 0.72, 1, 0.78, 0, 0.95, 0, 1, 1);
const HAUL = track(0, 0, 0.6, 1, 1, 0);
const WRENCH = track(0, 0, 0.55, 1, 0.8, 1, 1, 0);

/** The back of a hand across the forehead. */
export function wipe(p, k) {
  hand(p, R, mix(-0.3, sway(k, 0.5, -0.08, 0.08), k), mix(1, 1.64, k), mix(0.2, 0.2, k), 0.8 * k);
  p.nod = -0.15 * k;
}

export const STREETS = {
  // Thumbs in the belt, and now and then a word into the radio.
  'Patrol Officer': {
    work(p, t) {
      idle(p, t);
      const call = CALL(round(t, 9));
      hand(p, L, 0.25, 0.98, 0.13, 0.5);
      hand(p, R, mix(-0.25, 0.13, call), mix(0.98, 1.38, call), mix(0.13, 0.2, call), 0.2);
      p.look = mix(p.look * 2.4, 0.45, call);
      p.tilt = -0.2 * call;
    },
    walk(p) { hand(p, L, 0.25, 0.98, 0.12, 0.5); },
  },
  // Leaning into a charged hose, sweeping it over whatever is burning.
  'Firefighter': {
    work(p, t) {
      brace(p, 0.12, 0.1, 0.2);
      const [aim, up] = [sway(t, 5.4, -0.5, 0.5), sway(t, 3.7, 0.12, 0.5)];
      const kick = Math.sin(t * 41) * 0.008;
      const [sx, cz] = [Math.sin(aim), Math.cos(aim)];
      const [x, y, z] = [-0.1, 1.02 + kick, 0.26 + kick];
      Object.assign(p, { lean: 0.16, twist: aim * 0.5, look: aim, nod: -up * 0.4 });
      pole(p, 'nozzle', x, y, z, x + sx, y + up, z + cz, 0.42, 0.08);
      const far = 0.58 / Math.hypot(1, up);
      along(p, 'jet', x + sx * far, y + up * far, z + cz * far, x + sx * 2, y + up * 1.9, z + cz * 2, t * 9).size =
        1 + Math.sin(t * 23) * 0.06;
      tool(p, 'hose', BODY);
    },
    walk(p) { shoulder(p, 'axe', 0.5); },
  },
  // On one knee over an open kit, with somebody waiting.
  'Paramedic': {
    work(p, t) {
      kneel(p);
      const [a, b] = [sway(t, 1.1), sway(t, 1.1, -1, 1, 0.4)];
      Object.assign(p, { lean: 0.42, nod: 0.25 + a * 0.05, twist: sway(t, 4.3) * 0.12 });
      hand(p, L, 0.12, 0.38 + a * 0.07, 0.6 + b * 0.05);
      hand(p, R, -0.1, 0.38 + b * 0.07, 0.6 + a * 0.05);
      tool(p, 'medkit', BODY, 0, 0, 0, 0, 0.34, 0.66);
    },
    walk(p) { tool(p, 'medkit', R); },
  },
  // One lane held with a flat palm while the other is waved through.
  'Traffic Agent': {
    work(p, t) {
      idle(p, t);
      const go = FLOW(round(t, 8));
      const beck = sway(t, 0.95);
      hand(p, L, mix(0.24, 0.62, go), mix(1.46, 1.3, go), mix(0.66, 0.12, go), 0.4);
      hand(p, R, mix(-0.66, -0.3 + beck * 0.3, go), mix(1.36, 1.24 + beck * 0.2, go), mix(0.12, 0.45, go), 0.4);
      tool(p, 'wand', R, mix(0, 0.4 - beck * 0.8, go), 0, mix(1.35, 0.5 - beck * 0.7, go));
      p.twist = mix(0.16, -0.25, go);
      p.look = mix(0.1, -0.7, go);
    },
    walk(p) { tool(p, 'wand', R, 2.9); },
  },
  // From one heap to the other, a bag at a time.
  'Sanitation': {
    work(p, t) {
      const u = round(t, 3.4);
      const [low, turn] = [LOW(u), HEFT(u) * (Math.floor(t / 3.4) % 2 ? -1 : 1)];
      stoop(p, low * 0.75);
      const y = mix(1.02, 0.62, low);
      const [x, z] = [Math.sin(turn) * 0.52, Math.cos(turn) * 0.52];
      p.twist = turn * 0.75;
      p.look = turn;
      hand(p, L, x + 0.07, y, z);
      hand(p, R, x - 0.07, y, z);
      tool(p, 'sack', BODY, sway(t, 1.7) * 0.1, turn, 0, x, y, z);
    },
    walk(p) {
      hand(p, R, -0.18, 1.36, 0.2);
      tool(p, 'sack', BODY, 0.25, 0, 0, -0.2, 1.42, -0.26);
    },
  },
  // Four seconds of jackhammer, then a breather.
  'Road Crew': {
    work(p, t) {
      const u = round(t, 7.5);
      const on = DRILL(u);
      const shake = Math.sin(t * 75) * 0.012 * on;
      brace(p, 0.1 + shake * 0.6, 0.12, 0.06);
      Object.assign(p, { lean: 0.2 * on, nod: 0.3 * on, sway: shake, look: (1 - on) * 0.4 });
      hand(p, L, 0.24, 1.04 + shake, 0.42, 0.3);
      hand(p, R, -0.24, 1.04 + shake, 0.42, 0.3);
      if (on < 0.98) wipe(p, 1 - on);
      tool(p, 'jackhammer', BODY, 0, 0, shake * 0.4, 0, shake, 0.42);
    },
    walk(p) { tool(p, 'cone', R); },
  },
  // Drawing the leaves in.
  'Parks Gardener': {
    work(p, t) {
      const pull = HAUL(round(t, 1.7));
      const side = sway(t, 11, -0.35, 0.35);
      brace(p, 0.05, 0.05, 0.14);
      Object.assign(p, { lean: mix(0.42, 0.12, pull), twist: side, nod: 0.2, look: side });
      const z = mix(1.25, 0.62, pull);
      pole(p, 'rake', side * z * 1.1, 0.02 + (1 - pull) * 0.05, z, side * 0.2, 1.24, mix(0.34, 0.16, pull), 1.36,
        0.92, side);
    },
    walk(p) { shoulder(p, 'rake', 1.1); },
  },
  // Never quite finished.
  'Street Cleaner': {
    work(p, t) {
      brace(p, 0.04, 0.05, 0.1);
      this.sweep(p, t);
    },
    walk(p, t) { this.sweep(p, t); },
    sweep(p, t) {
      const x = sway(t, 1.35, -0.42, 0.42);
      Object.assign(p, { lean: 0.16, twist: x * 0.6, nod: 0.25, look: x * 0.5 });
      pole(p, 'broom', x, 0.02, 0.78 - Math.abs(x) * 0.25, x * 0.1 + 0.05, 1.24, 0.27, 1.3, 0.86, x * 0.7);
    },
  },
  // A long yellow stick up at the line, at arm's length for good reason.
  'Power Lineworker': {
    work(p, t) {
      brace(p, 0.05, 0.08, 0.14);
      const [x, up] = [sway(t, 4.3, -0.16, 0.16), sway(t, 2.6, 0, 0.12)];
      Object.assign(p, { lean: -0.1, nod: -0.5, look: x, twist: x * 0.8 });
      pole(p, 'hotstick', -0.08, 0.98 + up, 0.28, x, 3.3 + up, 0.9, 0.72, 0.16, t * 0.8);
    },
    walk(p) { shoulder(p, 'hotstick', 1.9, true); },
  },
  // Round and round on the main valve.
  'Water Mains': {
    work(p, t) {
      const a = mix(-0.85, 0.85, WRENCH(round(t, 2.3)));
      brace(p, 0.12, 0.13, 0.08);
      Object.assign(p, { lean: 0.22, twist: a * 0.55, nod: 0.25, look: a * 0.3 });
      const [x, z] = [Math.cos(a) * 0.3, Math.sin(a) * 0.3];
      hand(p, L, x, 1.03, 0.44 - z, 0.3);
      hand(p, R, -x, 1.03, 0.44 + z, 0.3);
      tool(p, 'key', BODY, 0, a, 0, 0, 0, 0.44);
    },
    walk(p) { shoulder(p, 'key', 0.75); },
  },
  // Something heavy coming up on a rope, hand over hand.
  'Sewer Tech': {
    work(p, t) {
      const [a, b] = [HAUL(round(t, 1.5)), HAUL(round(t, 1.5, 0.5))];
      brace(p, 0.14, 0.14, 0.05);
      Object.assign(p, { lean: 0.38, nod: 0.35, sway: (a - b) * 0.08, twist: (b - a) * 0.12 });
      const rope = (k) => [0.74 + k * 0.5, 0.52 - k * 0.1];
      hand(p, L, 0.02 + (1 - a) * 0.05, ...rope(a));
      hand(p, R, -0.02 - (1 - b) * 0.05, ...rope(b));
      along(p, 'line', 0, 0, 0.58, 0, 1.3, 0.4);
      tool(p, 'cover', BODY, 0, 0, 0, 0.42, 0, 0.7);
    },
    walk(p) { tool(p, 'torch', R, 1.7); },
  },
  // One more quarter turn.
  'Gas Fitter': {
    work(p, t) {
      kneel(p);
      const a = mix(-0.5, 0.75, WRENCH(round(t, 1.9)));
      Object.assign(p, { lean: 0.36, nod: 0.15, twist: a * 0.25 });
      const [x, z] = [-Math.sin(a) * 0.36, 0.62 - Math.cos(a) * 0.36];
      hand(p, L, 0.07, 0.36, 0.6);
      hand(p, R, x, 0.47, z);
      along(p, 'wrench', 0, 0.47, 0.62, x, 0.47, z);
      tool(p, 'riser', BODY, 0, 0, 0, 0, 0, 0.62);
    },
    walk(p) { tool(p, 'wrench', R, 2.9); },
  },
};
