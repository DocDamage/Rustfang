// Shops, hotels, the casino floor, and everybody who gets people and things from one place to the next.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, mix, round, shoulder, sway, track } from '../moves.js';
import { FIRST, LATER, TAP, TAU, behind, between, both, ride, trolley, watch } from './common.js';

const HEFT = track(0, 0, 0.12, 0, 0.62, 1, 0.76, 1, 1, 0);
const LIFT = track(0, 0, 0.1, 0, 0.36, 1, 0.62, 0, 1, 0);
const THUMP = track(0, 0, 0.34, 1, 0.5, 0, 1, 0);
const FLUFF = track(0, 0, 0.3, 0.6, 0.5, -0.3, 1, 0);

/** Somebody who is told where to go, very politely. */
const point = (p, k, side = L) => between(p, side, k, [side === L ? 0.24 : -0.24, 1.05, 0.2],
  [side === L ? 0.62 : -0.62, 1.42, 0.3], 0.3 * k);

export const SERVICE = {
  // Up since three. Smells like it, too.
  'Baker': {
    work(p, t) {
      const dust = LATER(round(t, 7));
      const z = 0.58 + sway(t, 1.5) * 0.13 * (1 - dust);
      brace(p, 0.06, 0.06, 0.14);
      both(p, 0.22, 1.02, z, 0.3);
      if (dust < 0.5) along(p, 'rollingpin', 0.22, 1.02, z, -0.22, 1.02, z);
      else {
        hand(p, R, -0.05 + sway(t, 0.36) * 0.12, 1.3, 0.55, 0.4);
        tool(p, 'puff', BODY, 0, t * 2, 0, -0.05, 1.16 - round(t, 0.36) * 0.12, 0.6).size = 0.3;
      }
      tool(p, 'bakeboard', BODY, 0, 0, 0, 0, 0, 0.7);
      Object.assign(p, { lean: 0.24 + (z - 0.58) * 0.6, nod: 0.24 });
    },
    walk(p) {
      hand(p, L, 0.26, 1.06, 0.18);
      along(p, 'loaf', 0.3, 0.98, -0.1, 0.24, 1.3, 0.6);
    },
  },
  // One more. No, one more.
  'Florist': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 5.2);
      const [add, smell] = [FIRST(u), LATER(u)];
      const y = mix(1.12, 1.34, smell);
      hand(p, L, 0.1, y, mix(0.34, 0.25, smell), 0.2);
      tool(p, 'bouquet', L, 0.1, t * 0.2).size = 1.2;
      hand(p, R, mix(-0.3, 0.02, add), mix(1.0, 1.3, add), mix(0.3, 0.36, add), 0.3);
      if (add < 0.95 && smell < 0.1) tool(p, 'flower', R, mix(0.2, 0.7, add), 0, 0.3);
      Object.assign(p, { nod: mix(0.3, 0.36, smell), lean: 0.1 * smell, tilt: sway(t, 4.1) * 0.14 });
    },
    walk(p) {
      both(p, 0.06, 1.12, 0.27, 0.2);
      tool(p, 'bouquet', BODY, 0.2, 0, 0, 0, 1.12, 0.29).size = 1.2;
    },
  },
  // Fresh! Still arguing!
  'Fishmonger': {
    work(p, t) {
      const u = round(t, 1.7);
      const air = Math.max(0, Math.sin(((u - 0.24) / 0.6) * Math.PI)) * (u > 0.24 && u < 0.84 ? 1 : 0);
      const dip = Math.max(0, Math.cos(u * TAU)) * 0.14;
      const y = 1.12 - dip + air * 0.1;
      brace(p, 0.05 + dip * 0.4, 0.08, 0.06);
      both(p, 0.14, y, 0.42, 0.2);
      tool(p, 'fish', BODY, 1.57 + (u > 0.24 ? Math.min(1, (u - 0.24) / 0.6) : 0) * TAU, 0, 1.57, 0.02, y + 0.06 + air
        * 0.9, 0.44).size = 1.25;
      Object.assign(p, { nod: 0.2 - air * 0.55, look: sway(t, 5) * 0.4 * (1 - air) });
    },
    walk(p) { tool(p, 'fish', R, 3.0, 0, 0, 0, 0.05).size = 1.2; },
  },
  // Two chops down the middle, and then the skirting board.
  'Hotel Housekeeper': {
    work(p, t) {
      const u = round(t, 8);
      const dust = LATER(u);
      brace(p, 0.03, 0.04, 0.08);
      if (dust < 0.5) {
        const w = FLUFF(round(t, 0.8)) * 0.1;
        both(p, 0.24 + w * 0.6, 1.14 + w, 0.4, 0.4);
        tool(p, 'pillow', BODY, 0, 0, w * 0.8, 0, 0.98 + w, 0.42).size = 1 - w * 0.6;
        p.nod = 0.3;
        return;
      }
      hand(p, L, 0.25, 1.04, 0.16, 0.3);
      tool(p, 'pillow', BODY, 0, 1.3, 0.2, 0.32, 0.92, 0.12).size = 0.8;
      hand(p, R, -0.16 + sway(t, 0.42) * 0.2, 1.5 + sway(t, 2.4) * 0.24, 0.5, 0.3);
      tool(p, 'duster', R, 0.9, 0, sway(t, 0.42) * 0.7);
      p.nod = -0.1;
    },
    walk(p) {
      hand(p, L, 0.25, 1.04, 0.16, 0.3);
      tool(p, 'pillow', BODY, 0, 1.3, 0.2, 0.32, 0.92, 0.12).size = 0.8;
      tool(p, 'duster', R, 0.5);
    },
  },
  // Left at the fountain, then ask for Marguerite.
  'Concierge': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [ring, way] = [FIRST(u), LATER(u)];
      between(p, R, ring, [-0.2, 1.06, 0.42], [-0.2, 1.13 + TAP(round(t, 0.6)) * -0.05 + 0.06, 0.5]);
      point(p, way);
      tool(p, 'podium', BODY, 0, 0, 0, 0, 0, 0.66);
      tool(p, 'bell', BODY, 0, 0, 0, -0.2, 1.02, 0.58);
      Object.assign(p, { look: mix(p.look, 0.6, way), nod: 0.12 * ring, lean: 0.05 + 0.06 * way });
    },
    walk(p) { behind(p); },
  },
  // Place your bets. Place your bets. No more bets.
  'Casino Dealer': {
    work(p, t) {
      idle(p, t);
      const calls = LATER(round(t, 8));
      const u = round(t, 0.95);
      const [seat, go] = [(Math.floor(t / 0.95) % 3) - 1, Math.min(1, Math.max(0, (u - 0.3) / 0.4))];
      hand(p, L, mix(0.15, 0.42 + sway(t, 1.2) * 0.1, calls), mix(1.1, 1.06, calls), mix(0.4, 0.5, calls), 0.3);
      hand(p, R, mix(mix(-0.02, seat * 0.2 - 0.1, go * (u < 0.85 ? 1 : 0)), -0.42 - sway(t, 1.2) * 0.1, calls), 1.1,
        0.46,
        0.3);
      tool(p, 'felt', BODY, 0, 0, 0, 0, 0, 0.78);
      if (calls < 0.3) {
        tool(p, 'cards', L, -0.7, 0, 0.2);
        if (go > 0) tool(p, 'card', BODY, -1.57, go * 5, 0, mix(0, seat * 0.36, go), 1.12 - go * 0.15, mix(0.5, 0.9,
          go));
      }
      Object.assign(p, { nod: 0.24 - calls * 0.2, look: seat * 0.2 * (1 - calls) });
    },
    walk(p, t) {
      hand(p, R, -0.18, 1.1, 0.3);
      tool(p, 'chips', BODY, t * 4, t * 3, 0, -0.18, 1.2 + Math.abs(Math.sin(t * 4)) * 0.22, 0.3);
    },
  },
  // Where to? No. Where to instead?
  'Cab Driver': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [hail, thumb] = [FIRST(u), LATER(u)];
      between(p, R, hail, [-0.22, 1.0, 0.22], [-0.36 + sway(t, 0.5) * 0.12, 1.9, 0.14], 0.2);
      between(p, L, thumb, [0.17, 1.14, 0.3], [0.56, 1.4, 0.1], 0.4);
      tool(p, 'carkey', L, 0, 0, t * 9 * (1 - thumb), 0, 0.03);
      Object.assign(p, { look: mix(0.1, -0.5, hail) + 0.6 * thumb, nod: -0.1 * hail,
        twist: -0.1 * hail + 0.16 * thumb });
    },
    walk(p, t) {
      hand(p, R, -0.22, 1.06, 0.24);
      tool(p, 'carkey', R, 0, 0, t * 9, 0, 0.03);
    },
  },
  // On time. The sky, that is.
  'Airline Pilot': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const [time, sky] = [FIRST(u), LATER(u)];
      watch(p, time);
      if (sky > 0.02) between(p, L, sky, [0.29, 0.86, 0.06], [0.08, 1.66, 0.22], 0.7);
      hand(p, R, -0.44, 0.95, 0.02);
      tool(p, 'rollcase', R);
      Object.assign(p, { nod: mix(p.nod, -0.32, sky), look: mix(p.look, 0.4, sky) });
    },
    walk(p) { trolley(p); },
  },
  // Here, here and here. The nearest one may be behind you.
  'Flight Attendant': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 13);
      const wave = sway(t, 1.7);
      p.look = 0;
      if (u < 0.36) {
        const open = u < 0.18 ? 0 : 1;
        both(p, mix(0.2, 0.62, open), 1.34 + wave * 0.04, mix(0.6, 0.16, open), 0.2);
      } else if (u < 0.68) {
        const click = sway(t, 1.9, 0, 1);
        both(p, 0.13 + click * 0.09, 1.16, 0.36, 0.4);
        tool(p, 'belt', BODY, 0, 0, 0, 0, 1.16, 0.38);
      } else {
        const on = LATER((u - 0.68) / 0.32);
        hand(p, R, mix(-0.24, -0.04, on), mix(1.86, 1.52, on), mix(0.2, 0.24, on), 0.4);
        hand(p, L, mix(0.24, 0.12, on), mix(1.0, 1.66, on), mix(0.1, 0.08, on), 0.5);
        tool(p, 'oxmask', R, mix(0, 1.4, on));
      }
    },
    walk(p) { trolley(p); },
  },
  // Fragile, is it?
  'Baggage Handler': {
    work(p, t) {
      const n = Math.floor(t / 2.7) % 2 ? -1 : 1;
      const u = round(t, 2.7);
      const [over, up] = [HEFT(u), LIFT(u)];
      const x = mix(-0.5, 0.5, over) * n * (u > 0.76 ? 0.6 : 1);
      const y = 0.62 + up * 0.6;
      Object.assign(p, { twist: x * 1.1, lean: 0.55 - up * 0.45, nod: 0.12, look: x * 0.5, drop: 0.14 * (1 - up) });
      step(p, L, 0.12, 0, 0.04);
      step(p, R, -0.12, 0, -0.04);
      both(p, 0, y, 0.5);
      hand(p, L, x + 0.14, y, 0.46);
      hand(p, R, x - 0.14, y, 0.46);
      if (u < 0.76) tool(p, 'suitcase', BODY, 0, 0, Math.sin(over * Math.PI) * 0.5 * n, x, y + 0.02, 0.52);
      tool(p, 'suitcase', BODY, 0, 0.2, 0, -0.62 * n, 0.43, 0.56);
      tool(p, 'suitcase', BODY, 1.57, 0.1, 0, 0.62 * n, 0.1, 0.3).size = 1.1;
    },
    walk(p) {
      tool(p, 'suitcase', R, 0, 1.57);
      tool(p, 'suitcase', L, 0, 1.57);
    },
  },
  // You can hear a soft one. Eighteen times over.
  'Long Haul Trucker': {
    work(p, t) {
      const u = round(t, 1.25);
      const rest = LATER(round(t, 9));
      const back = THUMP(u) * (1 - rest);
      brace(p, 0.1, 0.08, 0.12);
      const [x, y, z] = [mix(-0.18, -0.4, back), mix(1.14, 1.42, back), mix(0.36, 0.12, back)];
      hand(p, R, x, y, z, 0.3);
      along(p, 'bat', x, y, z, mix(-0.02, -0.55, back), mix(1.12, 2.1, back), mix(0.94, -0.1, back));
      between(p, L, rest, [0.22, 1.0, 0.44], [0.13, 1.6, 0.06], 0.6 * rest);
      tool(p, 'tyre', BODY, 0, 1.2, 0, 0.1, 0, 0.9);
      Object.assign(p, { lean: 0.22, twist: mix(0.12, -0.4, back), tilt: -0.3 * rest, nod: 0.12 });
    },
    walk(p) { shoulder(p, 'bat', 0.55); },
  },
  // Red lights are for people with engines.
  'Bike Messenger': {
    flee: true,
    work(p, t) {
      idle(p, t);
      const go = LATER(round(t, 6));
      step(p, L, 0.12, 0, 0.02);
      step(p, R, -0.08, 0.3, 0.12);
      tool(p, 'bike', BODY, 0, 0, 0.05, 0, 0, 0.12);
      hand(p, L, 0.25, 1.03, 0.42, 0.3);
      between(p, R, go, [-0.12, 1.26, 0.34], [-0.25, 1.03, 0.42], 0.2);
      if (go < 0.5) tool(p, 'phone', R, -0.7);
      Object.assign(p, { nod: mix(0.4, 0, go), look: go * sway(t, 1.1) * 0.8, lean: 0.12 });
    },
    walk(p, t, beat) { ride(p, 'bike', beat, { crank: 0.2, bars: 1.03, far: 0.42, lean: 0.34 }); },
  },
  // Your car, whoever you are.
  'Private Chauffeur': {
    work(p, t) {
      idle(p, t);
      const bow = LATER(round(t, 8));
      hand(p, L, 0.18, mix(1.14, 1.0, bow), 0.33, 0.2);
      between(p, R, bow, [-0.18, 1.14, 0.33], [-0.6, 1.02, 0.34], 0.2);
      tool(p, 'namecard', BODY, -0.1, 0, 0.12 * bow, 0.09 * bow, mix(1.04, 0.92, bow), 0.36);
      Object.assign(p, { lean: 0.42 * bow, nod: 0.06 + 0.12 * bow, look: mix(sway(t, 4) * 0.7, -0.3, bow) });
    },
    walk(p) {
      hand(p, L, 0.26, 1.0, 0.12);
      tool(p, 'namecard', L, 0, 1.4, 0, 0.02, -0.1);
    },
  },
};
