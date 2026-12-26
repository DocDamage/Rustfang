// How an attack moves the body: picking somebody to go for, closing the gap, and settling again afterwards.
import { COMBAT } from '../config/combat.js';
import { clamp, turnToward, yawOf } from '../core/maths.js';
import { brakeForAttack } from '../robots/locomotion.js';
import { readWish } from '../robots/steering.js';
import { seekTarget } from './targeting.js';

const FACE_RATE = 34;

export function aimMove(f, cmd, world) {
  const a = f.attack;
  const w = readWish(cmd);
  let x = w.size > 0.25 ? w.x : Math.sin(f.yaw);
  let z = w.size > 0.25 ? w.z : Math.cos(f.yaw);
  a.target = seekTarget(world, f, x, z, a.move.endsOnLanding ? COMBAT.diveRange
    : a.move.range ?? COMBAT.seekRange);
  if (a.target) {
    const dx = a.target.body.x - f.body.x;
    const dz = a.target.body.z - f.body.z;
    const gap = Math.hypot(dx, dz);
    if (gap > 0.3) {
      x = dx / gap;
      z = dz / gap;
    }
  }
  a.dirX = x;
  a.dirZ = z;
}

/** Dives drift over their target before they drop. */
function hoverOver(f, target, dt) {
  const b = f.body;
  const left = Math.max(dt, (f.attack.move.startup - f.attack.time) * (f.attack.cadence ?? 1));
  const dx = target.body.x - b.x;
  const dz = target.body.z - b.z;
  const gap = Math.hypot(dx, dz);
  const speed = Math.min(COMBAT.lungeMax, gap / left);
  b.vx = gap > 0.1 ? (dx / gap) * speed : 0;
  b.vz = gap > 0.1 ? (dz / gap) * speed : 0;
}

/** Closes the gap during the wind-up, so the blow connects as it lands. */
export function lunge(f, dt) {
  const a = f.attack;
  const b = f.body;
  const { move, target } = a;
  if (!f.climb.active) f.yaw = turnToward(f.yaw, yawOf(a.dirX, a.dirZ), FACE_RATE * dt);
  if (move.endsOnLanding && target) {
    hoverOver(f, target, dt);
    return;
  }
  if (!target || move.still || move.endsOnLanding || a.holding) {
    if (b.grounded) brakeForAttack(f, dt);
    else if (move.hover) b.vy *= 0.86;
    return;
  }
  const left = Math.max(dt, (move.startup - a.time) * (a.cadence ?? 1));
  const dx = target.body.x - b.x;
  const dz = target.body.z - b.z;
  const gap = Math.hypot(dx, dz);
  if (gap > 0.3) {
    a.dirX = dx / gap;
    a.dirZ = dz / gap;
  }
  const close = clamp((gap - (move.contact ?? COMBAT.contact)) / left, -14, COMBAT.lungeMax);
  b.vx = a.dirX * close;
  b.vz = a.dirZ * close;
  if (!b.grounded || target.body.y - b.y > 1.2) {
    b.vy = clamp((target.body.y - b.y) / left, -40, 40);
    if (b.vy > 0) b.grounded = false;
  }
}

export function settle(f, dt) {
  const b = f.body;
  if (b.grounded) {
    brakeForAttack(f, dt);
  } else if (f.attack.move.hover) {
    b.vx *= 0.9;
    b.vz *= 0.9;
    b.vy = clamp(b.vy - 9 * dt, -7, 7);
  } else if (!f.attack.move.endsOnLanding) {
    b.vy -= 30 * dt;
  }
}
