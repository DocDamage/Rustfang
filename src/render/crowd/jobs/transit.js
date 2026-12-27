// The people who keep the city moving, and the ones they move.
import { BODY, L, R, hand, pole, tool } from '../pose.js';
import { brace, idle, mix, round, shoulder, sway, track } from '../moves.js';

const FIRST = track(0, 0, 0.08, 1, 0.4, 1, 0.5, 0, 1, 0);
const LATER = track(0, 0, 0.5, 0, 0.6, 1, 0.92, 1, 1, 0);
const SIP = track(0, 0, 0.5, 0, 0.6, 1, 0.75, 1, 0.86, 0, 1, 0);
const STAMP = track(0, 0, 0.3, 0.9, 0.42, 1, 0.55, 0, 1, 0);
const TOSS = track(0, 0, 0.35, 0, 0.5, 1, 0.7, 1, 1, 0);
// The hammer's head and the end of its handle, up from behind and over.
const [HY, HZ] = [track(0, 0.3, 0.3, 1.7, 0.52, 2.1, 0.68, 0.3, 1, 0.3), track(0, 0.86, 0.3, -0.3, 0.52, 0.2, 0.68,
  0.86,
  1, 0.86)];
const [TY, TZ] = [track(0, 0.86, 0.3, 1.42, 0.52, 1.5, 0.68, 0.86, 1, 0.86), track(0, 0.26, 0.3, 0.34, 0.52, 0.42, 0.68,
  0.26, 1, 0.26)];

const PAGE = track(0, 0, 0.72, 0, 0.84, 1, 0.94, 0, 1, 0);

function reading(p, t, y = 1.17) {
  hand(p, L, 0.13, y, 0.35);
  const page = PAGE(round(t, 5));
  hand(p, R, mix(-0.13, 0.07, page), y + Math.sin(page * Math.PI) * 0.06 + page * 0.05, 0.35, page * 0.3);
  tool(p, 'book', BODY, -0.7, 0, 0, 0, y + 0.02, 0.37);
  p.nod = 0.42;
}

function talking(p, t) {
  const sip = SIP(round(t, 7));
  hand(p, L, 0.13, 1.6, 0.08, 0.3);
  tool(p, 'phone', L, 0.1, 0, -0.2);
  hand(p, R, mix(-0.17, -0.03, sip), mix(1.12, 1.5, sip), mix(0.34, 0.24, sip), sip * 0.4);
  tool(p, 'cup', R, -0.7 * sip, 0, 0, 0, 0.03, 0.05);
  p.tilt = -0.12;
  p.nod = -0.18 * sip;
}

export const TRANSIT = {
  // Two minutes down already. Everybody on.
  'Bus Driver': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const [late, on] = [FIRST(u), LATER(u)];
      hand(p, L, mix(0.28, 0.03, late), mix(0.86, 1.3, late), mix(0.06, 0.34, late), 0.4 * late);
      const beck = sway(t, 0.8) * on;
      hand(p, R, mix(-0.29, -0.42 + beck * 0.3, on), mix(0.82, 1.34 + beck * 0.14, on), mix(0.06, 0.4, on), 0.4 * on);
      p.nod = 0.42 * late;
      p.look = mix(0.1, -0.7, on);
      p.twist = -0.2 * on;
    },
  },
  // Points at the board, as the rules say, then gives the all clear.
  'Subway Conductor': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8.5);
      const [point, clear] = [FIRST(u), LATER(u)];
      hand(p, R, mix(-0.28, -0.12, point), mix(0.84, 1.6, point), mix(0.08, 0.68, point), 0.2 * point);
      hand(p, L, mix(0.28, 0.34, clear), mix(0.84, 1.98 + sway(t, 0.9) * 0.04, clear), mix(0.08, 0.1, clear));
      p.nod = -0.2 * point;
      p.look = mix(sway(t, 2.2) * 0.9 * clear, 0, point);
    },
  },
  // Spikes, all night.
  'Track Worker': {
    work(p, t) {
      const u = round(t, 2.1);
      const [y, z] = [HY(u), HZ(u)];
      const low = 1 - Math.min(1, (y - 0.3) / 1.2);
      brace(p, 0.05 + low * 0.14, 0.12, 0.08);
      Object.assign(p, { lean: mix(-0.12, 0.5, low), nod: 0.15 });
      pole(p, 'sledge', -0.03, y, z, 0, TY(u), TZ(u), 0.76, 0.42);
      tool(p, 'spike', BODY, 0, 0, 0, 0, 0, 0.86);
    },
    walk(p) { shoulder(p, 'sledge', 0.62); },
  },
  // This is a service announcement.
  'Station Agent': {
    work(p, t) {
      idle(p, t);
      const turn = sway(t, 6.5, -0.5, 0.5);
      hand(p, R, -0.1, 1.53, 0.3, 0.5);
      tool(p, 'megaphone', R, 1.5, 0, 0);
      hand(p, L, 0.5, 1.28 + sway(t, 1.3) * 0.12, 0.42, 0.2);
      Object.assign(p, { twist: turn, look: turn, nod: -0.1, lean: 0.05 });
      hand(p, R, -0.1 + turn * 0.3, 1.53, 0.3, 0.5);
      p.tools[p.count - 1].ry = turn;
    },
    walk(p) { tool(p, 'megaphone', R, 2.6); },
  },
  // Exam on Thursday.
  'College Student': {
    work(p, t) {
      idle(p, t);
      reading(p, t);
      p.look = 0;
      p.nod += sway(t, 0.62) * 0.05;
    },
    walk(p, t) { reading(p, t); },
  },
  // On a call, on coffee, on time.
  'Office Commuter': {
    work(p, t) {
      idle(p, t);
      p.look = sway(t, 6) * 0.6;
      talking(p, t);
    },
    walk(p, t) { talking(p, t); },
  },
  // The pigeons know them by name.
  'Retired Neighbor': {
    work(p, t) {
      idle(p, t);
      const toss = TOSS(round(t, 2.6));
      hand(p, L, 0.14, 1.03, 0.3);
      tool(p, 'paperbag', L, 0, 0, 0, 0, -0.02, 0);
      hand(p, R, mix(0.1, -0.24, toss), mix(1.12, 1.06, toss), mix(0.32, 0.66, toss), 0.3);
      Object.assign(p, { lean: 0.12, nod: 0.3, twist: mix(0.12, -0.12, toss) });
      for (let i = 0; i < 4; i++) {
        const peck = Math.max(0, Math.sin(t * 7 + i * 2.1)) * 0.6;
        tool(p, 'pigeon', BODY, peck, i * 2.4 + Math.sin(t * 0.6 + i) * 0.7, 0, -0.55 + i * 0.36, 0,
          0.95 + (i % 2) * 0.35);
      }
    },
    walk(p) {
      hand(p, L, 0.16, 1.05, 0.28);
      tool(p, 'paperbag', L);
    },
  },
  // Holds a find up to the light.
  'Weekend Shopper': {
    work(p, t) {
      idle(p, t);
      const up = LATER(round(t, 7, 0.4));
      tool(p, 'shopping', L);
      hand(p, R, mix(-0.3, -0.06, up), mix(0.8, 1.56, up), mix(0.06, 0.42, up), 0.3 * up);
      tool(p, 'shopping', R, 0, sway(t, 1.6) * 0.5 * up, 0);
      p.nod = mix(0.1, -0.12, up);
      p.tilt = sway(t, 2.4) * 0.15 * up;
    },
    walk(p) {
      tool(p, 'shopping', L);
      tool(p, 'shopping', R);
    },
  },
  // In triplicate.
  'City Clerk': {
    work(p, t) {
      idle(p, t);
      const down = STAMP(round(t, 0.95));
      hand(p, L, 0.13, 1.08, 0.3);
      tool(p, 'clipboard', BODY, -1.15, 0, 0, 0.03, 1.1, 0.4);
      hand(p, R, -0.02, mix(1.34, 1.17, down), 0.4, 0.3);
      tool(p, 'stamp', R);
      Object.assign(p, { nod: 0.4, look: 0, lean: 0.05 + down * 0.03 });
    },
    walk(p) {
      hand(p, L, 0.05, 1.12, 0.27);
      tool(p, 'clipboard', L, 0, 0, 0.1);
    },
  },
  // That crack was not there last year.
  'Building Inspector': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const [up, point] = [FIRST(u), LATER(u)];
      const busy = 1 - Math.max(up, point);
      hand(p, L, 0.14, 1.1, 0.32);
      tool(p, 'clipboard', L, -0.8);
      hand(p, R, mix(0.02 + Math.sin(t * 13) * 0.02, -0.2, point), mix(1.16, 1.72, point), mix(0.4, 0.55, point), 0.3);
      tool(p, 'pen', R, -0.4);
      Object.assign(p, { nod: mix(-0.55, 0.42, busy), lean: mix(-0.08, 0.04, busy) });
    },
    walk(p) {
      hand(p, L, 0.2, 1.02, 0.18);
      tool(p, 'clipboard', L, 0, 0.9, 0);
    },
  },
  // A leaflet and a kind word for whoever goes by.
  'Social Worker': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 4.2);
      const give = FIRST(u);
      const side = Math.floor(t / 4.2) % 2 ? 1 : -1;
      hand(p, L, 0.14, 1.08, 0.28);
      tool(p, 'leaflets', L, -0.6);
      hand(p, R, mix(0.06, -0.14 + side * 0.14, give), mix(1.12, 1.18, give), mix(0.32, 0.66, give), 0.2);
      tool(p, 'leaflet', R, -0.9);
      Object.assign(p, { look: side * 0.4 * give, tilt: side * 0.14, lean: 0.1 * give, nod: sway(t, 1.2) * 0.08 });
    },
    walk(p) {
      hand(p, L, 0.12, 1.08, 0.27);
      tool(p, 'leaflets', L, -0.4);
    },
  },
  // Arms out, please.
  'Court Officer': {
    work(p, t) {
      brace(p, 0.04, 0.12, 0.04);
      const y = sway(t, 3.2, 0.62, 1.5);
      const x = sway(t, 6.4, -0.36, 0.2);
      hand(p, R, x, y, 0.56, 0.2);
      tool(p, 'detector', R, 1.1, x, 0);
      hand(p, L, 0.4, 1.12, 0.34, 0.2);
      Object.assign(p, { lean: mix(0.3, 0, (y - 0.62) / 0.88), twist: x * 0.4, nod: mix(0.3, 0, (y - 0.62) / 0.88) });
    },
    walk(p) { tool(p, 'detector', R, 2.9); },
  },
};
