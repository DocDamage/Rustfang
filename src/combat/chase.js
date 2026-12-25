// Going after somebody who has just been sent flying. A dash follows them, through the same walls, and arrives with
// a punch already on its way. A flip gives chase on wheels.
import { CHASE } from '../config/travel.js';
import { TURBO } from '../config/turbo.js';
import { clamp, wrapAngle, yawOf } from '../core/maths.js';
import { spendTurbo } from '../core/turbo.js';

const NEVER = -100;

export const createChase = () => ({ victim: null, at: NEVER, target: null, until: NEVER, wheels: false });

/** Notes who was just thrown, so a dash or flip can follow. */
export function noteThrow(f, victim, now) {
  f.chase.victim = victim;
  f.chase.at = now;
}

const gapOf = (f, t) => Math.hypot(t.body.x - f.body.x, t.body.y - f.body.y, t.body.z - f.body.z);

export function mayChase(f, world) {
  const { victim, at } = f.chase;
  return Boolean(victim) && world.time - at <= CHASE.window && victim.state === 'air' && victim.canBeHit()
    && !f.climb.active && gapOf(f, victim) < CHASE.range;
}

function begin(f, seconds, wheels, world) {
  const c = f.chase;
  c.target = c.victim;
  c.victim = null;
  c.until = world.time + seconds;
  c.wheels = wheels;
  world.events.emit('chase', { by: f, target: c.target, wheels });
}

/** The dash button, right after a launch. Costs what a dash costs. */
export function startChase(f, world) {
  if (!spendTurbo(f, TURBO.dash)) return false;
  begin(f, CHASE.time, false, world);
  f.dash.time = 0;
  f.marks.dash = world.time;
  world.events.emit('dash', f);
  return true;
}

/** The flip button, right after a launch. Returns the heading. */
export function chaseOnWheels(f, world) {
  const { body: b } = f;
  const { body: t } = f.chase.victim;
  begin(f, CHASE.carTime, true, world);
  const gap = Math.hypot(t.x - b.x, t.z - b.z) || 1;
  b.vx = ((t.x - b.x) / gap) * CHASE.carSpeed;
  b.vz = ((t.z - b.z) / gap) * CHASE.carSpeed;
  if (!b.grounded) b.vy = Math.max(b.vy, 4);
  return yawOf(b.vx, b.vz);
}

export const isChasing = (f, world) => f.chase.target !== null && world.time < f.chase.until;

export function endChase(f) {
  f.chase.target = null;
  f.chase.wheels = false;
}

/** Catches up: the victim hangs for a moment, and the blow that was asked for follows. */
function arrive(f, world) {
  const t = f.chase.target;
  const b = f.body;
  b.vx = t.body.vx * CHASE.settle;
  b.vy = t.body.vy * CHASE.settle;
  b.vz = t.body.vz * CHASE.settle;
  t.travel.floatUntil = world.time + CHASE.hold;
  if (!f.attack.queue.length) f.attack.queue.push('L');
  f.attack.bufferedAt = world.time;
  endChase(f);
  world.events.emit('caught', { by: f, target: t });
}

/** Flies a robot at whoever it is chasing. Returns true while it owns the body. */
export function runChase(f, dt, world) {
  const c = f.chase;
  if (!c.target || c.wheels) return false;
  const t = c.target;
  const b = f.body;
  if (!isChasing(f, world) || !t.canBeHit()) {
    endChase(f);
    b.vx *= 0.5;
    b.vz *= 0.5;
    b.vy = clamp(b.vy, -8, 8);
    return false;
  }
  f.attack.bufferedAt = world.time; // presses made on the way are kept
  const dx = t.body.x - b.x;
  const dy = t.body.y - b.y;
  const dz = t.body.z - b.z;
  const gap = Math.hypot(dx, dy, dz) || 1;
  const speed = Math.max(CHASE.speed, Math.hypot(t.body.vx, t.body.vy, t.body.vz) + CHASE.faster);
  f.yaw = yawOf(dx, dz);
  if (gap <= CHASE.contact + speed * dt) {
    arrive(f, world);
    return false;
  }
  b.vx = (dx / gap) * speed;
  b.vy = (dy / gap) * speed;
  b.vz = (dz / gap) * speed;
  if (dy > 0.5) b.grounded = false;
  return true;
}

/** Bends a car's path toward whoever it is chasing. */
export function steerChase(f, dt, world) {
  const c = f.chase;
  if (!c.target || !c.wheels) return;
  const t = c.target;
  if (!isChasing(f, world) || !t.canBeHit()) {
    endChase(f);
    return;
  }
  const b = f.body;
  const speed = Math.hypot(b.vx, b.vz);
  const off = wrapAngle(yawOf(t.body.x - b.x, t.body.z - b.z) - yawOf(b.vx, b.vz));
  if (Math.abs(off) > 1.4) return; // already past
  const yaw = yawOf(b.vx, b.vz) + clamp(off, -4 * dt, 4 * dt);
  b.vx = Math.sin(yaw) * speed;
  b.vz = Math.cos(yaw) * speed;
  f.yaw = yaw;
}
