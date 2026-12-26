// A gun that turns by itself. Which way it points is part of the fight: it takes time, and people can outrun it.
import { deliver } from '../combat/hits.js';
import { clamp, turnToward, wrapAngle, yawOf } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';
import { sendFlyer } from '../supers/flyers.js';
import { chestOf, clearShot } from './aim.js';
import { shootMines } from './field-mines.js';

const RING = 1.55; // metres from the road to the barrel
const from = { x: 0, y: 0, z: 0 };

/** Where shots leave a turret that looks along `f.turret`, `ahead` metres from its middle. */
export function turretMuzzle(f, ahead, out = from) {
  const yaw = f.turret ?? f.yaw;
  out.x = f.body.x + Math.sin(yaw) * ahead;
  out.y = f.body.y + RING;
  out.z = f.body.z + Math.cos(yaw) * ahead;
  return out;
}

/** The nearest there is within `cone` radians of a heading, whom the gun can see. */
export function spotTarget(world, f, yaw, range, cone) {
  let best = null;
  let least = Infinity;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
    const gap = Math.hypot(dx, dz);
    const off = Math.abs(wrapAngle(yawOf(dx || 0.01, dz) - yaw));
    if (gap > range || off > cone + 1.6 / Math.max(1, gap)) continue;
    const score = gap * 0.05 + off;
    if (score >= least) continue;
    if (!clearShot(world, f.body.x, f.body.y + RING, f.body.z, t.body.x, chestOf(t), t.body.z)) continue;
    [best, least] = [t, score];
  }
  return best;
}

/** Turns the gun toward somebody at `rate` radians a second, or back to the front. Returns how far off it still is. */
export function train(f, t, rate, dt, lead = 0) {
  f.turret ??= f.yaw;
  const goal = t?.canBeHit() ? yawOf(t.body.x + t.body.vx * lead - f.body.x || 0.01,
    t.body.z + t.body.vz * lead - f.body.z) : f.yaw;
  f.turret = turnToward(f.turret, goal, rate * dt);
  return Math.abs(wrapAngle(goal - f.turret));
}

/** One shell along the barrel. The gun sees to the height, and nothing else: it goes where it is pointing. */
export function fireShell(f, spec, look, t, world) {
  const at = { ...turretMuzzle(f, spec.muzzle) };
  const { x, z } = f.body;
  if (castSegment(world.colliders, x, at.y, z, at.x, at.y, at.z) < 1) Object.assign(at, { x, z });
  const [sin, cos] = [Math.sin(f.turret), Math.cos(f.turret)];
  let vy = spec.lift;
  if (t?.canBeHit()) {
    const time = Math.max(0.05, Math.hypot(t.body.x - at.x, t.body.z - at.z) / spec.speed);
    vy = clamp((chestOf(t) - at.y) / time + (spec.gravity * time) / 2, -spec.speed * 0.4, spec.speed * 0.4);
  }
  sendFlyer(world, f, 'siegeShell', { ...at, vx: sin * spec.speed, vy, vz: cos * spec.speed, yaw: f.turret,
    life: spec.life, look });
  f.marks.shell = world.time;
  f.body.vx -= sin * spec.kick;
  f.body.vz -= cos * spec.kick;
  world.events.emit('siegeFire', { by: f, ...at, yaw: f.turret, big: look === 0 });
}

const round = { damage: 0, knock: [0, 0], stop: 0, shot: true, light: true, kind: 'bullet' };

/** One round from the machine guns beside it, to whoever is in the lane. Returns whoever it met. */
export function fireRound(f, { range, spread, damage, knock = [0, 0], lane = 1.1 }, world) {
  const at = turretMuzzle(f, 1.3);
  const yaw = f.turret + world.rng.range(-spread, spread);
  const [dx, dz] = [Math.sin(yaw), Math.cos(yaw)];
  let hit = null;
  let reach = range;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const [x, z] = [t.body.x - at.x, t.body.z - at.z];
    const along = x * dx + z * dz;
    if (along < 0 || along > reach || Math.abs(x * dz - z * dx) > t.body.radius + lane * 0.5) continue;
    if (Math.abs(chestOf(t) - at.y) > 1.6 + along * 0.3) continue;
    [hit, reach] = [t, along];
  }
  const y = hit ? chestOf(hit) : at.y;
  const k = castSegment(world.colliders, at.x, at.y, at.z, at.x + dx * reach, y, at.z + dz * reach);
  if (k < 0.96) hit = null;
  const to = { x: at.x + dx * reach * k, y: at.y + (y - at.y) * k, z: at.z + dz * reach * k };
  if (hit) {
    // Heavy enough to push a man back a little; the others only sting.
    Object.assign(round, { damage, knock });
    if (['parried', 'blocked'].includes(deliver(world, f, hit, round, dx, dz))) hit = null;
  }
  shootMines(world, f, at, to);
  world.events.emit('bullet', { by: f, gun: 'twin', first: false, x0: at.x, y0: at.y, z0: at.z, ...to, wall: k < 1,
    target: hit });
  world.events.emit('coaxRound', { by: f, x: at.x, y: at.y, z: at.z, yaw });
  return hit;
}
