// Evenings, weekends and the long way home: people who are out because they want to be.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, sway, track } from '../moves.js';
import { FIRST, LATER, TAP, between, both } from './common.js';

const FLY = track(0, 0, 0.4, 0, 0.7, 1, 1, 1);
const NOD = track(0, 0, 0.5, 1, 0.78, 1, 0.84, 0, 1, 0);
const JUMP = track(0, 0, 0.3, 0, 0.5, 1, 0.7, 0, 1, 0);

export const OUTINGS = {
  // Three trailers in, and the bucket is already half empty.
  'Movie Night': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 2.6);
      const [dip, f] = [Math.max(0, Math.cos(u * Math.PI * 2)), FLY(u)];
      hand(p, L, 0.14, 1.12, 0.32, 0.2);
      tool(p, 'popcorn', L);
      hand(p, R, mix(-0.12, 0.08, dip), mix(1.36, 1.3, dip), 0.34, 0.3);
      if (u > 0.36 && u < 0.72) tool(p, 'kernel', BODY, f * 9, 0, 0, mix(-0.12, 0, f), mix(1.4, 1.56, f) + Math.sin(f
        * Math.PI) * 0.42, mix(0.36, 0.18, f)).size = 1.3;
      const up = Math.sin(Math.min(1, Math.max(0, (u - 0.34) / 0.44)) * Math.PI);
      Object.assign(p, { nod: 0.1 - up * 0.42, look: 0.04, twist: 0 });
    },
    walk(p) {
      hand(p, L, 0.14, 1.1, 0.32, 0.2);
      tool(p, 'popcorn', L);
    },
  },
  // Breakfast, at lunch, for the price of dinner.
  'Weekend Brunch': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 6);
      const [bite, snap] = [FIRST(u), LATER(u)];
      hand(p, L, 0.14, 1.12, 0.36, 0.2);
      tool(p, 'pancakes', L, 0, 0.3, 0, -0.02, 0.04).size = 1.1;
      const lift = TAP(round(t, 1.5)) * bite;
      hand(p, R, mix(mix(0.0, -0.04, lift), -0.02, snap), mix(mix(1.3, 1.52, lift), 1.52, snap), mix(mix(0.4, 0.24,
        lift),
        0.46, snap), 0.4);
      if (snap > 0.5) tool(p, 'phone', R, 1.9);
      else tool(p, 'fork', R, mix(2.4, 3.9, lift));
      Object.assign(p, { nod: mix(0.26 - lift * 0.2, 0.32, snap), tilt: 0.14 * snap });
    },
    walk(p) {
      hand(p, R, -0.18, 1.14, 0.3);
      tool(p, 'cup', R);
    },
  },
  // Just looking. Just looking at eleven of them.
  'Bookshop Visitor': {
    work(p, t) {
      idle(p, t);
      const read = LATER(round(t, 10));
      const x = sway(t, 5) * 0.3;
      hand(p, L, mix(0.24, 0.12, read), mix(1.0, 1.18, read), mix(0.2, 0.33, read), 0.2);
      between(p, R, read, [x - 0.04, 1.2, 0.56], [-0.05, 1.24 + TAP(round(t, 1.6)) * 0.03, 0.36], 0.3);
      if (read > 0.4) tool(p, 'book', L, -0.75, 0.1);
      tool(p, 'bookcart', BODY, 0, 0, 0, 0, 0, 0.8);
      Object.assign(p, { nod: mix(0.26, 0.38, read), tilt: mix(0.34, 0, read), look: x * (1 - read), lean: 0.12 * (1
        - read) });
    },
    walk(p) {
      hand(p, L, 0.26, 1.0, 0.13, 0.2);
      tool(p, 'shutbook', L, 0, 1.4);
    },
  },
  // Everybody on the second and fourth. Second and fourth!
  'Sunday Best': {
    work(p, t) {
      const [s, hit] = [sway(t, 1.24), TAP(round(t, 0.62))];
      const praise = LATER(round(t, 8));
      brace(p, 0.03, 0.03, 0.05);
      hand(p, R, mix(-0.18, -0.32, praise), mix(1.14, 1.84, praise) + s * 0.04, mix(0.36, 0.16, praise), 0.3);
      tool(p, 'tambourine', R, 0, 0, Math.sin(t * 20) * 0.12 + 0.2).size = 1.1;
      hand(p, L, mix(0.2 - hit * 0.22, 0.32, praise), mix(1.22, 1.84, praise) - s * 0.04, mix(0.36, 0.16, praise), 0.3);
      step(p, s > 0 ? L : R, s > 0 ? 0.1 : -0.1, Math.abs(s) * 0.04, 0.02);
      Object.assign(p, { sway: s * 0.07, twist: s * 0.12, nod: mix(0, -0.2, praise), tilt: s * 0.08 });
    },
    walk(p) {
      hand(p, L, 0.26, 1.0, 0.13, 0.2);
      tool(p, 'shutbook', L, 0, 1.4);
    },
  },
  // The ants were here first, technically.
  'Picnic Guest': {
    work(p, t) {
      const u = round(t, 7);
      const [bite, reach] = [FIRST(u), LATER(u)];
      kneel(p, 1);
      step(p, L, 0.06, 0, 0.12);
      p.drop = 0.42;
      hand(p, R, mix(mix(-0.14, -0.03, bite), -0.24, reach), mix(mix(0.78, 1.12, bite), 0.44, reach), mix(mix(0.36,
        0.22,
        bite), 0.62, reach), 0.3);
      tool(p, 'apple', R);
      hand(p, L, 0.22, 0.62, 0.36, 0.2);
      tool(p, 'picnic', BODY, 0, 0, 0, 0, 0, 0.86);
      Object.assign(p, { lean: 0.12 + reach * 0.34, nod: 0.12, look: sway(t, 4.6) * 0.5 * (1 - reach) - 0.2 * reach });
    },
    walk(p, t) {
      const y = 1.12 + Math.abs(Math.sin(t * 3.4)) * 0.3;
      hand(p, R, -0.2, 1.08, 0.3);
      tool(p, 'apple', BODY, t * 5, 0, 0, -0.2, y, 0.32);
    },
  },
  // Waters it. Talks to it. Knows what everybody is up to.
  'Apartment Neighbor': {
    work(p, t) {
      idle(p, t);
      const look = LATER(round(t, 9));
      const tip = 1 - look;
      const [y, z] = [1.12 + sway(t, 2.4) * 0.03, 0.34];
      hand(p, R, -0.14 + sway(t, 2.4) * 0.06, y, z, 0.4);
      tool(p, 'watercan', R, 0.55 * tip, 0.2);
      if (tip > 0.8) along(p, 'trickle', -0.07 + sway(t, 2.4) * 0.06, y - 0.14, z + 0.34, -0.02, 0.66, 0.78);
      between(p, L, look, [0.24, 1.0, 0.1], [0.1, 1.52, 0.2], 0.7);
      tool(p, 'planter', BODY, 0, 0.4, 0, 0, 0, 0.84);
      Object.assign(p, { nod: 0.3 * tip, look: mix(0.05, 1.0, look), lean: 0.1, twist: 0.24 * look });
    },
    walk(p) { tool(p, 'watercan', R); },
  },
  // Once round the block, and once more for the sunset.
  'Evening Walk': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 9);
      const [stretch, star] = [FIRST(u), LATER(u)];
      hand(p, L, mix(0.27, 0.06, stretch), mix(0.88, 1.98, stretch), mix(0.05, 0.06, stretch), 0.3 * stretch);
      hand(p, R, mix(mix(-0.27, -0.06, stretch), -0.34, star), mix(mix(0.88, 1.98, stretch), 1.86, star), mix(0.05,
        0.36,
        star), 0.3 * stretch);
      Object.assign(p, { nod: -0.1 * stretch - 0.32 * star, look: mix(p.look, -0.4, star), lean: -0.08 * stretch, sway:
        sway(t, 2) * 0.08 * stretch, rise: 0 });
    },
    walk(p) { both(p, 0.05, 0.98, -0.17, 0.5); },
  },
  // Knock, knock. This one is ripe. Or that was the melon seller.
  'Outdoor Market': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 7);
      const [tap, weigh] = [FIRST(u), LATER(u)];
      const s = sway(t, 0.9) * weigh;
      hand(p, L, mix(0.05, 0.22, weigh), mix(1.18, 1.24, weigh) + s * 0.08, 0.4, 0.2);
      tool(p, 'melon', L, 0, t * 0.4, 0, 0, 0.13);
      hand(p, R, mix(-0.14, -0.22, weigh), mix(1.34, 1.24, weigh) - s * 0.08, 0.42, 0.4);
      if (tap > 0.5) p.hands[R].x += TAP(round(t, 0.5)) * 0.08;
      if (weigh > 0.5) tool(p, 'melon', R, 0, 0, 0, 0, 0.13).size = 0.9;
      tool(p, 'stall', BODY, 0, 0, 0, 0, 0, 0.92);
      Object.assign(p, { nod: 0.24, tilt: 0.3 * tap, look: s * 0.3 });
    },
    walk(p) {
      hand(p, L, 0.2, 1.06, 0.26, 0.3);
      tool(p, 'melon', L, 0, 0, 0, 0, 0.08);
    },
  },
  // Nobody has told them it is a parking enforcement match.
  'Game Day Fan': {
    work(p, t) {
      const u = round(t, 1.1);
      const cheer = Math.max(FIRST(round(t, 6)), LATER(round(t, 6)) * 0.4);
      const up = JUMP(u) * cheer;
      brace(p, 0.04 + (1 - up) * 0.06 * cheer, 0.05, 0.05);
      p.rise = up * 0.2;
      const wag = sway(t, 0.8);
      hand(p, R, mix(-0.28, -0.24, cheer) + wag * 0.08, mix(1.36, 1.86, cheer), 0.2, 0.2);
      tool(p, 'foamhand', R, 0.1, 0, -wag * 0.3, 0, 0.02).size = 1.2;
      hand(p, L, 0.28, mix(1.2, 1.78 + up * 0.1, cheer), mix(0.32, 0.18, cheer), 0.3);
      Object.assign(p, { nod: -0.12 * cheer, look: sway(t, 3) * 0.5, twist: wag * 0.1 });
    },
    walk(p, t) {
      hand(p, R, -0.42, 1.5, 0.04, 0.2);
      tool(p, 'foamhand', R, 0.1, 0, sway(t, 0.9) * 0.3).size = 1.1;
    },
  },
  // Goodnight. Good morning. Whichever it is.
  'Late Shift Home': {
    work(p, t) {
      const yawn = FIRST(round(t, 9));
      const doze = NOD(round(t, 9, 0.44)) * (1 - yawn);
      idle(p, t);
      tool(p, 'lunchpail', R);
      hand(p, R, -0.27, 0.86, 0.05);
      between(p, L, yawn, [0.27, 0.88, 0.05], [0.03, 1.52, 0.2], 0.8);
      Object.assign(p, { nod: mix(0.12, -0.24, yawn) + doze * 0.5, lean: mix(0.05, -0.1, yawn) + doze * 0.12, look: 0,
        tilt: doze * 0.24, sway: sway(t, 3.3) * 0.05 });
    },
    walk(p) {
      tool(p, 'lunchpail', R);
      Object.assign(p, { nod: 0.24, lean: 0.1, look: p.look * 0.3 });
    },
  },
};
