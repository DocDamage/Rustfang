// Off a wall and on toward somebody: what Skidrift does instead of stopping. The body really gets there; all that is
// helped along is the angle it leaves at.
import { scar } from '../city/scars.js';
import { yawOf } from '../core/maths.js';

const LEAST = 0.12; // how squarely away from the wall somebody has to be before he bends toward them

/**
 * Sends a body back off the wall it has just met at `speed`. `bend` is how far it leans from the true angle toward
 * `target`. Returns false when that wall was not one to bounce off.
 */
export function rebound(f, target, { speed, bend, scar: size, wall }, world) {
  const { body: b } = f;
  const { nx, nz } = b.wall;
  if (Math.abs(nx) + Math.abs(nz) < 0.5) return false;
  let [x, z] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const into = x * nx + z * nz;
  if (into > 0.05) return false; // on his way out already
  [x, z] = [x - 2 * into * nx, z - 2 * into * nz];
  if (target?.canBeHit()) {
    const [dx, dz] = [target.body.x - b.x, target.body.z - b.z];
    const far = Math.hypot(dx, dz) || 1;
    if ((dx * nx + dz * nz) / far > LEAST) [x, z] = [x + (dx / far - x) * bend, z + (dz / far - z) * bend];
  }
  const long = Math.hypot(x, z) || 1;
  f.yaw = yawOf(x / long, z / long);
  Object.assign(b, { vx: (x / long) * speed, vz: (z / long) * speed });
  const at = { x: b.x - nx * b.radius, y: b.y + 1, z: b.z - nz * b.radius };
  scar(world, at.x, at.y, at.z, size, wall, f);
  world.events.emit('skidBounce', { by: f, ...at, nx, nz });
  return true;
}
