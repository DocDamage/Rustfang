// Full rotation control in the air, with an automatic landing on the wheels.
import { DRIVE } from '../config/drive.js';
import { TURBO } from '../config/turbo.js';
import { ACT, isHeld } from '../core/input/actions.js';
import { approach, clamp, damp, wrapAngle } from '../core/maths.js';
import { drainTurbo } from '../core/turbo.js';
import { footingAt } from '../physics/queries.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

function spin(rate, input, dt) {
  const pushed = rate + input * DRIVE.spinAccel * dt;
  const eased = input === 0 ? approach(pushed, 0, DRIVE.spinDamp * dt) : pushed;
  return clamp(eased, -DRIVE.spinMax, DRIVE.spinMax);
}

/** Off a vertical lip the car comes round by itself to point back down the ramp, unless the player spins it. */
function turnInVert(f, dt) {
  const b = f.body;
  const c = f.car;
  const { ride } = b;
  if (c.spinX !== 0 || c.spinY !== 0 || c.spinZ !== 0) ride.comeRound = 0;
  if (ride.comeRound === 0) return;
  const drop = Math.max(0, b.y - ride.high);
  const left = (b.vy + Math.sqrt(b.vy * b.vy + 2 * DRIVE.gravity * drop)) / DRIVE.gravity;
  const step = ride.comeRound * Math.min(1, (dt * 1.15) / Math.max(left, dt));
  ride.comeRound -= step;
  f.yaw += step;
}

export function tickCarAir(f, cmd, dt, world) {
  const b = f.body;
  const c = f.car;
  b.vy -= DRIVE.gravity * dt;
  c.drifting = false;
  const rolling = isHeld(cmd, ACT.handbrake) || cmd.brake > 0.3;
  c.spinY = spin(c.spinY, rolling ? 0 : -cmd.moveX * 0.55, dt);
  c.spinZ = spin(c.spinZ, rolling ? cmd.moveX : 0, dt);
  c.spinX = spin(c.spinX, cmd.moveY, dt);

  f.yaw += c.spinY * dt;
  c.pitch = wrapAngle(c.pitch + c.spinX * dt);
  c.roll = wrapAngle(c.roll + c.spinZ * dt);

  if (b.ride.vert) {
    c.boosting = false;
    turnInVert(f, dt);
    return;
  }
  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  c.boosting = isHeld(cmd, ACT.boost) && f.turbo.value > 0
    && drainTurbo(f, TURBO.boostDrain * f.tune.drain * dt);
  const push = c.boosting ? TURBO.boostAccel * 0.6 : cmd.throttle * DRIVE.airSteer;
  const top = f.def.topSpeed * (c.boosting ? TURBO.boostSpeed * f.tune.boost : 1);
  if (b.vx * sin + b.vz * cos < top) {
    b.vx += sin * push * dt;
    b.vz += cos * push * dt;
  }
  levelForLanding(f, dt, world);
}

function levelForLanding(f, dt, world) {
  const b = f.body;
  const c = f.car;
  if (b.vy > 0) return;
  footingAt(world.colliders, b.x + b.vx * 0.1, b.z + b.vz * 0.1, b.y, b.step, 0.3, b.draft, ground);
  const drop = b.y - ground.y;
  if (drop / Math.max(4, -b.vy) > DRIVE.autoLevelTime) return;
  const k = damp(DRIVE.autoLevelRate, dt);
  c.pitch -= wrapAngle(c.pitch) * k;
  c.roll -= wrapAngle(c.roll) * k;
  c.spinX *= 1 - k;
  c.spinY *= 1 - k;
  c.spinZ *= 1 - k;
}

/** Touchdown: wheels down, and speed turns to follow the nose instead of dying. */
export function landCar(f) {
  const b = f.body;
  const c = f.car;
  const speed = Math.hypot(b.vx, b.vz);
  const forward = b.vx * Math.sin(f.yaw) + b.vz * Math.cos(f.yaw);
  const keep = forward < -speed * 0.5 ? -speed : speed;
  b.vx = Math.sin(f.yaw) * keep;
  b.vz = Math.cos(f.yaw) * keep;
  c.spinX = 0;
  c.spinY = 0;
  c.spinZ = 0;
  c.jumped = false;
}
