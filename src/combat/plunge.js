import {scriptedContact} from './armor-contact.js';
// A fight that comes off the wall: both fighters fall together and trade blows on the way down. Whoever lands a punch
// ends up on top, and whoever is underneath takes the street.
import { PLUNGE, TRAVEL } from '../config/travel.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { BOT } from '../core/fighter.js';
import { yawOf } from '../core/maths.js';
import { moveBody } from '../physics/body.js';
import { footingAt } from '../physics/queries.js';
import { leaveWall } from '../robots/climb.js';
import { startTrick } from '../traversal/tricks.js';
import { scoreHit } from './damage.js';
import { tieUp, untie } from './tie.js';
import { sceneryDamage } from './travel.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** `f` has just been hit off a wall by `by`. Returns true when both go down together. */
export function startPlunge(by, f, world) {
  if (!f.alive || !by.alive || by.tie?.kind !== '' || f.tie.kind || by.form !== BOT || f.form !== BOT) return false;
  const b = f.body;
  if (b.y - footingAt(world.colliders, b.x, b.z, b.y, 0, 0.4, b.draft, ground).y < PLUNGE.least) return false;
  if (by.climb.active) leaveWall(by, world.time);
  const { nx, nz } = f.climb;
  f.state = 'ok';
  Object.assign(f.hurt, { time: 0 });
  tieUp(by, f, 'plunge', PLUNGE.time, { nextBlow: world.time + PLUNGE.rest, floors: 1, tick: 0 }, world);
  by.tie.over = true;
  f.tie.over = false;
  for (const one of [by, f]) {
    Object.assign(one.body, { vx: nx * PLUNGE.push, vz: nz * PLUNGE.push, vy: 3, grounded: false });
    one.attack.move = null;
    one.attack.phase = 'none';
    one.attack.queue.length = 0;
  }
  world.events.emit('plunge', { by, target: f });
  return true;
}

/** The two come apart in the air. `by` is whoever kicked off, if anyone. */
export function partPlunge(f, world) {
  if (f.tie.kind !== 'plunge') return;
  const other = untie(f);
  const [a, b] = [f.body, other.body];
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  const gap = Math.hypot(dx, dz);
  const [x, z] = gap > 0.2 ? [dx / gap, dz / gap] : [Math.sin(f.yaw), Math.cos(f.yaw)];
  a.vx = x * PLUNGE.kick;
  a.vz = z * PLUNGE.kick;
  a.vy = 9;
  b.vx = -x * PLUNGE.kick * 0.6;
  b.vz = -z * PLUNGE.kick * 0.6;
  world.events.emit('plungeEnd', { by: f, target: other });
}

function strike(f, other, world) {
  if(scriptedContact(world,f,other,{volume:'plunge'})===null)return;
  const { dealt } = scoreHit(f, PLUNGE.blow, world.time);
  if (!f.tie.over) {
    const { vx, vy, vz } = f.body; // rolling over does not change where the two are falling
    Object.assign(other.body, { vx, vy, vz });
  }
  f.tie.over = true;
  other.tie.over = false;
  f.tie.nextBlow = world.time + PLUNGE.rest;
  f.tie.struckAt = world.time;
  f.combo.name = 'Falling Fight';
  const { x, y, z } = other.body;
  other.suffer(dealt, f);
  world.events.emit('hit', { attacker: f, target: other, damage: dealt, heavy: false, perfect: false, open: false,
    stop: 0, shot: false, x, y: y + 2.3, z, dirX: Math.sin(f.yaw), dirZ: Math.cos(f.yaw), up: 0 });
}

/** Whoever is underneath hits the ground, or goes through the roof first. */
function land(low, high, world) {
  const b = low.body;
  const speed = b.landSpeed;
  if (low.tie.floors > 0 && speed > TRAVEL.floorSpeed && world.ruin?.punch(b, high)) {
    low.tie.floors -= 1;
    b.vy = -speed * TRAVEL.floorKeep;
    b.grounded = false;
    world.events.emit('floorBreak', { target: low, by: high, damage: 0, x: b.x, y: b.y, z: b.z, speed });
    return;
  }
  untie(low);
  Object.assign(high.body, { vy: 13, grounded: false, vx: Math.sin(high.yaw) * -9, vz: Math.cos(high.yaw) * -9 });
  startTrick(high, 'backflip', world, 0.6);
  world.events.emit('slam', { x: b.x, y: b.y, z: b.z, power: 1, by: high });
  low.takeHit({ from: high, damage: sceneryDamage(high, PLUNGE.landing), vx: 0, vy: 6, vz: 0, heavy: true, stop: 0.14,
    time: world.time });
}

/** Runs one side of the fall. The one underneath falls; the other rides on top. */
export function runPlunge(f, cmd, dt, world) {
  const other = f.tie.with;
  const b = f.body;
  if (world.time > f.tie.until || !other.alive) {
    partPlunge(f, world);
    return;
  }
  const asks = wasPressed(cmd, ACT.light) || wasPressed(cmd, ACT.heavy);
  if (asks && world.time >= f.tie.nextBlow) {
    strike(f, other, world);
    if (f.tie.kind !== 'plunge') return;
  }
  f.yaw = yawOf(other.body.x - b.x || 0.01, other.body.z - b.z);
  if (f.tie.over) {
    const o = other.body;
    const late = other.tie.tick === world.tick ? 0 : dt; // the other side has yet to move this tick
    b.vx = (o.x + o.vx * late - Math.sin(f.yaw) * 0.6 - b.x) / dt;
    b.vz = (o.z + o.vz * late - Math.cos(f.yaw) * 0.6 - b.z) / dt;
    b.vy = (o.y + o.vy * late + PLUNGE.apart - b.y) / dt;
    b.vx = Math.max(-40, Math.min(40, b.vx));
    b.vz = Math.max(-40, Math.min(40, b.vz));
    b.vy = Math.max(-60, Math.min(20, b.vy));
    b.grounded = false;
    moveBody(world.colliders, b, dt);
    b.grounded = false;
    return;
  }
  f.tie.tick = world.tick;
  b.vx *= 1 - dt;
  b.vz *= 1 - dt;
  b.vy = Math.max(-PLUNGE.fallMax, b.vy - PLUNGE.gravity * dt);
  b.grounded = false;
  moveBody(world.colliders, b, dt);
  if (b.grounded) land(f, other, world);
}
