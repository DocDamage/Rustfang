// The end of a flight.
import { scar } from '../../city/scars.js';

export function splash(s, hit, wall, world) {
  s.life = 0;
  const speed = Math.hypot(s.vx, s.vz) || 1;
  if (!hit) scar(world, s.x, s.y, s.z, 0.8, wall, s.by);
  world.events.emit('splat', { x: s.x, y: s.y, z: s.z, nx: -s.vx / speed, nz: -s.vz / speed, by: s.by, hard: speed,
    target: hit });
}
