// The blow somebody lands with, worked out once per car.
import { MEAT } from '../../config/crowd.js';

const made = {};

export function specOf(id) {
  const { damage, knock, stop } = MEAT[id];
  made[id] ??= { damage, knock, stop, free: true, shot: true, kind: 'meat' };
  return made[id];
}

/** A little to one side of where it was going. */
export function spreadOut({ x, y, z }, speed, spread, rng) {
  return { vx: (x + rng.range(-spread, spread)) * speed, vy: (y + rng.range(-spread, spread) * 0.5) * speed,
    vz: (z + rng.range(-spread, spread)) * speed };
}
