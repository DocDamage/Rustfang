// Robot running, air control, dashing and quick turns.
import { inertia, wearOf } from '../combat/weight.js';
import { ROBOT } from '../config/robot.js';
import { COMBAT } from '../config/combat.js';
import { paceWith } from '../combat/grip.js';
import { DASHES, TRAVERSAL } from '../config/traversal.js';
import { SWIM } from '../config/swim.js';
import { TURBO } from '../config/turbo.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { approach, clamp01, lerpAngle, smooth, turnToward, wrapAngle, yawOf } from '../core/maths.js';
import { spendTurbo } from '../core/turbo.js';
import { reelIn } from '../traversal/dash-reel.js';
import { readWish } from './steering.js';

const dashOf = (f) => DASHES[TRAVERSAL[f.def.id].dash];

export function startDash(f, cmd, world) {
  if (!spendTurbo(f, TURBO.dash)) return false;
  const w = readWish(cmd);
  const d = f.dash;
  const kind = dashOf(f);
  d.time = kind.time;
  d.speed = kind.speed * f.tune.dash;
  d.glide = kind.glide ?? 0;
  d.hits = [];
  if (!f.body.grounded) {
    f.body.vy = Math.max(f.body.vy, kind.lift);
    f.slam = Boolean(kind.slams);
    d.rolls = Boolean(kind.rolls);
    if (kind.freshFlips) f.air.flips = 0;
  }
  d.x = w.size > 0.2 ? w.x : Math.sin(f.yaw);
  d.z = w.size > 0.2 ? w.z : Math.cos(f.yaw);
  f.yaw = yawOf(d.x, d.z);
  if (kind.reels) reelIn(f, kind, world);
  d.room = roomAhead(f, d, world);
  f.marks.dash = world.time;
  world.events.emit('dash', f);
  return true;
}

/** Dashes at a target stop in striking distance instead of overshooting it. */
function roomAhead(f, d, world) {
  let room = Infinity;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || Math.abs(t.body.y - f.body.y) > 4) continue;
    const dx = t.body.x - f.body.x;
    const dz = t.body.z - f.body.z;
    const along = dx * d.x + dz * d.z;
    if (along < 0 || Math.abs(dx * d.z - dz * d.x) > 2.2) continue;
    room = Math.min(room, Math.max(0, along - COMBAT.contact));
  }
  return room;
}

/** Returns true while the dash owns movement. */
function tickDash(f, dt) {
  const d = f.dash;
  if (d.time <= 0) return false;
  d.time -= dt;
  let speed = d.time > 0 ? d.speed : ROBOT.dashExit;
  if (speed * dt > d.room) {
    speed = d.room / dt;
    d.time = 0;
  }
  d.room -= speed * dt;
  f.body.vx = d.x * speed;
  f.body.vz = d.z * speed;
  f.body.vy = Math.max(f.body.vy, 0);
  return true;
}

function startTurn(f) {
  f.turn.time = ROBOT.turnAroundTime;
  f.turn.from = f.yaw;
  f.turn.to = f.yaw + Math.PI;
}

function face(f, cmd, w, dt) {
  if (f.turn.time > 0) {
    f.turn.time -= dt;
    const t = smooth(clamp01(1 - f.turn.time / ROBOT.turnAroundTime));
    f.yaw = f.turn.from + (f.turn.to - f.turn.from) * t;
    return;
  }
  if (isHeld(cmd, ACT.aim)) f.yaw = lerpAngle(f.yaw, cmd.aimYaw, clamp01(ROBOT.turnRate * dt));
  else if (w.size > 0.1) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), ROBOT.turnRate * dt);
}

function groundSpeedLimit(f, cmd) {
  if (f.jump.charging && f.jump.time > ROBOT.tapWindow) return ROBOT.chargeSpeed;
  if (f.attack.holding) return ROBOT.chargeSpeed * 0.6;
  if (f.body.afloat) return SWIM.robot * paceWith(f);
  return (isHeld(cmd, ACT.aim) ? ROBOT.aimSpeed : ROBOT.runSpeed * paceWith(f)) * f.tune.run * (1 - 0.18 * wearOf(f));
}

function run(f, cmd, w, dt) {
  const b = f.body;
  const limit = groundSpeedLimit(f, cmd) * w.size;
  const speed = Math.hypot(b.vx, b.vz);
  const along = speed > 0.01 ? (b.vx * w.x + b.vz * w.z) / speed : 0;
  if (speed > ROBOT.runSpeed + 1 && (along > 0.2 || w.size < 0.1)) {
    // Fast arrivals from car form skid on with their momentum and can still be steered.
    const decel = w.size < 0.1 ? ROBOT.slideDecel * 2.6 : ROBOT.slideDecel;
    let yaw = yawOf(b.vx, b.vz);
    if (w.size > 0.1) yaw = turnToward(yaw, yawOf(w.x, w.z), ROBOT.slideSteer * dt);
    const next = Math.max(0, speed - decel * dt);
    b.vx = Math.sin(yaw) * next;
    b.vz = Math.cos(yaw) * next;
    return;
  }
  const step = (w.size > 0.1 ? ROBOT.accel : ROBOT.stopDecel) * dt / inertia(f);
  const dx = w.x * limit - b.vx;
  const dz = w.z * limit - b.vz;
  const gap = Math.hypot(dx, dz);
  if (gap <= step) {
    b.vx += dx;
    b.vz += dz;
  } else {
    b.vx += (dx / gap) * step;
    b.vz += (dz / gap) * step;
  }
}

const GLIDE = 0.16; // how much a fan underneath takes off gravity

function fly(f, w, dt) {
  const b = f.body;
  const gliding = f.dash.glide > 0 && !f.attack.move;
  f.dash.glide -= dt;
  const hover = gliding ? GLIDE : f.attack.move && f.attack.move.hover ? COMBAT.airHover : 1;
  b.vy -= (b.vy > 0 ? ROBOT.gravity : ROBOT.fallGravity) * hover * dt;
  if (w.size < 0.1) return;
  const before = Math.hypot(b.vx, b.vz);
  const cap = Math.max(ROBOT.runSpeed, before);
  b.vx += w.x * ROBOT.airAccel * w.size * dt;
  b.vz += w.z * ROBOT.airAccel * w.size * dt;
  const after = Math.hypot(b.vx, b.vz);
  if (after > cap) {
    b.vx *= cap / after;
    b.vz *= cap / after;
  }
}

/** Movement while neither climbing nor being carried by an attack. */
export function tickLocomotion(f, cmd, dt) {
  const w = readWish(cmd);
  if (wasPressed(cmd, ACT.turnAround)) startTurn(f);
  if (tickDash(f, dt)) return;
  face(f, cmd, w, dt);
  if (f.body.grounded) run(f, cmd, w, dt);
  else fly(f, w, dt);
}

/** Settles leftover speed while an attack plays without a target to lunge at. */
export function brakeForAttack(f, dt) {
  const b = f.body;
  const speed = Math.hypot(b.vx, b.vz);
  const next = approach(speed, 0, ROBOT.stopDecel * 0.55 * dt);
  const k = speed > 0.01 ? next / speed : 0;
  b.vx *= k;
  b.vz *= k;
  f.yaw = wrapAngle(f.yaw);
}
