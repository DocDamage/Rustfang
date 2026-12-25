// Meeting a wall at a slant at speed: run along it, then leap off or fly from its end.
import { PARKOUR } from '../config/traversal.js';
import { approach } from '../core/maths.js';
import { readWish } from '../robots/steering.js';

/** Speed along the wall, positive toward (nz, -nx). */
const slant = (nx, nz, vx, vz) => vx * nz - vz * nx;

/** True when movement skims the wall instead of facing it. */
export function skims(wall, vx, vz, cmd) {
  const along = slant(wall.nx, wall.nz, vx, vz);
  const into = -(vx * wall.nx + vz * wall.nz);
  if (Math.abs(along) < PARKOUR.wallRunMin || Math.abs(along) < into * 0.9) return false;
  const w = readWish(cmd);
  return w.size > 0.4 && slant(wall.nx, wall.nz, w.x, w.z) * Math.sign(along) > 0.45 && into > 0.5;
}

export function startWallRun(f, wall, vx, vz) {
  const c = f.climb;
  c.run = PARKOUR.wallRunTime;
  c.side = slant(wall.nx, wall.nz, vx, vz);
  c.up = Math.max(PARKOUR.wallRunLift, Math.min(f.body.vy, 14));
}

/** Returns true while the run decides the speeds. */
export function tickWallRun(f, cmd, dt) {
  const c = f.climb;
  if (!(c.run > 0)) return false;
  c.run -= dt;
  const w = readWish(cmd);
  const way = Math.sign(c.side) || 1;
  if (w.size < 0.3 || slant(c.nx, c.nz, w.x, w.z) * way < -0.3 || f.attack.move) c.run = 0;
  c.side = approach(c.side, way * PARKOUR.wallRunSpeed, 30 * dt);
  c.up = approach(c.up, -5, PARKOUR.wallRunSink * dt);
  return true;
}

/** The velocity a run hands over when it leaves the wall. */
export function runOff(f, out, up) {
  const c = f.climb;
  const b = f.body;
  b.vx = c.nz * c.side + c.nx * out;
  b.vz = -c.nx * c.side + c.nz * out;
  b.vy = up;
  c.run = 0;
}
