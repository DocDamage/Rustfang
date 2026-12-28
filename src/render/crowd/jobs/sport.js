// The beach, the marina, the gym, and everything with wheels or a ball.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, kneel, mix, round, stoop, sway, track } from '../moves.js';
import { FIRST, LATER, TAU, between, both, ride } from './common.js';

const BUMP = track(0, 1, 0.14, 0, 0.5, 0, 0.86, 0.2, 1, 1);
const FLOOR = track(0, 0, 0.1, 0, 0.3, 0.52, 0.42, 0.52, 0.56, 1, 0.72, 1, 0.94, 0, 1, 0); // floor, chest, overhead
const BEND = track(0, 1, 0.1, 1, 0.24, 0, 0.8, 0, 0.94, 1, 1, 1);
const TREE = track(0, 0, 0.06, 1, 0.42, 1, 0.5, 0, 1, 0);
const WARRIOR = track(0, 0, 0.5, 0, 0.58, 1, 0.92, 1, 1, 0);
const HOP = track(0, 0, 0.3, 0, 0.42, 1, 0.54, 0, 1, 0);
const DIP = track(0, 0, 0.16, 1, 0.3, 0, 0.52, 0, 0.6, 0.8, 0.72, 0, 1, 0);
const SHOT = track(0, 0, 0.56, 0, 0.66, 1, 0.82, 1, 0.9, 0, 1, 0);
const WHIRL = track(0, 0, 0.5, 0, 0.8, 1, 1, 1);

/** The ball between the hand and the pavement. `x` is where along the way across it bounces. */
function dribble(p, t, side = R, x = -0.3) {
  const k = Math.abs(Math.cos(t * 6.4));
  hand(p, side, x, 0.84 + k * 0.16, 0.36, 0.3);
  tool(p, 'volley', BODY, t * 5, 0, 0, x, 0.14 + k * 0.7, 0.4);
}

function glide(p, t, wide = 0.3) {
  const s = sway(t, 1.5);
  p.rise = 0;
  p.drop = 0.12;
  step(p, L, 0.04 + Math.max(0, s) * 0.12, Math.max(0, s) * 0.07, 0.04 - s * wide);
  step(p, R, -0.04 - Math.max(0, -s) * 0.12, Math.max(0, -s) * 0.07, 0.04 + s * wide);
  Object.assign(p, { sway: -s * 0.08, twist: s * 0.16, lean: 0.2 });
  return s;
}

export const SPORT = {
  // The tide is somewhere over there.
  'Beach Regular': {
    work(p, t) {
      const u = round(t, 1.7);
      const push = BUMP(u);
      brace(p, 0.03 + push * 0.05, 0.06, 0.06);
      const y = 1.86 + Math.sin(u * Math.PI) * 0.85;
      both(p, 0.13, 1.5 + push * 0.26, 0.26, 0.4);
      tool(p, 'beachball', BODY, t * 2, t, 0, sway(t, 3.4) * 0.05, y, 0.28);
      Object.assign(p, { nod: -0.3 - Math.sin(u * Math.PI) * 0.12, sway: sway(t, 3.4) * 0.05 });
    },
    walk(p) {
      tool(p, 'towel', BODY, 0.1, -0.5, 0, -0.22, 1.02, 0.13).size = 0.62;
      hand(p, L, 0.33, 0.98, 0.14, 0.2);
      tool(p, 'beachball', L, 0.4, 0, 0, 0.06, 0.06);
    },
  },
  // Knees, knees, knees.
  'Surfer': {
    work(p, t) {
      const [w, cut] = [sway(t, 2.9), LATER(round(t, 7))];
      p.turn = -Math.PI / 2;
      p.drop = 0.2 + cut * 0.12 + sway(t, 1.7) * 0.03;
      step(p, L, 0.18, 0.07, 0);
      step(p, R, -0.18, 0.07, 0);
      hand(p, L, 0.62, 1.12 + w * 0.12 + cut * 0.24, 0.16);
      hand(p, R, -0.56, 1.14 - w * 0.12 - cut * 0.3, 0.1 - cut * 0.14);
      Object.assign(p, { look: 1.1, lean: 0.24 + cut * 0.18, sway: w * 0.07, twist: cut * 0.35 });
      along(p, 'surfboard', -0.96, 0.06 + cut * 0.06, 0, 0.9, 0.06 - cut * 0.02, 0, Math.PI / 2);
    },
    walk(p) {
      hand(p, R, -0.31, 0.78, 0.06, 0.2);
      along(p, 'surfboard', -0.36, 0.94, -0.84, -0.36, 1.02, 1.0, Math.PI / 2);
    },
  },
  // Is that ours? No? What a shame.
  'Yacht Guest': {
    work(p, t) {
      idle(p, t);
      const u = round(t, 9);
      const [toast, gaze] = [FIRST(u), LATER(u)];
      hand(p, R, mix(-0.18, -0.34, toast), mix(1.2, 1.5, toast), mix(0.3, 0.44, toast), 0.2);
      tool(p, 'flute', R, 0, 0, sway(t, 1.7) * 0.06);
      between(p, L, gaze, [0.24, 0.98, 0.1], [0.08, 1.68, 0.2], 0.8);
      Object.assign(p, { nod: -0.12 * toast - 0.04, look: mix(p.look, sway(t, 3) * 0.7, gaze), lean: -0.05 });
    },
    walk(p) {
      hand(p, R, -0.2, 1.22, 0.28, 0.2);
      tool(p, 'flute', R);
    },
  },
  // Lift with the legs. Drop it so everybody hears.
  'Gym Regular': {
    work(p, t) {
      const u = round(t, 5.4);
      const [high, low] = [FLOOR(u), BEND(u)];
      stoop(p, low * 0.95);
      const y = high < 0.52 ? mix(0.44, 1.4, high / 0.52) : mix(1.4, 1.98, (high - 0.52) / 0.48);
      const z = high < 0.52 ? mix(0.4, 0.27, high / 0.52) : mix(0.27, 0.12, (high - 0.52) / 0.48);
      const shake = Math.sin(t * 38) * 0.008 * high;
      both(p, 0.34, y + shake, z, 0.3);
      tool(p, 'barbell', BODY, 0, 0, shake, 0, y + shake, z + 0.02);
      p.nod += -0.1 * high;
    },
    walk(p, t) {
      const c = sway(t, 1.6, 0, 1);
      hand(p, L, 0.27, mix(0.9, 1.34, c), mix(0.12, 0.28, c));
      hand(p, R, -0.27, mix(1.34, 0.9, c), mix(0.28, 0.12, c));
      tool(p, 'dumbbell', L);
      tool(p, 'dumbbell', R);
    },
  },
  // Breathe in. Ignore the siren. Breathe out.
  'Yoga Instructor': {
    work(p, t) {
      const u = round(t, 14);
      const [tree, war] = [TREE(u), WARRIOR(u)];
      const breath = sway(t, 4.2) * 0.02;
      p.drop = war * 0.26;
      step(p, L, 0.42 * war - 0.05 * tree, 0, 0);
      step(p, R, -0.42 * war + 0.13 * tree, 0.42 * tree, 0.1 * tree);
      const [x, y, z] = [mix(mix(0.05, 0.03, tree), 0.72, war), mix(mix(1.24, 1.98, tree), 1.44, war) + breath,
        mix(mix(0.26, 0.06, tree), 0.04, war)];
      both(p, x, y, z, 0.3);
      tool(p, 'mat', BODY, 0, Math.PI / 2, 0, 0, 0, 0);
      Object.assign(p, { look: 1.2 * war, nod: -0.05 });
    },
    walk(p) { both(p, 0.03, 1.26, 0.25, 0.6); },
  },
  // Left foot, right foot, point at the ceiling there is not.
  'Roller Dancer': {
    flee: true,
    work(p, t) {
      const u = round(t, 6);
      const [point, spin] = [sway(t, 1.1, 0, 1), WHIRL(u) * TAU * 2];
      glide(p, t, 0.16);
      p.turn = spin;
      p.lean = 0.02;
      const still = u > 0.5 && u < 0.84 ? 1 : 0;
      hand(p, R, mix(mix(0.2, -0.46, point), -0.2, still), mix(mix(0.96, 1.9, point), 1.3, still), 0.24, 0.3);
      hand(p, L, mix(0.24, 0.2, still), mix(1.0, 1.3, still), mix(0.09, 0.26, still), 0.8);
      p.look = mix(0.2, -0.4, point);
    },
    walk(p, t) {
      const s = glide(p, t);
      hand(p, L, 0.42, 1.1 + s * 0.06, 0.12 + s * 0.24);
      hand(p, R, -0.42, 1.1 - s * 0.06, 0.12 - s * 0.24);
      p.nod = -0.1;
    },
  },
  // Watch this. No, watch. You were not watching.
  'BMX Rider': {
    flee: true,
    work(p, t) {
      const u = round(t, 3.2);
      const [up, dip] = [HOP(u), DIP(u)];
      ride(p, 'bmx', 0.5, { crank: 0.17, bars: 0.98, far: 0.44, drop: 0.06 + dip * 0.2, lean: 0.24 });
      const bike = p.tools[p.count - 1];
      p.rise = up * 0.44;
      p.pitch = -0.34 * up + 0.12 * dip;
      bike.y = 0;
      p.look = 0.3 * sway(t, 5);
    },
    walk(p, t, beat) {
      ride(p, 'bmx', beat, { crank: 0.17, bars: 0.96, far: 0.44, drop: 0.08, lean: 0.36 });
    },
  },
  // Ball is life. Life is also trying to cross the road.
  'Streetball Player': {
    work(p, t) {
      const u = round(t, 7.2);
      const shoot = SHOT(u);
      if (u < 0.56) {
        const cross = Math.floor(t * 0.9) % 2 ? 1 : -1;
        brace(p, 0.16, 0.12, 0.12);
        dribble(p, t, cross > 0 ? L : R, cross * 0.3);
        hand(p, cross > 0 ? R : L, cross * -0.42, 1.1, 0.24, 0.3);
        Object.assign(p, { lean: 0.26, twist: cross * 0.2, nod: -0.1, look: sway(t, 1.7) * 0.4 });
        return;
      }
      brace(p, 0.04, 0.02, 0.06);
      p.rise = shoot * 0.34 * (u < 0.86 ? 1 : 0);
      hand(p, R, -0.08, mix(1.2, 1.94, shoot), mix(0.34, 0.24, shoot), 0.2);
      hand(p, L, 0.1, mix(1.2, 1.8, shoot), mix(0.34, 0.22, shoot), 0.2);
      const off = Math.max(0, (u - 0.7) / 0.3);
      if (off < 0.6) tool(p, 'volley', BODY, -off * 9, 0, 0, 0, mix(1.26, 2.06, shoot) + off * 2.4 - off * off * 1.6,
        0.4 + off * 1.6).size = 1 - off * 0.5;
      p.nod = -0.24 * shoot;
    },
    walk(p, t) {
      dribble(p, t);
      p.lean += 0.06;
    },
  },
  // Turn it off? Why would anybody turn it off?
  'Motorcycle Rider': {
    work(p, t) {
      const rev = LATER(round(t, 4.6));
      const shake = Math.sin(t * 44) * (0.004 + rev * 0.008);
      p.drop = 0.07;
      p.shift = -0.06;
      step(p, L, 0.2, 0, 0.02);
      step(p, R, -0.2, 0, 0.02);
      hand(p, L, 0.35, 1.0 + shake, 0.5, 0.4);
      hand(p, R, -0.35, 1.0 + shake - rev * 0.03, 0.5, 0.4 + rev * 0.4);
      tool(p, 'motorbike', BODY, 0, 0, shake * 2, 0, shake, 0.26);
      for (const [i, x] of [-0.17, 0.17].entries()) {
        const u = round(t, 0.7, i * 0.5);
        tool(p, 'puff', BODY, 0, t, 0, x, 0.28 + u * 0.24, -0.55 - u * 0.5).size = (0.12 + u * 0.3) * (0.4 + rev * 0.9);
      }
      Object.assign(p, { lean: 0.22, nod: -0.1, look: sway(t, 6) * 0.5 * (1 - rev) });
    },
    walk(p) {
      hand(p, L, 0.33, 0.98, 0.1, 0.2);
      tool(p, 'helmet', L, 0, 0, 0, 0.05, 0.06);
      Object.assign(p, { out: 0.12 });
    },
  },
  // It is not rust. It is patina. It is rust.
  'Car Enthusiast': {
    work(p, t) {
      const proud = LATER(round(t, 9));
      const a = t * 5.6;
      kneel(p, 0.95);
      hand(p, R, mix(Math.cos(a) * 0.15, -0.3, proud), mix(0.46 + Math.sin(a) * 0.15, 0.82, proud), mix(0.62, 0.4,
        proud), 0.3);
      tool(p, 'cloth', R, 1.57);
      between(p, L, proud, [0.28, 0.72, 0.6], [0.26, 1.2, 0.44], 0.3);
      tool(p, 'rim', BODY, 0, Math.PI, 0, 0, 0, 0.76);
      Object.assign(p, { lean: mix(0.4, 0.04, proud), nod: 0.24, tilt: 0.3 * proud });
    },
    walk(p) {
      tool(p, 'lugwrench', R, 2.9);
      hand(p, L, 0.3, 1.02, 0.12, 0.2);
      tool(p, 'hubcap', L, 0, 1.4);
    },
  },
};
