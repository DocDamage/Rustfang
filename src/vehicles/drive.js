// Car handling on the ground: instant response, and no sliding without the handbrake.
import { inertia, wearOf } from '../combat/weight.js';
import { DRIVE } from '../config/drive.js';
import { LOSS } from '../config/loss.js';
import { SWIM } from '../config/swim.js';
import { TURBO } from '../config/turbo.js';
import { ACT, isHeld } from '../core/input/actions.js';
import { approach, clamp, clamp01, damp, lerp, wrapAngle } from '../core/maths.js';
import { drainTurbo } from '../core/turbo.js';

function wantsDrift(f, cmd, speed) {
  if (Math.abs(speed) < DRIVE.driftMinSpeed) return false;
  if (isHeld(cmd, ACT.handbrake)) return true;
  if (cmd.throttle < 0.3 || cmd.brake < 0.3) return false;
  return f.car.drifting || Math.abs(cmd.moveX) > DRIVE.driftSteer;
}

function updateBoost(f, cmd, dt) {
  const wants = isHeld(cmd, ACT.boost) && f.turbo.value > (f.car.boosting ? 0 : TURBO.boostMin);
  f.car.boosting = wants && drainTurbo(f, TURBO.boostDrain * f.tune.drain * dt);
  return f.car.boosting;
}

function nextSpeed(f, cmd, speed, dt) {
  const top = f.body.afloat ? SWIM.car : f.def.topSpeed * (1 - 0.13 * wearOf(f));
  const { boost, kick, accel: pep } = f.tune;
  if (updateBoost(f, cmd, dt)) return approach(speed, top * TURBO.boostSpeed * boost, TURBO.boostAccel * kick * dt);
  if (cmd.brake > 0 && !f.car.drifting) {
    if (speed > 0.5) return Math.max(0, speed - DRIVE.brakeDecel * cmd.brake * dt);
    return Math.max(speed - DRIVE.reverseAccel * cmd.brake * dt, Math.min(speed, -DRIVE.reverseTop * cmd.brake));
  }
  if (cmd.throttle > 0) {
    const goal = top * cmd.throttle;
    if (speed > goal) return approach(speed, goal, DRIVE.overspeedDecel * dt);
    const accel = speed < 0 ? DRIVE.brakeDecel : lerp(DRIVE.accelLow, DRIVE.accelHigh, clamp01(speed / top)) * pep;
    return Math.min(goal, speed + accel * dt);
  }
  const over = Math.abs(speed) > top ? DRIVE.overspeedDecel : DRIVE.coastDecel;
  return approach(speed, 0, over * dt);
}

export function tickDrive(f, cmd, dt, now) {
  const b = f.body;
  const c = f.car;
  const speedNow = b.vx * Math.sin(f.yaw) + b.vz * Math.cos(f.yaw);
  c.drifting = wantsDrift(f, cmd, speedNow);
  if (c.drifting) c.driftAt = now;
  const load = inertia(f);
  c.steer += (cmd.moveX - c.steer) * damp(DRIVE.steerResponse / load, dt);

  const { tune } = f;
  const rate = c.drifting ? DRIVE.driftTurnRate * tune.drift : DRIVE.turnRate * tune.turn;
  const bite = clamp(speedNow / DRIVE.turnFullSpeed, -1, 1);
  f.yaw -= c.steer * rate * bite * dt * (1 - 0.12 * wearOf(f));
  if (f.loss.wheel) f.yaw += f.loss.side * LOSS.pull * bite * dt;

  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  let forward = b.vx * sin + b.vz * cos;
  let side = b.vz * sin - b.vx * cos;
  const grip = c.drifting ? DRIVE.driftGrip : c.looseGrip > 0 ? DRIVE.hitGrip : DRIVE.grip * tune.grip;
  if (c.looseGrip > 0) c.looseGrip -= dt;
  const traction=(b.soilGrip??1)*(1-.32*(b.roadWet||0));
  const kept = side * Math.exp(-grip * traction * dt);
  // Sideways speed becomes forward speed, so corners never kill momentum.
  const total = Math.hypot(forward, side);
  forward = Math.sign(forward || 1) * Math.sqrt(Math.max(0, total * total - kept * kept));
  side = kept;
  const driven = nextSpeed(f, cmd, forward, dt / (cmd.throttle || cmd.brake ? load : 1));
  forward += (driven-forward)*traction;
  forward = approach(forward,0,(b.rolling||0)*dt);
  if (c.drifting) forward = approach(forward, 0, DRIVE.driftScrub * dt);
  c.slip = side;
  c.reversing = forward < -1;
  b.vx = sin * forward - cos * side;
  b.vz = cos * forward + sin * side;
  c.pitch = approach(c.pitch, 0, DRIVE.autoLevelRate * dt);
  c.roll = approach(c.roll, 0, DRIVE.autoLevelRate * dt);
}

/** After a shallow wall hit, turns the nose along the wall instead of grinding into it. */
export function alignToWall(f, dt) {
  const w = f.body.wall;
  if (!w.hit) return;
  const tangent = Math.atan2(-w.nz, w.nx);
  const options = [tangent, tangent + Math.PI];
  for (const along of options) {
    const off = wrapAngle(along - f.yaw);
    if (Math.abs(off) < DRIVE.wallAssistAngle) {
      f.yaw += clamp(off, -DRIVE.wallAssistRate * dt, DRIVE.wallAssistRate * dt);
      return;
    }
  }
}
