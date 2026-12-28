// Swinging round bars and from ropes. Hands catch hold by themselves; jump lets go and throws the body onward.
import { isHolding } from '../combat/grip.js';
import { SWING } from '../config/swing.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { clamp, turnToward, yawOf } from '../core/maths.js';
import { bottomAt } from '../physics/land.js';
import { resolveWalls } from '../physics/walls.js';
import { readWish } from '../robots/steering.js';
import { startTrick } from './tricks.js';

/** Pulls a hanging body back onto the circle its rope allows, by changing its velocity. */
export function holdToRope(b, ax, ay, az, hand, length, most, dt) {
  const nx = b.x + b.vx * dt - ax;
  const ny = b.y + hand + b.vy * dt - ay;
  const nz = b.z + b.vz * dt - az;
  const far = Math.hypot(nx, ny, nz);
  if (far <= length) return far;
  const k = Math.max(length / far, 1 - (most * dt) / far);
  b.vx = (nx * k + ax - b.x) / dt;
  b.vy = (ny * k + ay - hand - b.y) / dt;
  b.vz = (nz * k + az - b.z) / dt;
  return far;
}

function catchBar(f, bar, world) {
  const b = f.body;
  const dx = b.x - bar.x;
  const dz = b.z - bar.z;
  const along = dx * bar.dx + dz * bar.dz;
  if (Math.abs(along) > bar.half + 0.4) return false;
  const off = Math.hypot(dx - bar.dx * along, dz - bar.dz * along);
  const rise = b.y + SWING.hang - bar.y;
  if (off > SWING.reach || rise < -SWING.reach || rise > SWING.reach + Math.max(0, -b.vy) * 0.04) return false;
  const s = f.swing;
  // The way across the bar that matches how the body is moving, or facing when it falls straight.
  let px = bar.dz;
  let pz = -bar.dx;
  const speed = Math.hypot(b.vx, b.vz);
  const go = speed > 2 ? b.vx * px + b.vz * pz : Math.sin(f.yaw) * px + Math.cos(f.yaw) * pz;
  if (go < 0) {
    px = -px;
    pz = -pz;
  }
  s.kind = 'bar';
  s.x = bar.x;
  s.y = bar.y;
  s.z = bar.z;
  s.along = clamp(along, -bar.half + 0.5, bar.half - 0.5);
  s.bar = bar;
  s.px = px;
  s.pz = pz;
  s.angle = Math.atan2((dx - bar.dx * along) * px + (dz - bar.dz * along) * pz, SWING.hang);
  s.turn = clamp((Math.abs(go) + Math.max(0, -b.vy) * 0.35) / SWING.hang, SWING.least, SWING.most);
  f.yaw = yawOf(px, pz);
  world.events.emit('barSwing', f);
  return true;
}

function catchRope(f, rope, world) {
  const b = f.body;
  const hands = b.y + SWING.hang;
  if (hands > rope.y - 1.2 || hands < rope.y - rope.length) return false;
  if (Math.hypot(b.x - rope.x, b.z - rope.z) > SWING.ropeReach) return false;
  const s = f.swing;
  s.kind = 'rope';
  s.bar = rope;
  s.x = rope.x;
  s.y = rope.y;
  s.z = rope.z;
  s.length = Math.max(2, Math.hypot(b.x - rope.x, rope.y - hands, b.z - rope.z));
  world.events.emit('rope', f);
  return true;
}

/** Looks for something to hold. Robots only, in the air, with free hands. */
export function reachOut(f, world) {
  const { body: b, swing: s } = f;
  if (b.grounded || f.climb.active || f.gear.on || f.attack.move || world.time < s.free || b.vy > 26) return;
  if (isHolding(f)) return;
  for (const bar of world.perches.bars) {
    if (bar === s.bar && world.time < s.free + SWING.again) continue;
    if (catchBar(f, bar, world)) return begin(f, world);
  }
  for (const rope of world.perches.ropes) if (catchRope(f, rope, world)) return begin(f, world);
}

function begin(f, world) {
  f.air.flips = 0;
  f.air.held = -100;
  f.evade.spent = false;
  f.evade.time = 0;
  f.dash.time = 0;
  f.jump.charging = false;
  f.trick.name = '';
  f.swing.at = world.time;
}

export function letGo(f, world, jumped) {
  const { body: b, swing: s } = f;
  s.kind = '';
  s.free = world.time + SWING.freeTime;
  if (!jumped) return;
  b.vx *= SWING.fling;
  b.vz *= SWING.fling;
  b.vy = Math.max(b.vy, 0) * SWING.fling + SWING.pop;
  if (Math.hypot(b.vx, b.vz) > 3) f.yaw = yawOf(b.vx, b.vz);
  startTrick(f, 'frontflip', world, 0.55);
  world.events.emit('letGo', f);
}

function roundBar(f, cmd, dt, world) {
  const { body: b, swing: s } = f;
  const w = readWish(cmd);
  const push = w.size * (w.x * s.px + w.z * s.pz);
  s.turn += (push * SWING.pump - (SWING.gravity / SWING.hang) * Math.sin(s.angle)) * dt;
  s.turn = clamp(s.turn * (1 - 0.12 * dt), -SWING.most, SWING.most);
  s.angle += s.turn * dt;
  const slide = w.size * (w.x * s.bar.dx + w.z * s.bar.dz);
  s.along = clamp(s.along + slide * SWING.shimmy * dt, -s.bar.half + 0.5, s.bar.half - 0.5);
  const sin = Math.sin(s.angle);
  const cos = Math.cos(s.angle);
  const arm = SWING.hang - SWING.middle;
  b.x = s.x + s.bar.dx * s.along + s.px * sin * arm;
  b.z = s.z + s.bar.dz * s.along + s.pz * sin * arm;
  b.y = s.y - cos * arm - SWING.middle;
  const speed = s.turn * SWING.hang;
  b.vx = s.px * cos * speed;
  b.vz = s.pz * cos * speed;
  b.vy = sin * speed;
}

function onRope(f, cmd, dt) {
  const { body: b, swing: s } = f;
  const w = readWish(cmd);
  b.vy -= SWING.gravity * dt;
  b.vx += w.x * w.size * SWING.ropeSteer * dt;
  b.vz += w.z * w.size * SWING.ropeSteer * dt;
  holdToRope(b, s.x, s.y, s.z, SWING.hang, s.length, 40, dt);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.z += b.vz * dt;
  if (Math.hypot(b.vx, b.vz) > 6) f.yaw = turnToward(f.yaw, yawOf(b.vx, b.vz), 5 * dt);
}

/** Returns true while the hands are busy. */
export function tickSwing(f, cmd, dt, world) {
  const { body: b, swing: s } = f;
  if (!s.kind) return false;
  if (s.kind === 'bar') roundBar(f, cmd, dt, world);
  else onRope(f, cmd, dt);
  b.grounded = false;
  b.wall.hit = false;
  const { x, z } = b;
  resolveWalls(world.colliders, b);
  if (Math.hypot(b.x - x, b.z - z) > 0.05) s.turn *= -0.4;
  if (wasPressed(cmd, ACT.jump)) letGo(f, world, true);
  else if (wasPressed(cmd, ACT.dash) || b.y < bottomAt(world.colliders, b.x, b.z, b.y) + 0.1) letGo(f, world, false);
  return true;
}
