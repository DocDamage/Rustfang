// The shield button: with the stick pushed it dodges that way, on its own it parries and raises a shield. Pressed in
// the middle of a beating it breaks free.
import { EVADE, PARRY, SHIELD } from '../config/evade.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { CAR } from '../core/fighter.js';
import { yawOf } from '../core/maths.js';
import { spendTurbo } from '../core/turbo.js';
import { readWish } from '../robots/steering.js';
import { stopGear } from '../traversal/gear.js';
import { startTrick } from '../traversal/tricks.js';
import { cancelAttack } from './attack.js';
import { breakFree } from './combo-break.js';

const STICK = 0.4;

function begin(f, time, world) {
  const e = f.evade;
  f.shield.until = -100;
  e.time = time;
  e.safe = world.time + Math.min(EVADE.safe, time);
  e.restUntil = world.time + time + EVADE.rest;
  e.parryUntil = -100;
}

function parry(f, world) {
  const e = f.evade;
  e.parryAt = world.time;
  e.parryUntil = world.time + PARRY.window;
  e.restUntil = world.time + PARRY.window + PARRY.rest;
  e.met = false;
  if (spendTurbo(f, SHIELD.cost)) {
    f.shield.at = world.time;
    f.shield.until = world.time + SHIELD.time;
    world.events.emit('shield', f);
  }
  if (f.form === CAR) startTrick(f, 'carspin', world, 0.42);
  world.events.emit('guard', f);
}

/** Barrel rolls to the side, a flip over the hood or the trunk. */
function dodgeCar(f, cmd, world) {
  const b = f.body;
  begin(f, EVADE.carTime, world);
  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  const sideways = Math.abs(cmd.moveX) >= Math.abs(cmd.moveY);
  if (sideways) {
    const way = -Math.sign(cmd.moveX); // +1 is the driver's left
    f.evade.x = cos * way * EVADE.carSide;
    f.evade.z = -sin * way * EVADE.carSide;
    startTrick(f, 'barrel', world, EVADE.carTime, way);
  } else {
    f.evade.x = 0;
    f.evade.z = 0;
    if (cmd.moveY < 0) {
      b.vx *= EVADE.carKeep;
      b.vz *= EVADE.carKeep;
    }
    startTrick(f, cmd.moveY > 0 ? 'carflip' : 'carback', world, EVADE.carTime);
  }
  b.vx += f.evade.x;
  b.vz += f.evade.z;
  b.vy = Math.max(b.vy, EVADE.carLift);
  b.grounded = false;
  world.events.emit('dodge', f);
}

function dodgeOnWall(f, cmd, world) {
  const c = f.climb;
  const size = Math.hypot(cmd.moveX, cmd.moveY);
  begin(f, EVADE.wallTime, world);
  c.run = 0;
  c.side = (cmd.moveX / size) * EVADE.wallSpeed;
  c.up = (cmd.moveY / size) * EVADE.wallSpeed;
  c.dash = EVADE.wallTime;
  if (Math.abs(c.side) > Math.abs(c.up)) startTrick(f, 'cartwheel', world, EVADE.wallTime * 1.5, -Math.sign(c.side));
  else startTrick(f, c.up > 0 ? 'frontflip' : 'backflip', world, EVADE.wallTime * 1.5);
}

/** Roll forward, cartwheel sideways, handspring back; in the air the same ways without touching the ground. */
function dodgeOnFoot(f, cmd, world) {
  const b = f.body;
  const w = readWish(cmd);
  const ahead = w.x * Math.sin(f.yaw) + w.z * Math.cos(f.yaw);
  const left = w.x * Math.cos(f.yaw) - w.z * Math.sin(f.yaw);
  const inAir = !b.grounded;
  const speed = Math.max(inAir ? EVADE.airSpeed : EVADE.speed, b.vx * w.x + b.vz * w.z);
  begin(f, inAir ? EVADE.airTime : EVADE.time, world);
  f.evade.x = w.x * speed;
  f.evade.z = w.z * speed;
  if (inAir) b.vy = Math.max(b.vy, EVADE.airLift);
  const time = inAir ? EVADE.airTime * 1.5 : EVADE.time;
  if (Math.abs(left) > Math.abs(ahead)) startTrick(f, inAir ? 'sideflip' : 'cartwheel', world, time, Math.sign(left));
  else if (ahead < 0) startTrick(f, inAir ? 'backflip' : 'handspring', world, time);
  else {
    f.yaw = yawOf(w.x, w.z);
    startTrick(f, inAir ? 'frontflip' : 'roll', world, time);
  }
}

/** Reads the button. Runs before anything else moves, so a dodge interrupts everything. */
export function tickEvade(f, cmd, dt, world) {
  const e = f.evade;
  if (e.time > 0) e.time -= dt;
  if (f.body.grounded || f.climb.active || f.swing.kind) e.spent = false;
  if (!wasPressed(cmd, ACT.shield) || f.tie.kind) return;
  if (f.state !== 'ok') {
    breakFree(f, world);
    return;
  }
  if (world.time < e.restUntil || f.hurt.time > 0) return;
  const pushed = Math.hypot(cmd.moveX, cmd.moveY) > STICK;
  if (!pushed) {
    parry(f, world);
    return;
  }
  const inAir = !f.body.grounded && !f.climb.active;
  if (inAir && e.spent) return;
  e.spent = inAir;
  if (f.form === CAR) {
    dodgeCar(f, cmd, world);
    return;
  }
  if (f.swing.kind) return;
  cancelAttack(f);
  stopGear(f, null, world);
  f.hitstop = 0;
  f.dash.time = 0;
  f.jump.charging = false;
  if (f.climb.active) dodgeOnWall(f, cmd, world);
  else dodgeOnFoot(f, cmd, world);
  world.events.emit('dodge', f);
}

/** Carries the robot through a dodge. Returns true while it owns movement. */
export function moveEvade(f, dt) {
  const e = f.evade;
  if (e.time <= 0) return false;
  const b = f.body;
  b.vx = e.x;
  b.vz = e.z;
  if (!b.grounded) b.vy -= 12 * dt;
  return true;
}
