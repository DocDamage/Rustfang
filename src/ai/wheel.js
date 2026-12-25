// Driving to a point and driving through people.
import { BOTS } from '../config/bots.js';
import { CLASH } from '../config/clash.js';
import { CAR } from '../core/fighter.js';
import { clamp, wrapAngle, yawOf } from '../core/maths.js';
import { hold, tap } from './hands.js';
import { follow } from './route.js';

const speedOf = (f) => Math.hypot(f.body.vx, f.body.vz);

/** Turns the car toward a heading. Returns how far off it still is. */
export function steer(brain, yaw, pace, now) {
  const { f, hands } = brain;
  const { cmd } = hands;
  const off = wrapAngle(yaw - f.yaw);
  const size = Math.abs(off);
  const speed = speedOf(f);
  cmd.moveX = clamp(-off * 2.6, -1, 1);
  cmd.throttle = size > 2.2 && speed > 12 ? 0 : pace;
  if (size > 1.1 && speed > 16) hold(hands, 'handbrake', 0.12, now);
  if (size > 2.2 && speed > 20) cmd.brake = 1;
  return size;
}

/** Follows the streets to a place. */
export function driveTo(brain, world, x, z, pace = 1) {
  const { f, hands, route } = brain;
  const b = f.body;
  follow(route, brain.streets, b, x, z, world.time);
  const gap = Math.hypot(route.x - b.x, route.z - b.z);
  const yaw = gap > 0.5 ? yawOf(route.x - b.x, route.z - b.z) : f.yaw;
  const off = steer(brain, yaw, pace, world.time);
  if (off < 0.16 && gap > 26 && f.turbo.value > 55) hold(hands, 'boost', 0.3, world.time);
  hands.cmd.aimYaw = f.yaw;
  hands.cmd.aimPitch = 0;
  return gap;
}

/** Somebody is coming the other way flat out. Whether this bot turns away first is settled once for each run. */
function playsChicken(brain, world, target, gap) {
  const { f, hands, dare } = brain;
  const facing = Math.cos(target.yaw - f.yaw) < CLASH.headOn && target.form === CAR && target.car.boosting;
  if (!facing || gap > BOTS.ram) {
    if (gap > BOTS.ram) dare.by = null;
    return false;
  }
  if (dare.by !== target) Object.assign(dare, { by: target, brave: world.rng.next() < BOTS.nerve });
  if (!dare.brave || f.turbo.value < 3) return false;
  hold(hands, 'boost', 0.1, world.time);
  return true;
}

/**
 * Runs at the target and turns into a robot just before the bumper lands, which is worth far more than the ram
 * alone. Returns false when there is no clear run.
 */
export function charge(brain, world, target) {
  const { f, hands, route } = brain;
  const b = f.body;
  const t = target.body;
  follow(route, brain.streets, b, t.x, t.z, world.time);
  const gap = Math.hypot(t.x - b.x, t.z - b.z);
  if (!route.direct || Math.abs(t.y - b.y) > 4) return false;
  const lead = Math.min(0.7, gap / Math.max(20, speedOf(f)));
  const yaw = yawOf(t.x + t.vx * lead - b.x, t.z + t.vz * lead - b.z);
  const off = steer(brain, yaw, 1, world.time);
  hands.cmd.aimYaw = f.yaw;
  if (off < 0.2 && gap < BOTS.ram && f.turbo.value > 25) hold(hands, 'boost', 0.25, world.time);
  const rammed = f.ram.target === target && world.time - f.ram.at < 0.3;
  const near = gap < BOTS.flipAt && speedOf(f) > 11 && off < 0.6;
  if (!rammed && playsChicken(brain, world, target, gap)) return true;
  if ((rammed || near) && world.time > brain.flipAfter) {
    tap(hands, 'transform');
    brain.flipAfter = world.time + 0.6;
    brain.footSince = world.time;
  }
  return true;
}
