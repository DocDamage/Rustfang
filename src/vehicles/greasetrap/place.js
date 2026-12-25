// Works out part rotations from plain directions, so a panel can be told which way to face.
const AXES = { x: 0, y: 1, z: 2 };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (v, k) => v.map((n) => n * k);
const add = (a, b) => a.map((n, i) => n + b[i]);
const unit = (v) => scale(v, 1 / Math.hypot(...v));
const RAD = Math.PI / 180;

/** The rotation that points a part's `first` axis along `a` and its `second` axis as near to `b` as it can. */
export function aim(first, a, second, b) {
  const [i, j] = [AXES[first], AXES[second]];
  const k = 3 - i - j;
  const m = [];
  m[i] = unit(a);
  const along = m[i].reduce((sum, n, at) => sum + n * b[at], 0);
  m[j] = unit(add(b, scale(m[i], -along)));
  m[k] = (i + 1) % 3 === j ? cross(m[i], m[j]) : cross(m[j], m[i]);
  const [x, y, z] = m; // where each of the part's own axes ends up
  return [Math.atan2(-z[1], z[2]), Math.asin(Math.max(-1, Math.min(1, z[0]))), Math.atan2(-y[0], x[0])];
}

/**
 * A place on the shell of the meatball, a ball round the hips that rolls about the X axis. `side` is how far from the
 * middle toward the left cap (0 to 90) and `round` runs over the top, front, bottom and back (0 to 360).
 * `out` is the panel axis that faces outward, as in 'x' or '-y'; `turn` spins the panel on the spot. All in degrees.
 */
export function onBall(out, side, round, { radius = 1.4, turn = 0 } = {}) {
  const [s, a, t] = [side * RAD, round * RAD, turn * RAD];
  const normal = [Math.sin(s), Math.cos(s) * Math.cos(a), Math.cos(s) * Math.sin(a)];
  const toCap = [Math.cos(s), -Math.sin(s) * Math.cos(a), -Math.sin(s) * Math.sin(a)];
  const ahead = [0, -Math.sin(a), Math.cos(a)];
  const across = add(scale(toCap, Math.cos(t)), scale(ahead, Math.sin(t)));
  const axis = out.at(-1);
  const facing = out.startsWith('-') ? scale(normal, -1) : normal;
  return { bone: 'pelvis', p: scale(normal, radius), r: aim(axis, facing, axis === 'x' ? 'z' : 'x', across) };
}

/** Stowed inside the ball. */
export const inside = (p, r = [0, 0, 0]) => ({ bone: 'pelvis', p, r });
