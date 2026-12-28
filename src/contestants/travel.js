// Human-scale traversal over the same collision and perch data used by the machines.
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { approach, clamp, lerp, smooth, turnToward } from '../core/maths.js';
import { moveBody } from '../physics/body.js';
import { castSegment, coveredBetween, wallBehind } from '../physics/queries.js';
import { holdToRope } from '../traversal/swing.js';

const GRAVITY = 27;
export const length = (b) => Math.hypot(b.vx, b.vz);

export function carry(h, world, contact) {
  if (h.spec.id !== 'luz' || h.lastContact === contact) return;
  h.lastContact = contact;
  h.carryUntil = world.time + 1.5;
}

export function wish(cmd) {
  return {
    x: Math.cos(cmd.aimYaw) * cmd.moveX + Math.sin(cmd.aimYaw) * cmd.moveY,
    z: -Math.sin(cmd.aimYaw) * cmd.moveX + Math.cos(cmd.aimYaw) * cmd.moveY,
    size: Math.min(1, Math.hypot(cmd.moveX, cmd.moveY)),
  };
}

function beginVault(h, wall, world) {
  const b = h.body;
  const x = b.x - wall.nx * 1.05, z = b.z - wall.nz * 1.05;
  const y = wall.shape.maxY;
  const rise = y - b.y;
  if (rise < -0.1 || rise > 1.8 || coveredBetween(world.colliders, x, z, b.radius, y + 0.01, y + b.height)) {
    return false;
  }
  if (castSegment(world.colliders, b.x, y + 0.14, b.z, x, y + 0.14, z) < 1) return false;
  h.vault = { x, y, z, sx: b.x, sy: b.y, sz: b.z, age: 0, time: rise > 0.95 ? 0.35 : 0.23, shape: wall.shape };
  h.mode = rise > 0.95 ? 'mantle' : 'vault';
  return true;
}

function vaultTick(h, world, dt) {
  const v = h.vault, b = h.body;
  const t = clamp((v.age += dt) / v.time, 0, 1);
  const cross = smooth(clamp((t - 0.37) / 0.63, 0, 1));
  b.x = lerp(v.sx, v.x, cross);
  b.z = lerp(v.sz, v.z, cross);
  b.y = lerp(v.sy, v.y + 0.12, smooth(Math.min(1, t * 2.8))) - 0.12 * cross;
  if (t < 1) return;
  b.grounded = true;
  b.vy = 0;
  h.vault = null;
  carry(h, world, v.shape);
}

function nearRail(b, bar, height, reach) {
  const dx = b.x - bar.x, dz = b.z - bar.z;
  const along = dx * bar.dx + dz * bar.dz;
  return Math.abs(along) < bar.half && Math.abs(height - bar.y) < reach
    && Math.hypot(dx - along * bar.dx, dz - along * bar.dz) < 0.62;
}

function grabPerch(h, world, direction) {
  const b = h.body;
  const { bars, ropes, lines = [] } = world.perches;
  for (const bar of bars) {
    if (h.lastContact === bar && world.time < h.perchUntil) continue;
    if (nearRail(b, bar, b.y, 0.4)) {
      const dot = direction.x * bar.dx + direction.z * bar.dz;
      h.perch = { kind: 'rail', item: bar, speed: (dot < 0 ? -1 : 1) * (h.spec.id === 'luz' ? 12 : 6),
        along: (b.x - bar.x) * bar.dx + (b.z - bar.z) * bar.dz };
      return;
    }
    if (nearRail(b, bar, b.y + 1.86, 0.64)) {
      h.perch = { kind: 'swing', item: bar, length: 1.38,
        x: b.x, y: bar.y, z: b.z };
      b.y = Math.min(b.y, bar.y - 1.45);
      return;
    }
  }
  for (const rope of ropes) {
    if (h.lastContact === rope && world.time < h.perchUntil) continue;
    if (Math.hypot(b.x - rope.x, b.z - rope.z) > 0.63 || b.y + 1.64 > rope.y
      || b.y + 1.64 < rope.y - rope.length) continue;
    h.perch = { kind: 'swing', item: rope, x: rope.x, y: rope.y, z: rope.z, length: rope.y - b.y - 1.64 };
    return;
  }
  const line = lines.find((item) => Math.hypot(b.x - item.from.x, b.y + 1.64 - item.from.y, b.z - item.from.z) < 1
    && (h.lastContact !== item || world.time >= h.perchUntil));
  if (line) h.perch = { kind: 'zipline', item: line, progress: 0 };
}

function release(h, world, jump) {
  const item = h.perch.item;
  h.perch = null;
  h.perchUntil = world.time + 0.34;
  h.body.grounded = false;
  h.body.vy = jump ? Math.max(h.body.vy, h.spec.jump * 0.85) : -1;
  carry(h, world, item);
  h.lastContact = item;
  h.mode = 'jump';
}

function perchTick(h, cmd, world, direction, dt) {
  const p = h.perch, b = h.body;
  h.mode = p.kind;
  if (wasPressed(cmd, ACT.jump) || wasPressed(cmd, ACT.dash)) {
    release(h, world, wasPressed(cmd, ACT.jump));
    return;
  }
  if (p.kind === 'swing') {
    b.vx += direction.x * 14 * dt;
    b.vz += direction.z * 14 * dt;
    b.vy -= GRAVITY * dt;
    holdToRope(b, p.x, p.y, p.z, 1.64, p.length, 35, dt);
    moveBody(world.colliders, b, dt);
  } else if (p.kind === 'rail') {
    const bar = p.item;
    p.along += p.speed * dt;
    Object.assign(b, { x: bar.x + clamp(p.along, -bar.half, bar.half) * bar.dx, y: bar.y,
      z: bar.z + clamp(p.along, -bar.half, bar.half) * bar.dz, vx: p.speed * bar.dx, vy: 0, vz: p.speed * bar.dz });
    h.yaw = Math.atan2(b.vx, b.vz);
    if (Math.abs(p.along) >= bar.half) release(h, world, false);
  } else {
    const { from, to } = p.item;
    const gap = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
    p.progress = Math.min(1, p.progress + 12 * dt / Math.max(1, gap));
    Object.assign(b, { x: lerp(from.x, to.x, p.progress), y: lerp(from.y, to.y, p.progress) - 1.64,
      z: lerp(from.z, to.z, p.progress), vx: (to.x - from.x) * 12 / gap, vz: (to.z - from.z) * 12 / gap });
    if (p.progress >= 1) release(h, world, false);
  }
}

function wallTick(h, cmd, world, direction, dt) {
  const b = h.body, wall = h.wall;
  const rush = h.spec.id === 'luz' && world.time < wall.since + 0.45;
  if (wasPressed(cmd, ACT.jump)) {
    Object.assign(b, { vx: wall.nx * 8 + direction.x * 4, vz: wall.nz * 8 + direction.z * 4, vy: h.spec.jump });
    b.grounded = false;
    h.wall = null;
    h.wallUntil = world.time + 0.32;
    carry(h, world, wall.shape);
    world.events.emit('contestantTraversal', { human: h, kind: 'wallKick' });
    return;
  }
  if (!isHeld(cmd, ACT.jump) && !rush) {
    h.wall = null;
    return;
  }
  const side = direction.x * -wall.nz + direction.z * wall.nx;
  const nx = -wall.nz * side, nz = wall.nx * side;
  const rise = h.spec.id === 'luz' && rush ? 3.1 : 4.2 * cmd.moveY;
  if (rise > 0 && wall.shape.maxY - b.y < 1.62 && beginVault(h, wall, world)) {
    h.wall = null;
    return;
  }
  if (!wallBehind(world.colliders, b.x, b.y + 0.6, b.z, wall.nx, wall.nz, 0.72)) {
    h.wall = null;
    return;
  }
  h.mode = rush ? 'wallRun' : 'climb';
  Object.assign(b, { vx: nx * (rush ? 9 : 3), vz: nz * (rush ? 9 : 3), vy: rise });
  moveBody(world.colliders, b, dt);
}

export function tickTravel(h, cmd, world, dt) {
  const b = h.body, direction = wish(cmd), { spec } = h;
  if (h.vault) return vaultTick(h, world, dt);
  if (h.perch) return perchTick(h, cmd, world, direction, dt);
  if (h.wall) return wallTick(h, cmd, world, direction, dt);
  const speed = length(b);
  const moved = direction.size > 0.06;
  if (moved && !h.move) h.yaw = turnToward(h.yaw, Math.atan2(direction.x, direction.z), 15 * dt);
  const onGround = b.grounded;
  const afloat = b.afloat;
  if (wasPressed(cmd, ACT.jump) && (onGround || world.time < (h.coyote ?? 0))) {
    b.vy = afloat ? 6.1 : spec.jump;
    b.grounded = false;
    h.coyote = 0;
  }
  if (wasPressed(cmd, ACT.dash) && !h.move) {
    h.dashUntil = world.time + (spec.id === 'luz' ? 0.22 : 0.16);
    if (onGround && speed > 7.2) h.slideUntil = world.time + (spec.id === 'luz' ? 0.55 : 0.36);
    else {
      b.vx = (moved ? direction.x : Math.sin(h.yaw)) * spec.sprint * 1.15;
      b.vz = (moved ? direction.z : Math.cos(h.yaw)) * spec.sprint * 1.15;
    }
  }
  const slide = world.time < h.slideUntil && onGround && !afloat;
  const sprint = isHeld(cmd, ACT.dash) && !slide;
  const cap = afloat ? 3.4 : sprint ? spec.sprint : spec.speed;
  const steering = slide ? spec.id === 'luz' ? 13 : 6 : b.grounded ? 75 : 17;
  if (!h.move && (world.time >= h.dashUntil || slide)) {
    b.vx = approach(b.vx, direction.x * (slide ? Math.max(speed - 0.25, 4.2) : cap), steering * dt);
    b.vz = approach(b.vz, direction.z * (slide ? Math.max(speed - 0.25, 4.2) : cap), steering * dt);
  }
  if (h.wasSliding && !slide) carry(h, world, 'slide');
  if (h.lastContact === 'slide' && !slide && speed < 2) h.lastContact = null;
  h.wasSliding = slide;
  if (onGround && b.grounded) h.coyote = world.time + 0.11;
  b.vy -= GRAVITY * dt;
  if (afloat && isHeld(cmd, ACT.shield)) b.vy = -2;
  b.draft = afloat && isHeld(cmd, ACT.shield) ? 1.32 : 0.65;
  moveBody(world.colliders, b, dt);

  if (b.wall.hit && b.wall.shape && world.time >= (h.wallUntil ?? 0) && !h.move) {
    if (onGround && (sprint || isHeld(cmd, ACT.jump)) && beginVault(h, b.wall, world)) return;
    if (!b.grounded && (isHeld(cmd, ACT.jump) || spec.id === 'luz' && speed > 7.5)) {
      h.wall = { nx: b.wall.nx, nz: b.wall.nz, shape: b.wall.shape, since: world.time };
      h.mode = 'climb';
      return;
    }
  }
  if (!b.grounded && !h.move && isHeld(cmd, ACT.grab) && world.perches) grabPerch(h, world, direction);
  if (b.landSpeed > 8.5 && !h.move) h.landUntil = world.time + (b.landSpeed > 13 ? 0.25 : 0.15);
  const activeSpeed = length(b);
  h.stride += dt * activeSpeed * (spec.id === 'luz' ? 1.15 : 1.8);
  if (b.afloat) h.mode = b.draft > 1 ? 'dive' : 'swim';
  else if (!b.grounded) h.mode = 'jump';
  else if (world.time < (h.landUntil ?? 0)) h.mode = 'land';
  else if (slide) h.mode = 'slide';
  else if (world.time < h.dashUntil) h.mode = 'dash';
  else if (activeSpeed > 0.7) h.mode = sprint ? 'sprint' : 'run';
  else h.mode = h.guardHeld ? 'guard' : 'idle';
}
