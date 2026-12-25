// Rotations as plain { x, y, z, w } objects, so the simulation needs no graphics library.
export const createTurn = () => ({ x: 0, y: 0, z: 0, w: 1 });

export function noTurn(q) {
  q.x = 0;
  q.y = 0;
  q.z = 0;
  q.w = 1;
  return q;
}

export function copyTurn(out, q) {
  out.x = q.x;
  out.y = q.y;
  out.z = q.z;
  out.w = q.w;
  return out;
}

/** out = the shortest turn that takes unit vector a onto unit vector b. */
export function turnBetween(out, ax, ay, az, bx, by, bz) {
  const w = 1 + ax * bx + ay * by + az * bz;
  if (w < 1e-6) {
    // Opposite ways: any half turn will do.
    out.x = 1;
    out.y = 0;
    out.z = 0;
    out.w = 0;
    return out;
  }
  out.x = ay * bz - az * by;
  out.y = az * bx - ax * bz;
  out.z = ax * by - ay * bx;
  out.w = w;
  return tidyTurn(out);
}

/** Turns q about its own upright axis first, by `yaw`. */
export function turnAside(q, yaw) {
  const { x, y, z, w } = q;
  const sin = Math.sin(yaw / 2);
  const cos = Math.cos(yaw / 2);
  q.x = x * cos - z * sin;
  q.y = y * cos + w * sin;
  q.z = z * cos + x * sin;
  q.w = w * cos - y * sin;
  return tidyTurn(q);
}

export function tidyTurn(q) {
  const k = 1 / Math.hypot(q.x, q.y, q.z, q.w);
  q.x *= k;
  q.y *= k;
  q.z *= k;
  q.w *= k;
  return q;
}

/** q = first q, then `more`, seen from the world. */
export function turnFurther(q, more) {
  const { x, y, z, w } = q;
  q.x = more.w * x + more.x * w + more.y * z - more.z * y;
  q.y = more.w * y - more.x * z + more.y * w + more.z * x;
  q.z = more.w * z + more.x * y - more.y * x + more.z * w;
  q.w = more.w * w - more.x * x - more.y * y - more.z * z;
  return tidyTurn(q);
}

/** Turns a vector. `way` of -1 turns it back. */
export function turnVector(out, q, vx, vy, vz, way = 1) {
  const x = q.x * way;
  const y = q.y * way;
  const z = q.z * way;
  const tx = 2 * (y * vz - z * vy);
  const ty = 2 * (z * vx - x * vz);
  const tz = 2 * (x * vy - y * vx);
  out.x = vx + q.w * tx + y * tz - z * ty;
  out.y = vy + q.w * ty + z * tx - x * tz;
  out.z = vz + q.w * tz + x * ty - y * tx;
  return out;
}
