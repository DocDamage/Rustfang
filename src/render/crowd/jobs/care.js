// Schools, hospitals, inspections, deliveries and trades.
import { BODY, L, R, along, hand, pole, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, shoulder, sway, track } from '../moves.js';
import { wipe } from './streets.js';

const FIRST = track(0, 0, 0.08, 1, 0.42, 1, 0.52, 0, 1, 0);
const LATER = track(0, 0, 0.5, 0, 0.6, 1, 0.92, 1, 1, 0);
const TAP = track(0, 0, 0.5, 0, 0.62, 1, 0.75, 0, 1, 0);
const KNOCK = track(0, 0, 0.45, 1, 0.6, 0, 1, 0);
const RATCHET = track(0, 0, 0.5, 1, 0.8, 0, 1, 0);
const [NY, NZ] = [track(0, 1.9, 0.5, 2.1, 0.64, 0.3, 0.86, 0.3, 1, 1.9), track(0, 0.1, 0.5, -0.2, 0.64, 1.3, 0.86, 1.3,
  1, 0.1)];

export const CARE = {
  // Eyes up here.
  'School Teacher': {
    work(p, t) {
      idle(p, t);
      const point = FIRST(round(t, 6));
      const beat = sway(t, 0.9) * (1 - point);
      hand(p, L, 0.16, 1.16, 0.33);
      tool(p, 'book', L, -0.8, 0.2);
      hand(p, R, mix(-0.24, -0.5, point), mix(1.24 + beat * 0.1, 1.62, point), mix(0.4, 0.36, point), 0.3);
      tool(p, 'pointer', R, mix(0.5, 0.2, point), 0, mix(0.2, 0.7, point));
      Object.assign(p, { nod: mix(0.32, -0.12, point), look: mix(0.1, -0.45, point) });
    },
    walk(p) {
      hand(p, L, 0.2, 1.04, 0.2);
      tool(p, 'shutbook', L, 0, 1.2);
    },
  },
  // Shh.
  'Librarian': {
    work(p, t) {
      idle(p, t);
      const hush = FIRST(round(t, 6.5));
      hand(p, L, 0.1, 1.0, 0.32);
      tool(p, 'books', BODY, 0, 0.1, 0, 0.08, 1.0, 0.36);
      hand(p, R, mix(-0.03, -0.01, hush), mix(1.3, 1.55, hush), mix(0.38, 0.24, hush), 0.4 * hush);
      Object.assign(p, { lean: 0.12 * hush, nod: mix(0.3, -0.05, hush), look: sway(t, 6.5) * 0.5 });
    },
    walk(p) {
      hand(p, L, 0.12, 0.98, 0.3);
      hand(p, R, -0.12, 0.98, 0.3);
      tool(p, 'books', BODY, 0, 0, 0, 0, 0.98, 0.34);
    },
  },
  // Nobody moves until they are all across.
  'Crossing Guard': {
    work(p, t) {
      idle(p, t);
      const go = LATER(round(t, 7));
      const wave = sway(t, 0.85) * go;
      hand(p, R, -0.3, 1.6 + sway(t, 1.9) * 0.02, 0.32, 0.2);
      tool(p, 'paddle', R, 0, sway(t, 2.6) * 0.25);
      hand(p, L, mix(0.7, 0.36 + wave * 0.24, go), mix(1.36, 1.2 + wave * 0.12, go), mix(0.1, 0.42, go), 0.3);
      p.look = mix(-0.2, 0.7, go);
    },
    walk(p) {
      hand(p, R, -0.26, 1.02, 0.26);
      tool(p, 'paddle', R, 0.15);
    },
  },
  // Figures of eight, and mind the bucket.
  'Custodian': {
    work(p, t) {
      brace(p, 0.06, 0.08, 0.12);
      const [x, z] = [sway(t, 1.9, -0.4, 0.4), 0.74 + sway(t, 0.95) * 0.12];
      Object.assign(p, { lean: 0.2, twist: x * 0.55, nod: 0.26, look: x * 0.4, sway: x * 0.08 });
      pole(p, 'mop', x, 0.03, z, x * 0.1 + 0.04, 1.25, 0.27, 1.32, 0.84, x);
      tool(p, 'bucket', BODY, 0, 0, 0, 0.62, 0, 0.3);
    },
    walk(p) { shoulder(p, 'mop', 1.05); },
  },
  // Just a little scratch.
  'ER Nurse': {
    work(p, t) {
      idle(p, t);
      const flick = TAP(round(t, 1.2)) * FIRST(round(t, 7, 0.1));
      hand(p, R, -0.06, 1.42, 0.38, 0.3);
      tool(p, 'syringe', R);
      hand(p, L, 0.09 - flick * 0.07, 1.5, 0.36, 0.3);
      Object.assign(p, { nod: -0.05, tilt: 0.12, look: -0.1 });
    },
    walk(p) {
      hand(p, L, 0.06, 1.14, 0.27);
      tool(p, 'clipboard', L, 0, 0, 0.1);
    },
  },
  // Holds the film up to the light, and does not like it.
  'Hospital Doctor': {
    work(p, t) {
      idle(p, t);
      const up = FIRST(round(t, 8));
      const [y, z] = [mix(1.2, 1.62, up), mix(0.36, 0.44, up)];
      hand(p, L, 0.17, y, z, 0.2);
      hand(p, R, -0.17, y, z, 0.2);
      tool(p, 'film', BODY, mix(-0.7, 0.1, up), sway(t, 4) * 0.12, 0, 0, y, z);
      Object.assign(p, { nod: mix(0.4, -0.2, up), look: (1 - up) * sway(t, 1.1) * 0.3, lean: -0.06 * up });
    },
    walk(p) {
      hand(p, L, 0.1, 1.14, 0.32);
      tool(p, 'clipboard', L, -0.8);
      p.nod = 0.35;
    },
  },
  // Down low with a torch, where nobody has cleaned.
  'Public Health Inspector': {
    work(p, t) {
      kneel(p, 0.9);
      const aim = sway(t, 3.4, -0.6, 0.6);
      Object.assign(p, { lean: 0.3, look: aim, twist: aim * 0.4, nod: 0.2 });
      hand(p, R, -0.12 + aim * 0.1, 0.82, 0.46, 0.2);
      tool(p, 'torch', R, 1.8, aim);
      hand(p, L, 0.2, 0.72, 0.36);
      tool(p, 'meter', L, -0.9);
    },
    walk(p) {
      hand(p, L, 0.14, 1.1, 0.32);
      tool(p, 'meter', L, -0.8);
    },
  },
  // Slowly, slowly, got it.
  'Animal Control': {
    work(p, t) {
      const u = round(t, 4.4);
      const low = 1 - Math.min(1, (NY(u) - 0.3) / 1.4);
      brace(p, mix(0.2, 0.26, low), 0.1, 0.2);
      Object.assign(p, { lean: mix(0.22, 0.6, low), nod: -0.15, look: sway(t, 2.2) * 0.3 * (1 - low) });
      pole(p, 'net', -0.1, NY(u), NZ(u), -0.02, mix(1.05, 0.8, low), mix(0.36, 0.42, low), mix(1.0, 1.02, low), 0.62);
    },
    walk(p) { shoulder(p, 'net', 0.95); },
  },
  // Bills, bills, a postcard.
  'Mail Carrier': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 3);
      const [post, dig] = [FIRST(u), LATER(u)];
      hand(p, L, 0.12, 1.12, 0.32);
      tool(p, 'letters', L, -0.6);
      hand(p, R, mix(mix(0.04, -0.3, dig), -0.08, post), mix(mix(1.14, 0.9, dig), 1.28, post),
        mix(mix(0.34, 0.08, dig), 0.68, post));
      if (dig < 0.9) tool(p, 'leaflet', R, -1.1);
      Object.assign(p, { nod: mix(0.36, 0.05, post), lean: 0.1 * post, look: -0.3 * dig });
    },
    walk(p) {
      hand(p, L, 0.12, 1.12, 0.32);
      tool(p, 'letters', L, -0.6);
      p.nod = 0.25;
    },
  },
  // The app says it is here.
  'Food Courier': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const give = LATER(u);
      hand(p, L, 0.1, 1.22, 0.34);
      tool(p, 'phone', L, -0.7);
      hand(p, R, mix(-0.28, -0.08, give), mix(0.86, 1.1, give), mix(0.1, 0.62, give));
      tool(p, 'paperbag', R);
      Object.assign(p, { nod: mix(0.35, -0.2, give), look: (1 - give) * sway(t, 3) * 0.8, twist: sway(t, 3) * 0.2 });
    },
    walk(p) { tool(p, 'paperbag', R); },
  },
  // Head under the hood, or where one would be.
  'Fleet Mechanic': {
    work(p, t) {
      const rest = LATER(round(t, 9)) * 0.98;
      const a = mix(-0.6, 0.7, RATCHET(round(t, 1.1))) * (1 - rest);
      brace(p, 0.1 * (1 - rest), 0.1, 0.1);
      Object.assign(p, { lean: 0.62 * (1 - rest), nod: 0.05, twist: a * 0.16 });
      const [x, z] = [-0.02 - Math.cos(a) * 0.24, 0.66 + Math.sin(a) * 0.24];
      hand(p, L, 0.24, 0.92, 0.56);
      hand(p, R, x, 0.92, z);
      if (rest > 0.02) wipe(p, rest);
      if (rest < 0.5) along(p, 'spanner', -0.02, 0.92, 0.66, x, 0.92, z);
    },
    walk(p) { tool(p, 'spanner', R, 2.9); },
  },
  // Three good blows to a stake.
  'Construction Worker': {
    work(p, t) {
      const u = round(t, 0.95);
      const hit = KNOCK(u);
      brace(p, 0.12, 0.08, 0.16);
      Object.assign(p, { lean: 0.26 + hit * 0.1, nod: 0.2, twist: mix(-0.35, 0.1, hit) });
      hand(p, L, 0.05, 0.78, 0.52);
      hand(p, R, mix(-0.3, -0.08, hit), mix(1.5, 1.02, hit), mix(0.12, 0.34, hit), 0.3);
      tool(p, 'hammer', R, mix(-0.5, 1.25, hit), 0, mix(0.2, 0, hit));
      tool(p, 'stake', BODY, 0, 0, 0, 0, 0, 0.6);
    },
    walk(p) {
      hand(p, R, -0.26, 1.36, 0.22);
      along(p, 'plank', -0.25, 1.5, 1.1, -0.25, 1.46, -1.1);
    },
  },
};

/** One foot well ahead of the other and weight on it. */
export function lunge(p, k) {
  p.drop = 0.16 * k;
  step(p, L, 0.05, 0, 0.36 * k);
  step(p, R, -0.05, 0, -0.26 * k);
}
