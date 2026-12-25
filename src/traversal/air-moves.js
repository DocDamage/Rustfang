// Pressing jump again in the air: a flip at once, and the signature gear for as long as the button stays down.
import { isHolding } from '../combat/grip.js';
import { PARKOUR, TRAVERSAL } from '../config/traversal.js';
import { ROBOT } from '../config/robot.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { yawOf } from '../core/maths.js';
import { footingAt } from '../physics/queries.js';
import { readWish } from '../robots/steering.js';
import { startGear, stopGear } from './gear.js';
import { flipToward } from './tricks.js';

const NEVER = -100;
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

function airFlip(f, cmd, world) {
  const b = f.body;
  const w = readWish(cmd);
  f.air.flips += 1;
  b.vy = Math.max(b.vy, PARKOUR.flipUp);
  flipToward(f, cmd, world);
  if (w.size > 0.25) {
    const go = Math.max(Math.hypot(b.vx, b.vz), PARKOUR.flipSpeed);
    b.vx = w.x * go;
    b.vz = w.z * go;
    // Back and side flips keep facing the way they were.
    if (f.trick.name === 'frontflip') f.yaw = yawOf(w.x, w.z);
  }
  world.events.emit('airFlip', f);
}

function aboutToLand(f, world) {
  const b = f.body;
  if (b.vy > 0) return false;
  footingAt(world.colliders, b.x, b.z, b.y, b.step, 0.3, b.draft, ground);
  return b.y - ground.y < PARKOUR.floorGuard;
}

/** Runs every tick of robot form, before the body moves. */
export function tickAirMoves(f, cmd, dt, world) {
  const { air, gear, body: b } = f;
  if (b.grounded || f.climb.active) air.flips = 0;
  const held = isHeld(cmd, ACT.jump);
  const falling = !b.grounded && !f.climb.active && world.time - f.jump.leftGround >= ROBOT.coyote;
  if (falling && wasPressed(cmd, ACT.jump) && !gear.on && !aboutToLand(f, world)) {
    f.jump.buffer = NEVER;
    air.held = 0;
    if (air.flips < TRAVERSAL[f.def.id].flips) airFlip(f, cmd, world);
  }
  if (air.held >= 0) {
    air.held = held ? air.held + dt : NEVER;
    if (air.held > PARKOUR.holdForGear && !gear.on && falling && !f.attack.move && !isHolding(f)) {
      if (!startGear(f, cmd, world)) air.held = NEVER;
    }
  }
  if (gear.on && (!held || f.attack.move)) stopGear(f, cmd, world);
}
