// Parks, beaches, the roadside and the waterfront.
import { BODY, L, R, along, hand, pole, tool } from '../pose.js';
import { brace, idle, mix, round, shoulder, stoop, sway, track } from '../moves.js';
import { lunge } from './care.js';

const FIRST = track(0, 0, 0.08, 1, 0.42, 1, 0.52, 0, 1, 0);
const LATER = track(0, 0, 0.5, 0, 0.6, 1, 0.92, 1, 1, 0);
const SCOOP = track(0, 0, 0.22, 0, 0.42, 1, 0.52, 1.6, 0.64, 1.6, 1, 0);
const LIFT = track(0, 0, 0.14, 0, 0.34, 1, 0.5, 2, 0.68, 2, 0.84, 1, 0.97, 0, 1, 0);
const HURL = track(0, 0, 0.34, -1, 0.46, 1, 0.62, 1, 1, 0);
const FLY = track(0, 0, 0.42, 0, 0.6, 1, 0.76, 1, 0.98, 0, 1, 0);
// Semaphore, by the clock: where each arm points, in eighths of a turn from straight down.
const SIGNS = [[1, 0], [3, 2], [2, 2], [4, 1], [3, 3], [2, 0], [4, 3], [1, 2]];

function saw(p, y, z, tip, shake) {
  hand(p, R, -0.14, y + shake, z - 0.16);
  hand(p, L, 0.1, y + 0.1 + shake, z + 0.12);
  along(p, 'chainsaw', -0.05, y + shake, z - 0.1, -0.05, y + tip, z + 0.9);
}

function box(p, y, z, x = 0) {
  hand(p, L, x + 0.22, y, z);
  hand(p, R, x - 0.22, y, z);
  tool(p, 'box', BODY, 0, 0, 0, x, y, z + 0.06);
}

export const HARBOR = {
  // Something is moving up there.
  'Park Ranger': {
    work(p, t) {
      idle(p, t);
      const down = LATER(round(t, 9));
      const scan = sway(t, 5.5, -0.6, 0.6) * (1 - down);
      const y = mix(1.62, 1.2, down);
      hand(p, L, 0.09, y, mix(0.24, 0.3, down), 0.5 * (1 - down));
      hand(p, R, mix(-0.07, -0.34, down), mix(y, 1.62, down), mix(0.24, 0.6, down), 0.5 * (1 - down));
      tool(p, 'glasses', L, 0, 0, 0, -0.08);
      Object.assign(p, { twist: scan, look: scan, nod: -0.08 });
    },
    walk(p) { hand(p, L, 0.24, 1.0, 0.13, 0.4); },
  },
  // Timber.
  'Arborist': {
    work(p, t) {
      brace(p, 0.08, 0.12, 0.16);
      const cut = sway(t, 4.2, 0, 1);
      const shake = Math.sin(t * 68) * 0.007;
      Object.assign(p, { lean: 0.16 + cut * 0.14, nod: 0.12, twist: sway(t, 6.1) * 0.2 });
      saw(p, mix(1.22, 0.96, cut), 0.44, mix(0.35, -0.2, cut), shake);
    },
    walk(p) { tool(p, 'chainsaw', R, 1.7); },
  },
  // Star jumps. All of you.
  'Recreation Coach': {
    work(p, t) {
      const u = round(t, 9);
      if (u < 0.62) {
        const open = sway(t, 1.05, 0, 1);
        p.rise = Math.sin(open * Math.PI) * 0.09;
        Object.assign(p, { apart: open * 0.36, kneeL: 0.1, kneeR: 0.1, legL: 0.05, legR: 0.05 });
        const a = open * 2.75 + 0.12;
        hand(p, L, 0.17 + Math.sin(a) * 0.66, 1.36 - Math.cos(a) * 0.66, 0.06);
        hand(p, R, -0.17 - Math.sin(a) * 0.66, 1.36 - Math.cos(a) * 0.66, 0.06);
        return;
      }
      idle(p, t);
      const clap = 0.03 + Math.abs(Math.sin(t * 8)) * 0.16;
      hand(p, L, clap, 1.3, 0.42, 0.2);
      hand(p, R, -clap, 1.3, 0.42, 0.2);
      p.nod = sway(t, 0.8) * 0.12;
    },
  },
  // A hand against the sun, and one for whoever has gone out too far.
  'Lifeguard': {
    work(p, t) {
      idle(p, t);
      const call = LATER(round(t, 8));
      const scan = sway(t, 5, -0.6, 0.6);
      hand(p, R, -0.08, 1.7, 0.2, 0.7);
      hand(p, L, mix(0.28, 0.4 - sway(t, 1) * 0.24, call), mix(0.98, 1.94, call), mix(0.08, 0.16, call));
      if (call < 0.05) tool(p, 'can', L, 0.2);
      Object.assign(p, { twist: scan * 0.6, look: scan, nod: -0.04 });
    },
    walk(p) { tool(p, 'can', L, 0.3); },
  },
  // Nothing personal.
  'Parking Enforcement': {
    work(p, t) {
      idle(p, t);
      const serve = LATER(round(t, 6));
      hand(p, L, mix(0.1, 0.16, serve), 1.14, 0.33);
      tool(p, 'pad', L, -0.8);
      hand(p, R, mix(-0.01 + Math.sin(t * 15) * 0.018, -0.1, serve), mix(1.2, 1.0, serve), mix(0.38, 0.74, serve), 0.2);
      tool(p, serve > 0.5 ? 'leaflet' : 'pen', R, mix(-0.4, -1.2, serve));
      Object.assign(p, { nod: 0.34, lean: 0.24 * serve });
    },
    walk(p, t) {
      hand(p, L, 0.12, 1.14, 0.33);
      tool(p, 'pad', L, -0.8);
      p.look = sway(t, 4) * 0.7;
    },
  },
  // Back, back, back, whoa.
  'Tow Operator': {
    work(p, t) {
      const u = round(t, 6);
      const stop = LATER(u) * (u > 0.62 ? 1 : LATER(u));
      brace(p, 0.05, 0.12, 0.02);
      const [a, b] = [sway(t, 0.85, 0, 1) * (1 - stop), sway(t, 0.85, 0, 1) * (1 - stop)];
      hand(p, L, mix(0.32, 0.2, stop), mix(1.14 + a * 0.44, 1.6, stop), mix(0.5 - a * 0.16, 0.42, stop));
      hand(p, R, mix(-0.32, -0.2, stop), mix(1.14 + b * 0.44, 1.6, stop), mix(0.5 - b * 0.16, 0.42, stop));
      Object.assign(p, { lean: mix(-0.06, 0.05, stop), nod: 0.05, look: sway(t, 4.7) * 0.3 });
    },
    walk(p) {
      hand(p, R, -0.18, 1.34, 0.2);
      tool(p, 'hook', BODY, 0, 0, 0, -0.18, 1.44, -0.12);
    },
  },
  // Another foot by morning.
  'Snowplow Driver': {
    work(p, t) {
      const k = SCOOP(round(t, 2.7));
      const up = Math.min(1, k);
      const over = Math.max(0, k - 1) / 0.6;
      brace(p, mix(0.2, 0.05, up), 0.1, 0.2);
      Object.assign(p, { lean: mix(0.55, 0.05, up), twist: over * 0.8, nod: 0.1, look: over * 0.6 });
      const [x, y, z] = [over * 0.95, mix(0.04, 0.72, up) + over * 0.62, mix(1.2, 1.02, up) - over * 0.7];
      pole(p, 'snowshovel', x, y, z, mix(-0.05, -0.14, over), mix(0.98, 1.06, up), mix(0.24, 0.2, up), 0.42, 1.02);
      if (k > 0.05 && over < 0.75) tool(p, 'snow', BODY, 0, 0, 0, x, y + 0.08, z + 0.05);
    },
    walk(p) { shoulder(p, 'snowshovel', 0.95); },
  },
  // Red wire. No, the other red wire.
  'Signal Technician': {
    work(p, t) {
      idle(p, t);
      const check = LATER(round(t, 7));
      hand(p, R, -0.06, 1.46, 0.56, 0.4);
      tool(p, 'driver', R, 1.57).about = Math.sin(t * 6) * 1.2 * (1 - check);
      hand(p, L, 0.15, mix(1.12, 1.34, check), 0.36);
      tool(p, 'meter', L, -0.7);
      Object.assign(p, { nod: mix(-0.06, 0.24, check), look: mix(-0.1, 0.3, check), lean: 0.06 });
    },
    walk(p) { tool(p, 'meter', L); },
  },
  // Round, round, and across to the pier.
  'Ferry Deckhand': {
    work(p, t) {
      const u = round(t, 5);
      const throwing = u > 0.62;
      const k = throwing ? HURL((u - 0.62) / 0.38) : 0;
      if (throwing) lunge(p, Math.max(0, k));
      else brace(p, 0.05, 0.1, 0.08);
      hand(p, L, 0.2, 1.02, 0.28);
      tool(p, 'rope', L);
      const a = t * 7.4;
      const [x, y, z] = throwing ? [-0.3, 1.45 + k * 0.1, 0.05 + k * 0.6]
        : [-0.36 + Math.cos(a) * 0.1, 1.66, 0.1 + Math.sin(a) * 0.1];
      hand(p, R, x, y, z);
      if (throwing) along(p, 'line', x, y, z, x + 0.1, y - 0.5 + k * 0.6, z + 1.2 * k);
      else tool(p, 'loop', BODY, 0, -a, 0, x + Math.cos(a) * 0.3, y + 0.16, z + Math.sin(a) * 0.3);
      Object.assign(p, { twist: throwing ? -k * -0.3 : -0.2, look: 0, nod: -0.1 });
    },
    walk(p) {
      hand(p, R, -0.19, 1.36, 0.16);
      tool(p, 'rope', BODY, 0, 1.57, 0, -0.2, 1.42, 0);
    },
  },
  // Two flags, eight positions, and somebody out there who can read them.
  'Harbor Pilot': {
    work(p, t) {
      idle(p, t);
      const at = t / 1.15;
      const i = Math.floor(at);
      const k = Math.min(1, (at - i) * 3.2);
      const ease = k * k * (3 - 2 * k);
      for (const side of [L, R]) {
        const from = SIGNS[i % SIGNS.length][side];
        const a = (mix(from, SIGNS[(i + 1) % SIGNS.length][side], ease) * Math.PI) / 4 + 0.16;
        const way = side ? -1 : 1;
        hand(p, side, way * (0.17 + Math.sin(a) * 0.62), 1.36 - Math.cos(a) * 0.62, 0.16);
        tool(p, 'flag', side, 0, 0, -way * (Math.PI - a) + (way > 0 ? Math.PI : -Math.PI) * 0);
        p.tools[p.count - 1].rz = way * (a - Math.PI);
      }
      p.look = p.twist = 0;
    },
    walk(p) {
      hand(p, L, 0.06, 0.96, -0.17);
      hand(p, R, -0.06, 0.96, -0.17);
    },
  },
  // Up on the shoulder, and down on the pile.
  'Dockworker': {
    work(p, t) {
      const k = LIFT(round(t, 5.5));
      const [low, high] = [Math.max(0, 1 - k), Math.max(0, k - 1)];
      stoop(p, low);
      if (high) brace(p, 0.04 + Math.sin(high * Math.PI) * 0.08, 0.08, 0.06);
      box(p, mix(0.4, 1.02, Math.min(1, k)) + high * 0.84, mix(0.58, 0.4, Math.min(1, k)) - high * 0.3);
      p.nod += high * 0.1;
    },
    walk(p) {
      hand(p, L, 0.16, 1.1, 0.37);
      hand(p, R, -0.16, 1.1, 0.37);
      tool(p, 'truck', BODY, -0.42, 0, 0, 0, 0, 0.87);
      p.lean = 0.1;
    },
  },
  // Catch!
  'Water Rescue': {
    work(p, t) {
      const u = round(t, 4.6);
      const [k, out] = [HURL(u), FLY(u)];
      lunge(p, 0.4 + Math.max(0, k) * 0.6);
      Object.assign(p, { twist: -k * -0.5, lean: 0.12 + Math.max(0, k) * 0.2, nod: -0.05 });
      const [x, y, z] = [-0.34, 0.95 + Math.max(0, k) * 0.5, 0.1 + k * 0.52];
      hand(p, R, x, y, z);
      hand(p, L, 0.22, 1.05, 0.36);
      tool(p, 'rope', L);
      const [rx, ry, rz] = [x * (1 - out * 0.6), mix(y - 0.3, 0.25, out) + Math.sin(out * Math.PI) * 0.7,
        z + out * 2.6];
      tool(p, 'ring', BODY, out * 1.45, 0, 0, rx, ry, rz);
      if (out > 0.02) along(p, 'cord', 0.22, 1.05, 0.36, rx, ry, rz);
    },
    walk(p) { tool(p, 'ring', R, 0, 1.4, 0, 0, -0.28); },
  },
};

