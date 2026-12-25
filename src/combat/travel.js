// Thrown through walls and floors. The same rules carry fighters and practice dummies.
import { COMBAT } from '../config/combat.js';
import { ROOMS } from '../config/rooms.js';
import { TRAVEL } from '../config/travel.js';
import { isChasing } from './chase.js';
import { scoreWall } from './damage.js';

/** How far a blow can carry its victim: { walls, floors, floatUntil }. */
export const createTravel = () => ({ walls: 0, floors: 0, floatUntil: -100 });

/** Hit-stop, which dummies keep under another name. */
function halt(t, seconds) {
  if (t.isDummy) t.stop = seconds;
  else t.hitstop = Math.max(t.hitstop, seconds);
}

/** Notes what a blow is strong enough to send its victim through. */
export function setTravel(t, hit) {
  t.travel.walls = hit.heavy && Math.hypot(hit.vx, hit.vz) >= TRAVEL.force ? TRAVEL.walls : 0;
  t.travel.floors = hit.heavy && hit.vy <= TRAVEL.spike ? TRAVEL.floors : 0;
}

/** Damage from scenery, which counts toward the combo of whoever threw the victim. */
export const sceneryDamage = (by, amount) => (by ? scoreWall(by, amount) : amount);

/** A thrown body has just hit a wall. Returns the damage when it went through, or -1 when the wall held. */
export function throughWall(t, by, world) {
  const b = t.body;
  const { nx, nz, speed } = b.wall;
  if (t.travel.walls < 1 || !world.ruin?.burst(b, by)) return -1;
  const { keep, least, lift, floats, stop } = TRAVEL;
  t.travel.walls -= 1;
  b.wall.hit = false;
  t.travel.floatUntil = world.time + floats;
  b.vx -= nx * speed;
  b.vz -= nz * speed;
  const pace = Math.hypot(b.vx, b.vz) || 1;
  const k = Math.max(least, pace * keep) / pace;
  b.vx *= k;
  b.vz *= k;
  b.vy = Math.max(b.vy, lift);
  b.grounded = false;
  halt(t, stop);
  const dealt = sceneryDamage(by, COMBAT.wallDamage);
  world.events.emit('wallBreak', { target: t, by, damage: dealt, x: b.x, y: b.y + 2, z: b.z, nx, nz, speed });
  return dealt;
}

/** A spiked body has just landed. Returns the damage when it went on down, or -1 when the floor held. */
export function throughFloor(t, speed, by, world) {
  const b = t.body;
  if (t.travel.floors < 1 || speed < TRAVEL.floorSpeed || !world.ruin?.punch(b, by)) return -1;
  t.travel.floors -= 1;
  b.vy = -speed * TRAVEL.floorKeep;
  b.vx *= 0.4;
  b.vz *= 0.4;
  b.grounded = false;
  halt(t, TRAVEL.stop);
  const dealt = sceneryDamage(by, TRAVEL.floorDamage);
  world.events.emit('floorBreak', { target: t, by, damage: dealt, x: b.x, y: b.y, z: b.z, speed });
  return dealt;
}

/**
 * A robot that chases somebody, or dashes at a wall from inside a building, goes straight through. `vx` and `vz` are
 * its speed before it touched the wall.
 */
export function smashOut(f, vx, vz, world) {
  const b = f.body;
  if (!b.wall.hit || !world.ruin || b.wall.speed < ROOMS.dashOut) return false;
  const dashing = f.dash.time > 0 || world.time - f.marks.dash < 0.25;
  if (!isChasing(f, world) && !(dashing && world.ruin.hulls.roomAt(b.x, b.y, b.z))) return false;
  if (!world.ruin.burst(b, f)) return false;
  b.vx = vx * ROOMS.keep;
  b.vz = vz * ROOMS.keep;
  b.wall.hit = false;
  world.events.emit('breakOut', f);
  return true;
}

/** True while passing through a building. */
export const floats = (t, world) => world.time < t.travel.floatUntil;
