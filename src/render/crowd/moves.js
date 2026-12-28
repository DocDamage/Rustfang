// Timing for the people in the streets, and the positions that several trades share.
import { L, R, along, hand, step } from './pose.js';

const TAU = Math.PI * 2;

/** How far through a round of `every` seconds, from 0 to 1. */
export const round = (t, every, from = 0) => {
  const k = t / every + from;
  return k - Math.floor(k);
};

/** Back and forth between two values, once in `every` seconds. */
export const sway = (t, every, a = -1, b = 1, from = 0) => (
  (a + b) / 2 - ((b - a) / 2) * Math.cos(TAU * (t / every + from)));

/** A curve through (time, value) pairs, easy at every one of them. Times run from 0 to 1. */
export function track(...keys) {
  return (u) => {
    let i = 0;
    while (i < keys.length - 4 && u > keys[i + 2]) i += 2;
    const k = Math.min(1, Math.max(0, (u - keys[i]) / (keys[i + 2] - keys[i])));
    return keys[i + 1] + (keys[i + 3] - keys[i + 1]) * k * k * (3 - 2 * k);
  };
}

export const mix = (a, b, k) => a + (b - a) * k;

/** Knees bent, feet apart and flat on the ground. */
export function brace(p, down = 0.06, wide = 0.08, ahead = 0.1) {
  p.drop = down;
  step(p, L, wide, 0, ahead);
  step(p, R, -wide, 0, -ahead);
}

/** Down on the right knee. `k` is how far down. */
export function kneel(p, k = 1) {
  p.drop = 0.4 * k;
  p.shift = 0.02 * k;
  step(p, L, 0.05, 0, 0.3 * k);
  step(p, R, -0.03, 0.02 * k, -0.4 * k);
}

/** Bends at the hips and the knees, to pick something up. */
export function stoop(p, k) {
  p.drop = 0.34 * k;
  p.shift = -0.16 * k;
  p.lean = 0.95 * k;
  p.nod = -0.35 * k;
  step(p, L, 0.07, 0, 0.05);
  step(p, R, -0.07, 0, -0.05);
}

/** Shifts their weight now and then, like anybody who stands about. */
export function idle(p, t) {
  const side = sway(t, 5.3);
  p.sway = side * 0.025;
  p.twist = sway(t, 7.9) * 0.06;
  p.look = sway(t, 9.7) * 0.35;
  brace(p, 0.012, 0.01, 0.03);
}

/**
 * A long tool over the right shoulder with its head up behind them, `long` metres from the hand. With `ahead` it is
 * the working end that points forward and up.
 */
export function shoulder(p, name, long, ahead = false) {
  const [x, y, z] = [-0.17, 1.2, 0.25];
  hand(p, R, x, y, z);
  if (ahead) along(p, name, x - 0.06, y + 0.44, z - 0.9, x, y + 0.1, z + 0.3);
  else along(p, name, x - long * 0.05, y + long * 0.7, z - long * 0.7, x, y, z);
}
