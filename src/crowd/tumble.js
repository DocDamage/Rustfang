// Off their feet: through the air, along the street, and into the water.
import { CITY } from '../config/city.js';
import { CROWD } from '../config/crowd.js';
import { castSegment, groundAt } from '../physics/queries.js';
import { leave } from './people.js';

const GRAVITY = 26;
const SLIDE = 0.35; // how much of their speed is left after touching the ground
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Sends somebody on their way. */
export function launch(p, vx, vy, vz, by, world) {
  Object.assign(p, { state: 'fly', prey: null, vx, vy, vz, by, spin: 5 + world.rng.next() * 9, at: world.time });
}

function splat(p, world, nx = 0, nz = 0) {
  world.events.emit('splat', { x: p.x, y: p.y, z: p.z, nx, nz, by: p.by, hard: Math.hypot(p.vx, p.vy, p.vz) });
}

export function tumble(p, dt, world) {
  p.vy -= GRAVITY * dt;
  const [nx, nz] = [p.x + p.vx * dt, p.z + p.vz * dt];
  const wall = castSegment(world.colliders, p.x, p.y + 0.9, p.z, nx, p.y + 0.9, nz);
  if (wall < 1) {
    const speed = Math.hypot(p.vx, p.vz) || 1;
    if (speed > 6) splat(p, world, -p.vx / speed, -p.vz / speed);
    p.vx *= -0.15;
    p.vz *= -0.15;
  } else {
    p.x = nx;
    p.z = nz;
  }
  p.y += p.vy * dt;
  if (p.y < CITY.water - 0.6) {
    world.events.emit('plop', { x: p.x, y: CITY.water, z: p.z });
    leave(p, world);
    return;
  }
  const floor = groundAt(world.colliders, p.x, p.z, p.y + 0.6, 0.6, 0.3, ground).y;
  if (p.y > floor || p.vy > 0) return;
  if (p.vy < -7) splat(p, world);
  p.y = floor;
  if (p.vy < -9) {
    p.vy *= -0.3;
    p.vx *= SLIDE;
    p.vz *= SLIDE;
    p.spin *= 0.6;
    return;
  }
  Object.assign(p, { state: 'down', wait: CROWD.lie, vx: 0, vy: 0, vz: 0, at: world.time });
}

/** Lying in the road until nobody is looking. */
export function lie(p, dt, world) {
  p.wait -= dt;
  const floor = groundAt(world.colliders, p.x, p.z, p.y + 0.4, 0.5, 0.3, ground).y;
  if (floor < p.y - 0.8) launch(p, 0, 0, 0, null, world);
  else p.y = floor;
  if (p.wait <= 0) leave(p, world);
}
