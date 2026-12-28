// Where the player is looking: right stick or mouse, chase swing, wall framing, aim assist and soft-lock.
import { CAMERA } from '../config/camera.js';
import { INPUT } from '../config/input.js';
import { CAR } from './fighter.js';
import { ACT, isHeld } from './input/actions.js';
import { clamp, damp, wrapAngle, yawOf } from './maths.js';

const LEAP_SWING = 0.45; // seconds the view turns to follow a leap off a wall
const DRIFT_SHARE = 0.4;

export function createLook(yaw) {
  return { yaw, pitch: CAMERA.restPitch, manual: 0, lock: null, flicked: false, turn: 0, leap: 0, climbed: false,
    back: false,
    turned: 0 };
}

function readTurn(look, input, form, dt) {
  const { options } = input;
  const aiming = isHeld(input.command, ACT.aim);
  const sense = (form === CAR ? options.carSensitivity : options.robotSensitivity)
    * (aiming ? options.aimSensitivity ?? 1 : 1);
  const invert = options.invertY ? -1 : 1;
  const stickX = input.look.x * INPUT.padLookYaw * sense * dt;
  const stickY = input.look.y * INPUT.padLookPitch * sense * dt * invert;
  const mouseX = input.look.mouseX * INPUT.mouseLook * sense;
  const mouseY = -input.look.mouseY * INPUT.mouseLook * sense * invert;
  input.look.mouseX = 0;
  input.look.mouseY = 0;
  look.stirred = Math.abs(input.look.x) + Math.abs(input.look.y) > 0.02 || Math.abs(mouseX) + Math.abs(mouseY) > 0.001;
  const gyro = options.gyroAim && aiming ? input.pad?.device?.gyro : null;
  const gain = (options.gyroSensitivity ?? 1) * dt;
  return { x: stickX + mouseX + (gyro?.[1] ?? 0) * gain,
    y: stickY + mouseY + (gyro?.[0] ?? 0) * gain * invert };
}

const settle = (look, yaw, pitch, rate, dt) => {
  const k = damp(rate, dt);
  look.yaw += wrapAngle(yaw - look.yaw) * k;
  look.pitch += (pitch - look.pitch) * k * 0.6;
};

function chase(look, f, dt) {
  const b = f.body;
  const speed = Math.hypot(b.vx, b.vz);
  if (b.ride.vert) {
    settle(look, f.yaw, CAMERA.restPitch, CAMERA.vertSwing, dt);
    return;
  }
  const forward = b.vx * Math.sin(f.yaw) + b.vz * Math.cos(f.yaw);
  let goal = f.yaw;
  if (!b.grounded && speed > 6) goal = yawOf(b.vx, b.vz);
  else if (forward > 6) goal = f.yaw + wrapAngle(yawOf(b.vx, b.vz) - f.yaw) * DRIFT_SHARE;
  settle(look, goal, CAMERA.restPitch, CAMERA.carSwing, dt);
}

function eyeOf(f) {
  return { x: f.body.x, y: f.body.y + 3, z: f.body.z };
}

function angleTo(f, target) {
  const eye = eyeOf(f);
  const dx = target.body.x - eye.x;
  const dz = target.body.z - eye.z;
  const flat = Math.hypot(dx, dz);
  return { yaw: yawOf(dx, dz), pitch: -Math.atan2(target.body.y + 2 - eye.y, flat), gap: flat };
}

/** Closest target to the middle of the view. `side` of -1 or 1 only looks left or right of the current one. */
function pickLock(look, f, world, side = 0) {
  let best = null;
  let bestScore = Infinity;
  for (const t of world.targets) {
    if (t === f || t === f.contestantOwner || !t.canBeHit() || (side && t === look.lock)) continue;
    const to = angleTo(f, t);
    if (to.gap > INPUT.lockRange) continue;
    const off = wrapAngle(to.yaw - look.yaw);
    if (side && off * side > -0.02) continue;
    if (!side && Math.abs(off) > 1.2) continue;
    const score = Math.abs(off) * 22 + to.gap * 0.6;
    if (score < bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return best;
}

function followLock(look, input, f, world, dt) {
  const usable = look.lock && look.lock !== f.contestantOwner && look.lock.canBeHit()
    && angleTo(f, look.lock).gap < INPUT.lockRange;
  if (!usable) look.lock = pickLock(look, f, world);
  const push = input.look.x;
  if (Math.abs(push) > INPUT.lockFlick && !look.flicked) {
    look.flicked = true;
    look.lock = pickLock(look, f, world, Math.sign(push)) ?? look.lock;
  } else if (Math.abs(push) < 0.3) {
    look.flicked = false;
  }
  if (!look.lock) return false;
  const to = angleTo(f, look.lock);
  settle(look, to.yaw, clamp(to.pitch, -0.7, 0.6), INPUT.lockPull, dt);
  return true;
}

/** Slows the view slightly as it passes over a target. */
function assist(look, input, f, world) {
  if (!input.options.aimAssist || input.device !== 'pad') return 1;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const to = angleTo(f, t);
    if (to.gap < INPUT.lockRange && Math.abs(wrapAngle(to.yaw - look.yaw)) < INPUT.aimSlowAngle) {
      return 1 - (1 - INPUT.aimSlow) * (input.options.aimStrength ?? 1);
    }
  }
  return 1;
}

function onFoot(look, input, f, world, turn, dt) {
  const cmd = input.command;
  const aiming = isHeld(cmd, ACT.aim);
  look.aiming = aiming;
  if (!aiming || input.options.lockOn === false || !input.options.aimAssist) look.lock = null;
  if (aiming && input.options.aimAssist && input.options.lockOn !== false
      && followLock(look, input, f, world, dt)) return;
  const slow = aiming ? assist(look, input, f, world) * 0.75 : 1;
  look.yaw -= turn.x * slow;
  look.pitch -= turn.y * slow;
  if (look.leap > 0 && !look.stirred) {
    look.leap -= dt;
    const speed = Math.hypot(f.body.vx, f.body.vz);
    if (speed > 5) settle(look, yawOf(f.body.vx, f.body.vz), CAMERA.restPitch, 8, dt);
  } else if (input.options.cameraRecenter !== false && !look.stirred && !aiming && f.body.grounded) {
    // Strafing slowly brings the view round, so the right thumb is free for attacks.
    look.yaw -= cmd.moveX * 0.85 * dt;
    if (Math.hypot(cmd.moveX, cmd.moveY) > 0.3) look.pitch += (CAMERA.restPitch - look.pitch) * damp(1.2, dt);
  }
}

function onWall(look, f, turn, dt) {
  const c = f.climb;
  look.yaw -= turn.x;
  look.pitch -= turn.y;
  if (look.manual > 0) return;
  if (c.run > 0) {
    settle(look, f.yaw, 0.1, CAMERA.climbSwing, dt);
    return;
  }
  const pitch = c.up > 8 ? -0.16 : c.up < -8 ? 0.4 : 0.06;
  settle(look, yawOf(-c.nx, -c.nz), pitch, CAMERA.climbSwing, dt);
}

/** Runs once per drawn frame, then writes the aim into the player's command. */
export function updateLook(look, input, f, world, dt) {
  if (input.wheel?.open || input.quick?.open) {
    input.look.mouseX = input.look.mouseY = 0;
    return;
  }
  const turn = readTurn(look, input, f.form, dt);
  look.yaw += f.body.ride.turned - look.turned;
  look.turned = f.body.ride.turned;
  const cmd = input.command;
  look.manual = look.stirred ? CAMERA.carReturn : Math.max(0, look.manual - dt);
  if (look.climbed && !f.climb.active && !f.body.grounded && world.time - f.marks.jump < 0.1) look.leap = LEAP_SWING;
  look.climbed = f.climb.active;
  look.back = f.form === CAR && isHeld(cmd, ACT.lookBack);
  if (f.turn.time > 0 && look.turn === 0) look.turn = Math.PI;
  if (look.turn > 0) {
    const step = Math.min(look.turn, dt * 17);
    look.yaw += step;
    look.turn = look.turn - step < 1e-4 ? 0 : look.turn - step;
  }
  if (f.form === CAR) {
    look.lock = null;
    look.yaw -= turn.x;
    look.pitch -= turn.y;
    if (input.options.cameraRecenter !== false && look.manual <= 0) chase(look, f, dt);
  } else if (f.climb.active) {
    onWall(look, f, turn, dt);
  } else {
    onFoot(look, input, f, world, turn, dt);
  }
  look.yaw = wrapAngle(look.yaw);
  look.pitch = clamp(look.pitch, CAMERA.pitchMin, CAMERA.pitchMax);
  cmd.aimYaw = look.yaw;
  cmd.aimPitch = -look.pitch;
}
