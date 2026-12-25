// Small scalar helpers shared by the simulation and the renderer.
export const TAU = Math.PI * 2;

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

/** Frame-rate independent blend factor. */
export const damp = (rate, dt) => 1 - Math.exp(-rate * dt);

/** Moves v toward target by at most step. */
export function approach(v, target, step) {
  if (v < target) return Math.min(v + step, target);
  return Math.max(v - step, target);
}

/** Wraps an angle to -PI..PI. */
export function wrapAngle(a) {
  let r = (a + Math.PI) % TAU;
  if (r < 0) r += TAU;
  return r - Math.PI;
}

/** Turns angle a toward b by at most step radians. */
export function turnToward(a, b, step) {
  const d = wrapAngle(b - a);
  return a + clamp(d, -step, step);
}

export const lerpAngle = (a, b, t) => a + wrapAngle(b - a) * t;

/** Heading whose forward direction is (x, z). Yaw 0 faces +Z. */
export const yawOf = (x, z) => Math.atan2(x, z);
