// Transforming: instant, free, and possible from the ground, the air or a wall.
import { formLock } from '../modes/state.js';
import { CLIMB } from '../config/climb.js';
import { FLIP } from '../config/flip.js';
import { cancelAttack, finishEarly } from '../combat/attack.js';
import { chaseOnWheels, mayChase } from '../combat/chase.js';
import { flipIntoCar, flipIntoRobot, skipBack } from '../combat/flip-combos.js';
import { putDown } from '../combat/held.js';
import { boltOnHeld } from '../combat/salvage.js';
import { releaseHold } from '../combat/hold.js';
import { partPlunge } from '../combat/plunge.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { BOT, CAR, flatSpeed, shapeBody } from '../core/fighter.js';
import { approach, yawOf } from '../core/maths.js';
import { canGrip, leaveWall, startClimb } from '../robots/climb.js';
import { readWish } from '../robots/steering.js';
import { stopGear } from '../traversal/gear.js';

const NEVER = -100;

/** Rewards a flip timed to a landing or a hit, whichever of the two comes first. */
export function checkPerfect(f, momentAt, world) {
  const now = world.time;
  if (now - momentAt > FLIP.perfectWindow || now - f.flip.lastPress > FLIP.perfectWindow) return;
  if (f.flip.perfectUntil > now) return;
  f.flip.perfectUntil = now + FLIP.perfectHold;
  world.events.emit('perfect', f);
}

function toRobot(f, cmd, world) {
  const b = f.body;
  const now = world.time;
  const hit = f.impact;
  const crashed = now - hit.at < CLIMB.impactMemory;
  const speed = flatSpeed(f);
  f.form = BOT;
  shapeBody(f);
  f.car.boosting = false;
  f.attack.queue.length = 0;
  if (speed > 3) f.yaw = yawOf(b.vx, b.vz);
  if (!b.grounded) b.vy = Math.max(b.vy, Math.min(b.vy + FLIP.airLift, FLIP.airLift));
  // Holding jump through the flip brings the signature gear straight out.
  if (!b.grounded && isHeld(cmd, ACT.jump)) f.air.held = 0;
  if (crashed && canGrip(f, hit, world)) {
    // A flip just after a crash turns the crash itself into a run up the wall.
    startClimb(f, hit, hit.speed, world);
    hit.at = NEVER;
    return;
  }
  flipIntoRobot(f, cmd, speed, world);
}

function launchOffWall(f, cmd, launch, world) {
  const { nx, nz, up } = f.climb;
  const b = f.body;
  leaveWall(f, world.time);
  const sideways = Math.abs(cmd.moveX) > 0.5 && Math.abs(cmd.moveX) > Math.abs(cmd.moveY);
  const x = sideways ? nz * Math.sign(cmd.moveX) * 0.95 + nx * 0.32 : nx;
  const z = sideways ? -nx * Math.sign(cmd.moveX) * 0.95 + nz * 0.32 : nz;
  b.vx = x * launch;
  b.vz = z * launch;
  b.vy = CLIMB.carKickUp + Math.max(0, up) * 0.45;
  return yawOf(x, z);
}

function toCar(f, cmd, world) {
  const b = f.body;
  const launch = f.def.topSpeed * FLIP.carLaunch;
  let yaw = null;
  partPlunge(f, world);
  finishEarly(f, world);
  f.hitstop = 0;
  if (f.climb.active) {
    yaw = launchOffWall(f, cmd, launch, world);
  } else {
    yaw = flipIntoCar(f, world);
    if (yaw === null && mayChase(f, world)) yaw = chaseOnWheels(f, world);
    if (yaw === null) {
      const w = readWish(cmd);
      const speed = flatSpeed(f);
      const x = w.size > 0.3 ? w.x : speed > 5 ? b.vx / speed : Math.sin(f.yaw);
      const z = w.size > 0.3 ? w.z : speed > 5 ? b.vz / speed : Math.cos(f.yaw);
      const go = Math.max(launch, b.vx * x + b.vz * z);
      b.vx = x * go;
      b.vz = z * go;
      if (!b.grounded) b.vy = Math.max(b.vy, Math.min(b.vy + FLIP.airLift, FLIP.airLift));
      yaw = yawOf(x, z);
    }
  }
  cancelAttack(f);
  releaseHold(f);
  boltOnHeld(f, world);
  putDown(f, world);
  stopGear(f, null, world);
  f.slide.on = false;
  f.swing.kind = '';
  f.evade.time = 0;
  f.slam = false;
  f.trick.name = '';
  f.dash.time = 0;
  f.turn.time = 0;
  f.form = CAR;
  f.yaw = yaw;
  f.car.steer = 0;
  f.car.roll = 0;
  f.car.driftAt = NEVER;
  shapeBody(f);
}

export function tickFlip(f, cmd, dt, world) {
  f.flip.age += dt;
  if (formLock(world, f)) return;
  const skipping = f.form === CAR && world.time < f.skipUntil && wasPressed(cmd, ACT.light | ACT.gun);
  const locked = world.bout?.rule && world.bout.rule !== 'hybrid';
  if (!locked && (skipping || wasPressed(cmd, ACT.transform))) {
    f.flip.lastPress = world.time;
    f.flip.age = 0;
    f.hitstop = 0;
    f.jump.charging = false;
    if (f.form === CAR) toRobot(f, cmd, world);
    else toCar(f, cmd, world);
    if (skipping) {
      cmd.pressed &= ~(ACT.light | ACT.gun);
      skipBack(f, world.time);
    }
    f.marks.flip = world.time;
    checkPerfect(f, Math.max(f.flip.lastHit, f.marks.land), world);
    world.events.emit('flip', f);
  }
  f.flip.p = approach(f.flip.p, f.form === CAR ? 0 : 1, dt / f.def.flipTime);
}
