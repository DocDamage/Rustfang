// Fists up. Every move starts and ends here, and lands at the same point of its time, so that whoever is on the
// other end knows when to feel it.
import { L, R, clearPose, hand, step } from '../pose.js';
import { brace, mix, sway, track } from '../moves.js';

export const LAND = 0.45; // how far through a move the blow arrives
export const GAP = 1.5; // metres between two people who have squared up
const READY = [[0.13, 1.4, 0.36], [-0.1, 1.32, 0.24]];

/** Out and back, with a wind-up first. */
export const THRUST = track(0, 0, 0.25, -0.3, LAND, 1, 0.58, 1, 0.85, 0, 1, 0);
/** From one side to the other, right through the middle at the moment it lands. */
export const ARC = track(0, 0, 0.27, -1, 0.63, 1, 0.8, 1, 1, 0);
/** How much of a move there is to see, against standing on guard. */
export const ON = track(0, 0, 0.16, 1, 0.82, 1, 1, 0);
/** Once round, finished by the time it lands. */
export const ROUND = track(0, 0, 0.12, 0, 0.5, 1, 1, 1);
export const HOP = track(0, 0, 0.18, 0, 0.4, 1, 0.52, 0.8, 0.72, 0, 1, 0);
const IN = track(0, 0, 0.34, 1, 0.6, 1, 1, 0);

export function guard(p, t) {
  clearPose(p, 'fight');
  const bounce = sway(t, 0.62);
  brace(p, 0.075 + bounce * 0.014, 0.05, 0.17);
  Object.assign(p, { twist: -0.28, nod: 0.08, lean: 0.1, sway: sway(t, 1.9) * 0.03 });
  for (const side of [L, R]) {
    const [x, y, z] = READY[side];
    hand(p, side, x, y + bounce * 0.012, z);
  }
}

/** Brings hands that are somewhere else back on guard as `k` goes to 0. */
export function ease(p, k) {
  for (const side of [L, R]) {
    const to = p.hands[side];
    const [x, y, z] = READY[side];
    Object.assign(to, { x: mix(x, to.x, k), y: mix(y, to.y, k), z: mix(z, to.z, k), out: to.out * k });
  }
  for (let i = 0; i < p.count; i++) p.tools[i].size *= Math.max(0.01, k);
}

/** Near enough for something that reaches `reach` metres. */
export const close = (p, u, reach) => { p.ahead = IN(u) * (GAP - reach); };

/** Weight onto the front foot as `k` goes to 1. */
export function lunge(p, k) {
  p.drop += 0.1 * k;
  step(p, L, 0.05, 0, 0.17 + 0.2 * k);
  step(p, R, -0.05, 0, -0.17 - 0.1 * k);
}
