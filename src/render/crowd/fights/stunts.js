// Moves that take some nerve, some wheels, a friend with paws, or something nobody brings to a fight.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { mix, sway, track } from '../moves.js';
import { ride } from '../jobs/common.js';
import { HOP, LAND, ON, ROUND, THRUST, ease, lunge } from './stance.js';
import { smack } from './weapons.js';

const TAU = Math.PI * 2;
const FLY = track(0, 0, 0.2, 0, LAND, 1, 1, 1);
const OUT = track(0, 0, 0.24, 0, LAND, 1, 0.86, 0, 1, 0); // away and back again
const BURST = track(0, 0, 0.24, 0, 0.36, 1, 0.68, 1, 0.8, 0, 1, 0);
const FLAT = track(0, 0, 0.2, 0, LAND, 1, 0.58, 1, 0.86, 0, 1, 0);
const REAR = track(0, 0, 0.3, 1, LAND, 0.1, 0.6, 0, 1, 0);
const LASH = track(0, 0, 0.24, -1, LAND, 1, 0.8, 0.2, 1, 0);
const after = (u) => Math.max(0, (u - LAND) / (1 - LAND));

/** Feet from where they were on guard to where a move puts them, as `k` goes to 1. */
function shuffle(p, feet, k) {
  p.feet.forEach((to, i) => {
    for (const axis of ['x', 'y', 'z']) to[axis] = mix(feet[i][axis], to[axis], k);
  });
}

/** A move with something in hand, or with BODY in front of them. */
export const holding = (pose, name, { side = R, big = 1, rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0 } = {}) =>
  (p, u, t) => {
    pose(p, u, t);
    tool(p, name, side, rx, ry, rz, x, y, z).size = big * Math.max(0.01, ON(u));
  };

/** Round with something that hangs from its handle, a case or a pail, by the handle. */
export const swing = (name, options = {}) => (p, u) => {
  smack(name, { reach: 0.58, big: 1, ...options })(p, u);
  const it = p.tools[p.count - 1];
  Object.assign(it, { tx: 2 * it.x - it.tx, ty: 2 * it.y - it.ty, tz: 2 * it.z - it.tz });
};

/** Something out of something held up in one hand: `stream` as far as whoever it is for. */
export const blast = (name, stream, { y = 1.45, h = 1.32, big = 0.5, size = 1, rx = 0, ry = 0 } = {}) => (p, u, t) => {
  const [k, on] = [ON(u), BURST(u)];
  hand(p, R, -0.1, h + Math.sin(t * 45) * 0.01 * on, 0.52, 0.2);
  hand(p, L, 0.05, h - 0.05, 0.44, 0.3);
  tool(p, name, R, rx, ry).size = size;
  ease(p, k);
  if (on > 0.02) along(p, stream, -0.08, h + 0.09, 0.68, 0, y, 1.6, t * 9).size = big * (0.3 + 0.7 * on);
  p.lean = mix(p.lean, 0.2, k);
  p.ahead -= 0.08 * on;
  lunge(p, k);
};

/** Out, off them and back into the same hand. */
export const boomerang = (name, { y = 1.5, big = 1, rx = 0 } = {}) => (p, u) => {
  const [k, f, beat] = [ON(u), OUT(u), THRUST(u)];
  hand(p, R, mix(0.1, -0.24, Math.max(0, beat)), 1.36, 0.36 + 0.24 * beat, 0.3);
  ease(p, k);
  p.twist = mix(p.twist, 0.4 - 0.8 * Math.max(0, beat), k);
  lunge(p, k * 0.8);
  const from = p.hands[R];
  const wide = Math.sin(f * Math.PI) * (u < LAND ? -0.3 : 0.4);
  tool(p, name, BODY, rx, rx ? 0 : u * 26, rx ? u * 26 : 0, mix(from.x, 0, f) + wide, mix(from.y, y, f), mix(from.z
    + 0.1, 1.4, f)).size = big * Math.max(0.01, k);
};

/** Along the ground and into their feet. `r` is half as high as it is. */
export const roll = (name, { r = 0.52, big = 0.8 } = {}) => (p, u) => {
  const [k, f, off] = [ON(u), FLY(u), after(u)];
  const beat = Math.max(0, THRUST(u));
  for (const side of [L, R]) hand(p, side, side === L ? 0.15 : -0.15, 0.95, 0.36 + 0.3 * beat);
  ease(p, k);
  p.lean = mix(p.lean, 0.5, k);
  lunge(p, k * 1.3);
  const z = mix(0.62, 1.35, f) - off * 0.5;
  const [a, up] = [z / (r * big), r * big];
  tool(p, name, BODY, a, 0, 0, 0, up - up * Math.cos(a), z - up * Math.sin(a)).size = big * Math.max(0.01, k);
};

/** A word to somebody on four legs, who takes it from there, up to height `y`. */
export const sic = (name, { y = 0.75, big = 1 } = {}) => (p, u) => {
  const [k, f, off] = [ON(u), FLY(u), after(u)];
  hand(p, R, -0.08, 1.46, 0.3 + 0.34 * Math.max(0, THRUST(u)));
  hand(p, L, 0.26, 1.0, 0.1, 0.3);
  ease(p, k);
  p.twist = mix(p.twist, 0.1, k);
  p.lean = mix(p.lean, 0.2, k);
  const down = Math.min(1, off * 2.2);
  const up = y * f * f * (1 - down * down);
  tool(p, name, BODY, -0.75 * f * (1 - down), 0, 0, mix(0.5, 0.02, f) + off * 0.4, up, mix(0.1, 1.0, f) - off * 0.8)
    .size = big * Math.max(0.01, k);
};

/** `count` of them, round and round somebody's head. */
export const swarm = (name, { y = 1.5, count = 6, big = 1 } = {}) => (p, u, t) => {
  const [k, on] = [ON(u), BURST(u)];
  const beat = Math.max(0, THRUST(u));
  for (const side of [L, R]) hand(p, side, (side === L ? 1 : -1) * mix(0.14, 0.4, beat), mix(1.3, 1.72, beat), 0.4,
    0.3);
  ease(p, k);
  p.lean = mix(p.lean, 0, k);
  for (let i = 0; i < count && on > 0.02; i++) {
    const a = t * 7 + (i / count) * TAU;
    tool(p, name, BODY, 0, -a, 0, Math.cos(a) * 0.4 * on, y + sway(t, 0.7, -0.16, 0.16, i * 0.37), mix(0.5, 1.4, on)
      + Math.sin(a) * 0.4 * on).size = big * on;
  }
};

/** A line cracked like a whip, at height `y`. */
export const whip = (line, { y = 1.45, far = 1.35 } = {}) => (p, u) => {
  const [k, f] = [ON(u), LASH(u)];
  const up = Math.max(0, f);
  hand(p, R, -0.2, mix(1.6, Math.min(1.4, y + 0.25), up) + Math.max(0, -f) * 0.2, 0.26 + 0.34 * f, 0.3);
  ease(p, k);
  p.twist = mix(p.twist, -0.4 * f, k);
  p.lean = mix(p.lean, 0.12 + (y < 0.7 ? 0.25 : 0.1) * up, k);
  lunge(p, k * up);
  const { x, y: h, z } = p.hands[R];
  along(p, line, x, h, z, mix(-0.4, 0.02, up), mix(h - 0.4 * (1 + Math.min(0, f)) + Math.max(0, -f) * 0.3, y, up),
    mix(z - 0.1 - Math.max(0, -f) * 0.9, far, up)).size = Math.max(0.01, k);
};

/** Head first and flat out, `height` metres off the ground. */
export const dive = (height = 0.45) => (p, u) => {
  const k = FLAT(u);
  Object.assign(p, { pitch: 1.3 * k, rise: HOP(u) * height, twist: mix(p.twist, 0, k), nod: -0.6 * k,
    drop: mix(p.drop, 0, k) + 0.2 * Math.max(0, 1 - Math.abs(u - 0.2) * 9) });
  for (const side of [L, R]) hand(p, side, side === L ? 0.13 : -0.13, 1.94, 0.12, 0.1);
  ease(p, k);
  for (const side of [L, R]) step(p, side, 0, 0.03 * k, (side === L ? 0.17 : -0.17) * (1 - k));
};

/** Flat on their back all of a sudden, with one foot where a chin was. */
export const deathDrop = (p, u) => {
  const k = FLAT(u);
  Object.assign(p, { pitch: -1.15 * k, rise: -0.52 * k, twist: mix(p.twist, 0, k), nod: 0.4 * k });
  hand(p, L, 0.55, 1.2, -0.05);
  hand(p, R, -0.55, 1.2, -0.05);
  ease(p, k);
  step(p, R, 0, 0.75 * k, mix(-0.17, 0.62, k));
  step(p, L, 0.05 * k, 0.16 * k, mix(0.17, 0.16, k));
};

/** Heels over head, backward or with `way` 1 forward, and into them on the way round. */
export const flip = (way = -1, height = 0.75) => (p, u) => {
  const k = ON(u);
  const tuck = Math.max(0, 1 - Math.abs(u - 0.32) * 5);
  const out = FLAT(u);
  Object.assign(p, { pitch: way * TAU * ROUND(u), rise: HOP(u) * height, twist: mix(p.twist, 0, k), lean: 0.1 + 0.3
    * tuck, drop: p.drop + 0.2 * tuck });
  for (const side of [L, R]) hand(p, side, side === L ? 0.4 : -0.4, 1.2, 0.2);
  ease(p, k);
  step(p, R, 0, 0.2 * tuck + 0.75 * out, mix(-0.17, 0.75, out));
  step(p, L, 0, 0.2 * tuck, 0.17 * (1 - k));
};

/** Over the top of something planted in the ground, both feet first. */
export const vault = (name, { long = 1.1, big = 1 } = {}) => (p, u) => {
  const [k, f] = [ON(u), FLAT(u)];
  p.rise = HOP(u) * 0.5;
  const y = Math.min(1.42, long - p.rise);
  hand(p, L, 0.02, y, 0.42, 0.3);
  hand(p, R, -0.04, y - 0.16, 0.44, 0.3);
  ease(p, k);
  along(p, name, 0.04, -p.rise, 0.62, 0, y + 0.1, 0.4).size = big * Math.max(0.01, k);
  Object.assign(p, { lean: mix(p.lean, -0.3, f), twist: mix(p.twist, 0, k) });
  for (const side of [L, R]) step(p, side, 0, 0.7 * f, mix(side === L ? 0.17 : -0.17, 0.78, f));
};

/** Astride something with two wheels: up on the back one, and down with the front. */
export const rear = (name, { crank = 0.17, bars = 0.98, far = 0.44, up = 0.8, run = 0.3 } = {}) => (p, u) => {
  const k = ON(u);
  const feet = p.feet.map((foot) => ({ ...foot }));
  const { twist } = p;
  ride(p, name, u * 9, { crank, bars, far, drop: 0.06, lean: 0.26 });
  shuffle(p, feet, k);
  ease(p, k);
  const lift = REAR(u);
  Object.assign(p, { twist: mix(twist, 0, k), pitch: -up * lift, rise: lift * up * 0.34 });
  p.ahead += run * Math.max(0, THRUST(u));
};
