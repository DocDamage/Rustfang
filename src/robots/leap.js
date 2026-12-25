// Jumps and charged leaps for both forms, from the ground, just past a ledge, or off a wall.
import { CLIMB } from '../config/climb.js';
import { COMBAT } from '../config/combat.js';
import { DRIVE } from '../config/drive.js';
import { ROBOT } from '../config/robot.js';
import { TURBO } from '../config/turbo.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { CAR } from '../core/fighter.js';
import { clamp01, lerp, yawOf } from '../core/maths.js';
import { spendTurbo } from '../core/turbo.js';
import { leaveWall } from './climb.js';
import { PARKOUR } from '../config/traversal.js';
import { startTrick } from '../traversal/tricks.js';
import { runOff } from '../traversal/wall-run.js';
import { readWish } from './steering.js';

const NEVER = -100;

function canJump(f, now) {
  return f.body.grounded || f.climb.active || now - f.jump.leftGround < ROBOT.coyote;
}

export function tickJump(f, cmd, dt, world) {
  const j = f.jump;
  const now = world.time;
  if (f.body.grounded || f.climb.active) j.leftGround = now;
  if (wasPressed(cmd, ACT.jump)) j.buffer = now;
  if (!j.charging && now - j.buffer < ROBOT.jumpBuffer && canJump(f, now)) {
    j.charging = true;
    j.time = 0;
    j.buffer = NEVER;
  }
  if (!j.charging) return;
  j.time += dt;
  const held = isHeld(cmd, ACT.jump);
  const leaving = !canJump(f, now - dt);
  if (held && !leaving) return;
  j.charging = false;
  j.leftGround = NEVER;
  const charge = clamp01((j.time - ROBOT.tapWindow) / (ROBOT.chargeTime - ROBOT.tapWindow));
  const power = (spendTurbo(f, TURBO.jump) ? 1 : ROBOT.weakJump) * f.tune.jump * (charge > 0 ? f.tune.leap : 1);
  if (f.climb.active) leapFromWall(f, cmd, charge, power, world);
  else if (f.form === CAR) hopCar(f, charge, power);
  else leapFromGround(f, cmd, charge, power, now);
  f.body.grounded = false;
  if (held) f.air.held = 0; // still down: keep holding to bring the signature gear out
  f.marks.jump = now;
  f.marks.leap = charge;
  world.events.emit('jump', f);
}

function hopCar(f, charge, power) {
  f.body.vy = Math.max(f.body.climbRate, 0) * 0.6 + lerp(DRIVE.jump, DRIVE.jumpCharged, charge) * power;
  f.car.jumped = true;
}

function leapFromGround(f, cmd, charge, power, now) {
  const b = f.body;
  const w = readWish(cmd);
  if (charge === 0 && chaseLaunched(f, now)) return;
  b.vy = lerp(ROBOT.jump, ROBOT.leapUp, charge) * power;
  const speed = Math.hypot(b.vx, b.vz);
  const useStick = w.size > 0.2;
  if (!useStick && charge === 0) return;
  const x = useStick ? w.x : Math.sin(cmd.aimYaw);
  const z = useStick ? w.z : Math.cos(cmd.aimYaw);
  const wanted = charge > 0 ? lerp(ROBOT.runSpeed, ROBOT.leapForward, charge) * power : ROBOT.tapForward;
  const go = Math.max(speed, wanted);
  b.vx = x * go;
  b.vz = z * go;
  f.yaw = yawOf(x, z);
}

/** A tap right after a launcher follows the target into the air. */
function chaseLaunched(f, now) {
  const t = f.launched.target;
  if (!t || now - f.launched.at > COMBAT.airRamWindow || t.body.grounded) return false;
  const b = f.body;
  const dx = t.body.x - b.x;
  const dz = t.body.z - b.z;
  const gap = Math.hypot(dx, dz);
  if (gap > COMBAT.chaseRange) return false;
  const rise = Math.max(0, t.body.y - b.y);
  b.vy = Math.max(ROBOT.jump, Math.sqrt(2 * ROBOT.gravity * (rise + 1.5)));
  const k = gap > COMBAT.contact ? (gap - COMBAT.contact) / 0.28 / gap : 0;
  b.vx = t.body.vx + dx * k;
  b.vz = t.body.vz + dz * k;
  f.yaw = yawOf(dx, dz);
  return true;
}

/**
 * Off a wall: stick up hops higher, sideways leaps along it, neutral or down kicks away.
 * A charged leap always launches off the wall, toward the stick.
 */
function leapFromWall(f, cmd, charge, power, world) {
  const c = f.climb;
  const b = f.body;
  if (c.run > 0) {
    runOff(f, PARKOUR.wallRunKick, CLIMB.kickUp * power);
    leaveWall(f, world.time);
    f.yaw = yawOf(b.vx, b.vz);
    startTrick(f, 'sideflip', world);
    return;
  }
  if (charge === 0 && cmd.moveY > 0.5) {
    c.up = Math.max(c.up, CLIMB.hop * power);
    world.events.emit('wallHop', f);
    return;
  }
  const { nx, nz } = c;
  const sideX = nz * cmd.moveX;
  const sideZ = -nx * cmd.moveX;
  const out = lerp(CLIMB.kickOut, CLIMB.chargedOut, charge) * power;
  const up = lerp(CLIMB.kickUp, CLIMB.chargedUp, charge) * power;
  const sideways = Math.abs(cmd.moveX) > 0.5 && charge === 0;
  const push = sideways ? out * 0.5 : out;
  const slide = sideways ? CLIMB.sideLeap : out * 0.7;
  leaveWall(f, world.time);
  b.vx = nx * push + sideX * slide;
  b.vz = nz * push + sideZ * slide;
  b.vy = up;
  f.yaw = yawOf(b.vx, b.vz);
}
