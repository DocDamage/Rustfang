// A turret on a vehicle: it turns toward whoever its owner is after, at the speed of a turret, and comes back to the
// front when there is nobody. What it does is only looks; where a shot goes is up to the move that fires it.
import { Matrix4 } from 'three';
import { CAR } from '../../core/fighter.js';
import { chestOf } from '../../weapons/aim.js';
import { clamp, clamp01, damp, wrapAngle, yawOf } from '../../core/maths.js';

const SEES = 60; // metres
const TURN = 3.4; // radians a second
const KICK = 0.55; // seconds the gun takes to run out again
const HIGH = 0.95; // how far up it points for something that has to come down again

const step = new Matrix4();

/** Whoever this move is meant for, or else the nearest there is. */
function victim(f, world) {
  const own = f.tactic.on ? f.tactic.target : f.super.on ? f.super.target : null;
  if (own?.canBeHit?.()) return own;
  let best = null;
  let near = SEES;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
    if (gap < near) [best, near] = [t, gap];
  }
  return best;
}

/** `z` and `high` are the middle of the turret ring, and `trunnion` how far ahead of that the gun hangs. */
export function createTurret({ z, high, trunnion }) {
  let yaw = 0;
  let pitch = 0;
  const turret = {
    kick: 0,
    update(f, world, dt) {
      const since = world.time - (f.marks.shell ?? -9);
      turret.kick = since < 0.05 ? clamp01(since / 0.05) : Math.max(0, 1 - (since - 0.05) / KICK) ** 2;
      const t = f.form === CAR ? victim(f, world) : null;
      const gap = t ? Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z) : 0;
      // A shot on its way somewhere in particular says where that is.
      const busy = f.tactic.on || f.super.on;
      const way = busy && f.turret !== null ? f.turret : t && gap > 1 ? yawOf(t.body.x - f.body.x,
        t.body.z - f.body.z) : f.yaw;
      const goal = f.form === CAR ? wrapAngle(way - f.yaw) : 0;
      const off = wrapAngle(goal - yaw);
      yaw = wrapAngle(yaw + clamp(off * damp(9, dt), -TURN * dt, TURN * dt));
      const lobbing = world.time < (f.marks.lob ?? -9);
      const rise = lobbing ? HIGH : t ? clamp(Math.atan2(chestOf(t) - f.body.y - high, gap || 1), -0.08, 0.4) : 0;
      pitch += (rise - pitch) * damp(lobbing ? 16 : 6, dt);
    },
    /** Turns whatever `out` places next, and tips it up as well if it belongs to the gun. */
    turn(out, gun) {
      out.multiply(step.makeTranslation(0, high, z)).multiply(step.makeRotationY(yaw));
      if (gun) {
        out.multiply(step.makeTranslation(0, 0, trunnion)).multiply(step.makeRotationX(-pitch));
        out.multiply(step.makeTranslation(0, 0, -trunnion));
      }
      out.multiply(step.makeTranslation(0, -high, -z));
    },
  };
  return turret;
}
