// Shopping, lunch, laundry and weather: an ordinary day in a city with robots in it.
import { BODY, L, R, hand, step, tool } from '../pose.js';
import { brace, idle, mix, round, stoop, sway, track } from '../moves.js';
import { FIRST, LATER, TAP, akimbo, between, both, sip, watch } from './common.js';

const PICK = track(0, 0, 0.1, 1, 0.24, 1, 0.4, 0, 1, 0);

/** Overhead, and leaning a little into the weather. */
function shelter(p, t) {
  hand(p, R, -0.14, 1.3, 0.24, 0.3);
  tool(p, 'umbrella', R, 0.1 + sway(t, 3.1) * 0.04, 0, -0.12 + sway(t, 2.3) * 0.04, 0, 0.02).size = 1.1;
}

export const ERRANDS = {
  // They were only out of milk.
  'Corner Store Run': {
    work(p, t) {
      idle(p, t);
      const eat = TAP(round(t, 2.1));
      hand(p, L, 0.12, 1.12, 0.32, 0.2);
      tool(p, 'chipbag', L, -0.3);
      between(p, R, eat, [0.06, 1.24, 0.34], [-0.03, 1.52, 0.19], 0.4);
      Object.assign(p, { nod: mix(0.24, 0, eat), look: p.look + sway(t, 5) * 0.3 });
    },
    walk(p) { tool(p, 'paperbag', R); },
  },
  // Due four minutes ago. Due in nine.
  'Bus Stop': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 8);
      const [time, lean] = [FIRST(u), LATER(u)];
      watch(p, time);
      akimbo(p, R);
      if (lean > 0.02) between(p, R, lean, [-0.23, 1.0, 0.09], [-0.12, 1.68, 0.2], 0.9);
      tool(p, 'busflag', BODY, 0, 0, 0, -0.62, 0, 0.1);
      Object.assign(p, { lean: 0.2 * lean, look: mix(p.look, 1.0, lean), twist: 0.3 * lean, shift: 0.06 * lean });
    },
    walk(p) {
      hand(p, L, 0.12, 1.2, 0.32);
      tool(p, 'phone', L, -0.7);
      p.nod = 0.3;
    },
  },
  // Twenty-six minutes left. Twenty-five.
  'Lunch Break': {
    work(p, t) {
      idle(p, t);
      const bite = TAP(round(t, 3.2));
      const y = mix(1.2, 1.5, bite);
      both(p, 0.07, y, mix(0.34, 0.22, bite), 0.4);
      tool(p, 'sandwich', BODY, 0.2 * bite, 0, 0, 0, y + 0.01, mix(0.36, 0.24, bite)).size = 1.15;
      Object.assign(p, { nod: mix(0.12, 0.2, bite) + sway(t, 0.42) * 0.03, look: p.look * (1 - bite) * 1.6 });
    },
    walk(p) {
      hand(p, R, -0.16, 1.2, 0.3);
      tool(p, 'sandwich', R);
    },
  },
  // One sock short, as the law requires.
  'Laundry Day': {
    work(p, t) {
      const fold = LATER(round(t, 7));
      brace(p, 0.03, 0.05, 0.06);
      const close = TAP(round(t, 1.4)) * 0.14;
      const w = mix(0.18, 0.2 - close, fold);
      both(p, w, mix(1.3, 1.24, fold), 0.44, 0.2);
      tool(p, 'shirt', BODY, 0, 0, 0, 0, mix(1.36, 1.3, fold) + sway(t, 0.3) * 0.02 * (1 - fold),
        0.46).size = 1 - close * 1.6;
      tool(p, 'basket', BODY, 0, 0.1, 0, 0.1, 0.14, 0.72);
      Object.assign(p, { nod: 0.22, lean: 0.06, tilt: sway(t, 4) * 0.1 });
    },
    walk(p) {
      both(p, 0.27, 0.98, 0.32, 0.2);
      tool(p, 'basket', BODY, 0, 0, 0, 0, 1.0, 0.38);
    },
  },
  // In no hurry whatsoever.
  'Park Stroll': {
    work(p, t) {
      const u = round(t, 8);
      const [pick, smell] = [PICK(u), LATER(u)];
      stoop(p, pick * 0.9);
      hand(p, R, mix(-0.12, -0.04, smell), mix(mix(1.12, 0.36, pick), 1.4, smell), mix(mix(0.3, 0.44, pick), 0.24,
        smell),
        0.3);
      if (u > 0.17) tool(p, 'flower', R, 0.1);
      hand(p, L, 0.24, mix(1.0, 0.8, pick), 0.1, mix(1, 0.2, pick));
      if (pick < 0.02) Object.assign(p, { nod: mix(-0.04, 0.12, smell), lean: -0.05 * smell, look: sway(t, 5) * 0.4 * (1
        - smell) });
    },
    walk(p) {
      hand(p, R, -0.14, 1.2, 0.28);
      tool(p, 'flower', R);
    },
  },
  // Four coffees, three names spelled right.
  'Coffee Run': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 6);
      const [drink, check] = [FIRST(u), LATER(u)];
      hand(p, L, 0.2, 1.06, 0.34, 0.2);
      tool(p, 'carrier', L, 0, 0.2, 0, -0.04, 0.05);
      sip(p, R, drink);
      if (check > 0.02) between(p, R, check, [-0.16, 1.12, 0.34], [0.12, 1.3, 0.4], 0.4);
      if (check < 0.5) tool(p, 'cup', R, -0.6 * drink);
      Object.assign(p, { nod: mix(-0.06 * drink, 0.32, check), look: p.look * (1 - check) });
    },
    walk(p) {
      hand(p, L, 0.18, 1.06, 0.33, 0.2);
      tool(p, 'carrier', L, 0, 0.2, 0, -0.04, 0.05);
      hand(p, R, -0.2, 1.12, 0.28);
      tool(p, 'cup', R);
    },
  },
  // It might. It looks like it might.
  'Rainy Day': {
    work(p, t) {
      idle(p, t);
      const feel = Math.max(FIRST(round(t, 7)), LATER(round(t, 7)) * 0.7);
      shelter(p, t);
      between(p, L, feel, [0.22, 1.02, 0.18], [0.46, 1.2, 0.46], 0.1);
      Object.assign(p, { nod: -0.2 * feel, look: mix(p.look, 0.4, feel) });
    },
    walk(p, t) {
      shelter(p, t);
      p.lean += 0.05;
    },
  },
  // Cannot feel their nose. Assumes it is still there.
  'Winter Walk': {
    work(p, t) {
      const u = round(t, 7);
      const [blow, stamp] = [FIRST(u), LATER(u)];
      const rub = Math.sin(t * 14) * 0.03 * (1 - blow);
      hand(p, L, 0.05, mix(1.2, 1.5, blow), 0.25 + rub, 0.6);
      hand(p, R, -0.05, mix(1.2, 1.5, blow), 0.25 - rub, 0.6);
      if (blow > 0.8) tool(p, 'puff', BODY, 0, t, 0, 0, 1.54, 0.34 + round(t, 0.9) * 0.24).size = 0.16 + round(t, 0.9)
        * 0.22;
      brace(p, 0.04, -0.01, 0.02);
      const s = Math.sin(t * 9);
      step(p, s > 0 ? L : R, 0, Math.abs(s) * 0.14 * stamp, 0);
      Object.assign(p, { sway: s * 0.03 * stamp, nod: 0.12, lean: 0.06, look: sway(t, 4) * 0.3 * (1 - blow) });
    },
    walk(p) {
      hand(p, L, 0.1, 1.12, 0.22, 0.5);
      hand(p, R, -0.1, 1.12, 0.22, 0.5);
      Object.assign(p, { lean: 0.12, nod: 0.12 });
    },
  },
  // The pavement is winning.
  'Heat Wave': {
    work(p, t) {
      idle(p, t);
      const drink = LATER(round(t, 7));
      hand(p, R, -0.33, 1.3, 0.26, 0.3);
      tool(p, 'fan', R, 0, 0.2, 0.3 + sway(t, 0.34) * 0.4, 0, 0.02);
      sip(p, L, drink, 1.08, 0.24);
      tool(p, 'water', L, -1.5 * drink);
      Object.assign(p, { nod: mix(0.1, -0.24, drink), lean: 0.05 - drink * 0.08, tilt: 0.12 * (1 - drink) });
    },
    walk(p, t) {
      hand(p, R, -0.33, 1.28, 0.24, 0.3);
      tool(p, 'fan', R, 0, 0.2, 0.3 + sway(t, 0.4) * 0.4, 0, 0.02);
      tool(p, 'water', L);
    },
  },
  // Early. Far too early. Do they look early?
  'Date Night': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 9);
      const [fix, give] = [FIRST(u), LATER(u)];
      hand(p, R, mix(-0.1, -0.06, give), mix(1.0, 1.2, give), mix(-0.2, 0.52, give), 0.4);
      tool(p, 'bouquet', R, mix(-0.4, 0.4, give));
      between(p, L, fix, [0.27, 0.9, 0.08], [0.05, 1.68, 0.13], 0.7);
      Object.assign(p, { lean: 0.1 * give, nod: mix(0, 0.08, give), tilt: 0.12 * give - 0.08 * fix,
        look: mix(p.look * 1.6,
        0, give) });
    },
    walk(p) {
      hand(p, R, -0.16, 1.14, 0.28);
      tool(p, 'bouquet', R, 0.2);
    },
  },
};
