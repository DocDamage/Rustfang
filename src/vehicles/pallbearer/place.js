// Works out rotations from plain directions, so long strips and rails can be laid by eye.
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function unit(v) {
  const long = Math.hypot(...v) || 1;
  return v.map((n) => n / long);
}

/** The rotation that lays a part's own +Z along `along`, with its +Y facing `face` as nearly as it can. */
export function aim(along, face) {
  const z = unit(along);
  const x = unit(cross(face, z));
  const y = cross(z, x);
  const yaw = Math.asin(Math.max(-1, Math.min(1, z[0])));
  if (Math.abs(z[0]) > 0.99999) return [Math.atan2(y[2], y[1]), yaw, 0];
  return [Math.atan2(-z[1], z[2]), yaw, Math.atan2(-y[0], x[0])];
}

/**
 * Hangs a cloak strip: it falls from `p`, its outside turned `turn` radians from straight back toward the side, and
 * its hem swung `out` metres away from the body for every metre it drops. `forward` corrects for a stooped back.
 */
export function hang(p, turn, out = 0, forward = 0) {
  const [x, z] = [Math.sin(turn), -Math.cos(turn)];
  return { p, r: aim([x * out, -1, z * out + forward], [-x, 0, -z]) };
}

/** The middle of a bar running from one point to another, with its top side facing `face`. */
export function span(from, to, face) {
  return { p: from.map((v, i) => (v + to[i]) / 2), r: aim(to.map((v, i) => v - from[i]), face) };
}

/**
 * Turns a mudguard so the straight line across its curve runs along the body. `high` is where its crown end points,
 * `outward` which way it bulges, `rise` and `run` its height and length (negative when the crown is the rear end).
 */
export function bow(high, outward, rise, run) {
  const size = Math.hypot(rise, run);
  const [s, c, way] = [rise / size, Math.abs(run) / size, Math.sign(run)];
  return aim(high.map((v, i) => way * (c * v - s * outward[i])), high.map((v, i) => s * v + c * outward[i]));
}
