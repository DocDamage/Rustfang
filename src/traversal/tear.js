// Some climbers use the holds a wall has. This is for the one who makes his own.
import { scar } from '../city/scars.js';
import { TRAVERSAL } from '../config/traversal.js';

const EVERY = 2.9; // metres between fistfuls
const POWER = 7;

export function tearWall(f, dt, world) {
  const c = f.climb;
  if (!TRAVERSAL[f.def.id].tears || !c.active) return;
  c.torn += Math.hypot(c.up, c.side) * dt;
  if (c.torn < EVERY) return;
  c.torn = 0;
  c.fist = -c.fist;
  const side = c.fist * 1.1;
  const [x, y, z] = [f.body.x - c.nx * 0.9 + c.nz * side, f.body.y + 3.6, f.body.z - c.nz * 0.9 - c.nx * side];
  scar(world, x, y, z, 1.2, POWER, f);
  world.events.emit('wallTorn', { by: f, x, y, z, nx: c.nx, nz: c.nz });
}
