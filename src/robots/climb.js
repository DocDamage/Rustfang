// Sticking to walls and moving across them, around corners and over ledges.
import { isHolding } from '../combat/grip.js';
import { CLIMB } from '../config/climb.js';
import { ROBOT } from '../config/robot.js';
import { GEAR, PARKOUR, TRAVERSAL } from '../config/traversal.js';
import { TURBO } from '../config/turbo.js';
import { approach, clamp, turnToward, yawOf } from '../core/maths.js';
import { spendTurbo } from '../core/turbo.js';
import { gapToSide, pastEnds, surfaceY } from '../physics/colliders.js';
import { footingAt, wallBehind } from '../physics/queries.js';
import { hitCeiling, resolveWalls } from '../physics/walls.js';
import { startTrick } from '../traversal/tricks.js';
import { tearWall } from '../traversal/tear.js';
import { runOff, tickWallRun } from '../traversal/wall-run.js';
import { readWish } from './steering.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Height of a wall's upper edge beside the robot; ramps have sloping edges. */
const topAt = (shape, b) => surfaceY(shape, b.x, b.z);

function placeOnFace(f, shape, nx, nz) {
  const b = f.body;
  const off = b.radius - gapToSide(shape, nx, nz, b.x, b.z);
  b.x += nx * off;
  b.z += nz * off;
}

/** True when there is a tall enough flat wall right here to hold on to. */
export function canGrip(f, wall, world) {
  const { shape, nx, nz } = wall;
  const b = f.body;
  if (!shape || isHolding(f) || topAt(shape, b) < b.y + ROBOT.vaultHeight) return false;
  if (world.ruin?.hulls.roomAt(b.x, b.y, b.z)) return false; // indoors, walls are for going through
  if (pastEnds(shape, nx, nz, b.x, b.z) > 0.4) return false;
  const gap = gapToSide(shape, nx, nz, b.x, b.z);
  return gap > -0.2 && gap < 4.2 && b.y + 1.2 > shape.minY;
}

/** True when the robot is running or flying into a wall it can hold. */
export function canStick(f, cmd, wall, world) {
  const { nx, nz } = wall;
  const c = f.climb;
  if (world.time < c.blockUntil && nx === c.blockX && nz === c.blockZ) return false;
  if (!canGrip(f, wall, world)) return false;
  const w = readWish(cmd);
  const toward = -(w.x * nx + w.z * nz) * w.size;
  if (f.body.grounded) return toward > CLIMB.runDot || wall.speed > CLIMB.autoStick;
  return wall.speed > 3 || toward > CLIMB.airDot;
}

/** Faster hits send the robot higher; falling hits slide down before digging in. */
export function startClimb(f, wall, speed, world) {
  const b = f.body;
  const c = f.climb;
  const { nx, nz, shape } = wall;
  c.active = true;
  c.nx = nx;
  c.nz = nz;
  c.dash = 0;
  c.run = 0;
  const lift = clamp(speed * CLIMB.impactLift, CLIMB.minLift, CLIMB.maxLift);
  c.up = b.vy < -9 ? b.vy * 0.62 : Math.max(b.vy * 0.9, lift);
  c.side = (b.vx * nz - b.vz * nx) * 0.8;
  c.stickSpeed = speed;
  placeOnFace(f, shape, nx, nz);
  b.vx = 0;
  b.vz = 0;
  b.vy = 0;
  b.grounded = false;
  f.dash.time = 0;
  f.marks.stick = world.time;
  world.events.emit('stick', f);
}

/** Lets go and briefly refuses the same wall, so leaps are never swallowed. */
export function leaveWall(f, now) {
  const c = f.climb;
  c.active = false;
  c.blockUntil = now + CLIMB.relatchTime;
  c.blockX = c.nx;
  c.blockZ = c.nz;
}

function vaultOver(f, top, world) {
  const b = f.body;
  const c = f.climb;
  const rise = Math.max(0.3, top - b.y + 0.35);
  const needed = Math.sqrt(2 * ROBOT.gravity * rise);
  b.vy = Math.max(needed, Math.min(c.up * CLIMB.vaultKeep, CLIMB.vaultMaxUp));
  b.vx = -c.nx * CLIMB.vaultForward + c.nz * c.side * 0.6;
  b.vz = -c.nz * CLIMB.vaultForward - c.nx * c.side * 0.6;
  c.active = false;
  if (c.up > PARKOUR.ledgeFlip) startTrick(f, 'frontflip', world);
  f.jump.leftGround = world.time;
  f.marks.vault = world.time;
  world.events.emit('vault', f);
}

/** Moves onto the next face of the same building. */
function wrapCorner(f, shape) {
  const c = f.climb;
  const dir = Math.sign(c.side) || 1;
  const nx = c.nz * dir;
  const nz = -c.nx * dir;
  const back = gapToSide(shape, c.nx, c.nz, f.body.x, f.body.z) + 0.45;
  f.body.x -= c.nx * back;
  f.body.z -= c.nz * back;
  c.nx = nx;
  c.nz = nz;
  placeOnFace(f, shape, nx, nz);
}

const pastSide = (f, shape) => pastEnds(shape, f.climb.nx, f.climb.nz, f.body.x, f.body.z) > 0;

function updateSpeeds(f, cmd, dt) {
  const c = f.climb;
  if (c.dash > 0) {
    c.dash -= dt;
    return;
  }
  if (tickWallRun(f, cmd, dt)) return;
  if (f.gear.on) {
    const { wall, wallAccel } = GEAR.skates;
    c.up = approach(c.up, cmd.moveY * wall, wallAccel * dt);
    c.side = approach(c.side, cmd.moveX * wall, wallAccel * dt);
    return;
  }
  const pace = TRAVERSAL[f.def.id].climb * f.tune.climb;
  const slow = (f.attack.move || f.jump.charging ? 0.35 : 1) * pace;
  const goalUp = cmd.moveY * (cmd.moveY > 0 ? CLIMB.speedUp : CLIMB.speedDown) * slow;
  const goalSide = cmd.moveX * CLIMB.speedSide * slow;
  let rate = CLIMB.accel;
  if (c.up > CLIMB.speedUp * pace) rate = cmd.moveY < -0.3 ? CLIMB.momentumDecel * 4 : CLIMB.momentumDecel;
  else if (c.up < -CLIMB.speedDown) rate = CLIMB.slideDecel;
  c.up = approach(c.up, goalUp, rate * dt);
  c.side = approach(c.side, goalSide, CLIMB.accel * 0.7 * dt);
}

export function dashOnWall(f, cmd, world) {
  if (!spendTurbo(f, TURBO.dash)) return false;
  const c = f.climb;
  const size = Math.hypot(cmd.moveX, cmd.moveY);
  c.side = size > 0.25 ? (cmd.moveX / size) * CLIMB.dash : 0;
  c.up = size > 0.25 ? (cmd.moveY / size) * CLIMB.dash : CLIMB.dash;
  c.dash = CLIMB.dashTime;
  f.marks.dash = world.time;
  world.events.emit('dash', f);
  return true;
}

function takeInnerCorner(f, dt) {
  const b = f.body;
  const c = f.climb;
  const w = b.wall;
  if (!w.hit || !w.shape || (w.nx === c.nx && w.nz === c.nz)) return;
  const sideX = c.nz * c.side;
  const sideZ = -c.nx * c.side;
  const into = -(sideX * w.nx + sideZ * w.nz);
  if (into < 1 || topAt(w.shape, b) < b.y + ROBOT.vaultHeight) {
    c.side = approach(c.side, 0, CLIMB.accel * dt);
    return;
  }
  c.nx = w.nx;
  c.nz = w.nz;
  placeOnFace(f, w.shape, w.nx, w.nz);
}

export function tickClimb(f, cmd, dt, world) {
  const b = f.body;
  const c = f.climb;
  const set = world.colliders;
  if (world.ruin?.hulls.roomAt(b.x, b.y, b.z)) {
    leaveWall(f, world.time); // round the edge of a hole and into the building
    return;
  }
  updateSpeeds(f, cmd, dt);
  tearWall(f, dt, world);
  const along = c.run > 0 || (f.gear.on && Math.abs(c.side) > Math.abs(c.up) + 1);
  const facing = along ? yawOf(c.nz * c.side, -c.nx * c.side) : yawOf(-c.nx, -c.nz);
  f.yaw = turnToward(f.yaw, facing, ROBOT.turnRate * dt);

  const reach = b.radius + 0.3;
  const before = wallBehind(set, b.x, b.y + CLIMB.probeFeet, b.z, c.nx, c.nz, reach)
    ?? wallBehind(set, b.x, b.y + CLIMB.probeChest, b.z, c.nx, c.nz, reach);
  b.x += c.nz * c.side * dt;
  b.z -= c.nx * c.side * dt;
  b.y += c.up * dt;
  b.vx = 0;
  b.vz = 0;
  b.wall.hit = false;
  b.wall.speed = 0;
  if (c.up > 0 && hitCeiling(set, b)) c.up = 0;
  resolveWalls(set, b);
  takeInnerCorner(f, dt);

  footingAt(set, b.x, b.z, b.y, b.step, b.radius * 0.45, b.draft, ground);
  if (b.y <= ground.y + 0.02 && c.up <= 0) {
    c.active = false;
    b.y = ground.y;
    b.grounded = true;
    return;
  }
  const chest = wallBehind(set, b.x, b.y + CLIMB.probeChest, b.z, c.nx, c.nz, reach);
  if (chest) return;
  const feet = wallBehind(set, b.x, b.y + CLIMB.probeFeet, b.z, c.nx, c.nz, reach);
  if (feet) {
    const top = topAt(feet, b);
    if (c.up > 0.5 && b.y + b.step >= top) vaultOver(f, top, world);
    return;
  }
  if (before && c.run > 0 && pastSide(f, before)) {
    // Running off the end of a wall keeps every bit of speed.
    runOff(f, 2, 9);
    leaveWall(f, world.time);
  } else if (before && pastSide(f, before)) wrapCorner(f, before);
  else if (before && b.y + 1 >= topAt(before, b)) vaultOver(f, topAt(before, b), world);
  else leaveWall(f, world.time);
}
