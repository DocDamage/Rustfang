// Turns where a fighter is looking into something to shoot at.
import { allied } from '../core/teams.js';
import { hidden } from '../combat/smoke.js';
import { CAR } from '../core/fighter.js';
import { ACT, isHeld } from '../core/input/actions.js';
import { clamp, wrapAngle, yawOf } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';

const CHEST = 1.9;
export const chestOf = (t) => t.body.y + (t.driver?1.15:t.form === CAR ? 0.8 : CHEST);

/** Clear line between two points in the open air. */
export const clearShot = (world, ax, ay, az, bx, by, bz) =>
  castSegment(world.colliders, ax, ay, az, bx, by, bz) >= 0.98;

/** Where shots leave from. `side` is -1 or 1 for the two barrels, 0 for the middle. */
export function muzzleOf(f, side, out) {
  const { body: b } = f;
  const car = f.form === CAR;
  const back = f.shootsBack ? -1 : 1;
  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  const ahead = (f.driver?.height ? .76 : car ? 1.9 : 1.1) * back;
  const wide = f.driver ? -.32 : (car ? 0.65 : 0.85) * side;
  out.x = b.x + sin * ahead + cos * wide;
  out.y = b.y + (f.driver ? 1.35 : car ? 0.95 : 2.3);
  out.z = b.z + cos * ahead - sin * wide;
  return out;
}

/**
 * Fills `out` with a unit direction and the target it leads to, if any. Cars shoot along their nose or straight
 * back; robots shoot where they look. Either way anyone close enough to the line gets the shot.
 */
export function aimFrom(f, cmd, world, muzzle, range, cone, out) {
  const car = f.form === CAR;
  f.shootsBack = car && isHeld(cmd, ACT.lookBack);
  const ride = car && f.body.ride.on && f.body.ride.ny < 0.8;
  const yaw = f.shootsBack ? f.yaw + Math.PI : car ? f.yaw : cmd.aimYaw;
  const pitch = car ? 0 : cmd.aimPitch;
  out.x = Math.sin(yaw) * Math.cos(pitch);
  out.y = Math.sin(pitch);
  out.z = Math.cos(yaw) * Math.cos(pitch);
  out.target = null;
  if (f.sign?.blind > world.time) return out;
  let best = Infinity;
  for (const t of world.targets) {
    if (allied(world, t, f)) continue;
    if (t === f || t.sign?.muted > world.time || !t.canBeHit() || hidden(world, t, muzzle.x, muzzle.z)) continue;
    const dx = t.body.x - muzzle.x;
    const dy = chestOf(t) - muzzle.y;
    const dz = t.body.z - muzzle.z;
    const gap = Math.hypot(dx, dy, dz);
    if (gap > range || gap < 0.5) continue;
    const off = Math.abs(wrapAngle(yawOf(dx, dz) - yaw));
    const rise = Math.abs(Math.asin(clamp(dy / gap, -1, 1)) - pitch);
    // A near target fills more of the view, and cars cannot tilt, so height matters less to them.
    const room = cone + 1.6 / gap;
    if (off > room || rise > (car || ride ? 1.1 : room + 0.1)) continue;
    const score = off + rise * 0.4 + gap * 0.006;
    if (score >= best || !clearShot(world, muzzle.x, muzzle.y, muzzle.z, t.body.x, chestOf(t), t.body.z)) continue;
    best = score;
    out.target = t;
    out.x = dx / gap;
    out.y = dy / gap;
    out.z = dz / gap;
  }
  return out;
}

export const gunCone = (f, gun) => (f.form === CAR ? gun.carCone : gun.cone);
