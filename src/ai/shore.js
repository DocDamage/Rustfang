// Living next to black water: getting off a block before it goes, staying out of the hole it leaves, climbing back out,
// and seeing to it that somebody else ends up in there.
import { inertia } from '../combat/weight.js';
import { SHORE } from '../config/bots.js';
import { nextTo } from '../city/grid.js';
import { CITY } from '../config/city.js';
import { CAR } from '../core/fighter.js';
import { yawOf } from '../core/maths.js';
import { ACT } from '../core/input/actions.js';
import { push, tap } from './hands.js';
import { leaveRoom } from './indoors.js';
import { walkTo } from './legs.js';
import { follow } from './route.js';
import { driveTo } from './wheel.js';

const HALF = CITY.cell / 2;
const LEAVING = -Infinity;
const edge = { nx: 0, nz: 0, gap: 0 };

/** The nearest water within reach of a point, as { nx, nz, gap } with the normal pointing at it, or null. */
export function waterNear(world, x, z, reach) {
  const { sinking } = world;
  const block = sinking?.lost ? sinking.at(x, z) : null;
  if (!block) return null;
  edge.gap = reach;
  let found = false;
  for (const { to, dx, dz } of nextTo(block.i)) {
    const next = sinking.blocks[to];
    if (next.state === 'up' || next.state === 'warned') continue;
    const gap = HALF - (x - block.x) * dx - (z - block.z) * dz;
    if (gap >= edge.gap) continue;
    Object.assign(edge, { nx: dx, nz: dz, gap });
    found = true;
  }
  return found ? edge : null;
}

/** Ground to keep off: gone, or about to be. */
function closed(world, from, x, z) {
  const block = world.sinking.at(x, z);
  if (!block || block.state === 'up') return false;
  if (block.state !== 'warned') return true;
  return block !== from && block.at - world.sinking.clock < SHORE.late + 2;
}

/** Too near a block that goes any second: one blow or one skid away from being back on it. */
function brink(world, block, x, z) {
  for (const { to, dx, dz } of nextTo(block.i)) {
    const next = world.sinking.blocks[to];
    if (next.state !== 'warned' || next.at - world.sinking.clock > SHORE.late) continue;
    if (HALF - (x - block.x) * dx - (z - block.z) * dz < SHORE.clear) return { dx, dz };
  }
  return null;
}

function change(brain, world) {
  if ((world.bout?.rule && world.bout.rule !== 'hybrid') || world.time < brain.flipAfter) return;
  tap(brain.hands, 'transform');
  brain.flipAfter = world.time + 0.8;
}

/** Worth getting wet for: somebody in the water close by, as long as this one is in good shape itself. */
function wantsSwim(brain, reach) {
  const { f, target: t } = brain;
  return Boolean(t?.alive && t.swims && f.armor > f.def.armor * SHORE.brave
    && Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z) < reach);
}

/** Already falling, or in the water: back toward the street, and up its side. */
function scramble(brain, world) {
  const { f, hands, way } = brain;
  const { cmd } = hands;
  if (f.climb.active) {
    cmd.aimYaw = yawOf(-f.climb.nx, -f.climb.nz);
    cmd.moveY = 1;
    return true;
  }
  if (world.sinking.wayOut(f.body.x, f.body.z, way) === Infinity) return false;
  if (f.form === CAR) {
    change(brain, world);
    return true;
  }
  cmd.aimYaw = yawOf(way.x - f.body.x, way.z - f.body.z);
  cmd.aimPitch = 0;
  push(cmd, cmd.aimYaw, 1);
  if (world.time > brain.hopAfter) {
    tap(hands, f.swims || brain.side < 0 ? 'dash' : 'jump');
    brain.side = -brain.side;
    brain.hopAfter = world.time + (f.swims ? 1.4 : 0.3);
  }
  return true;
}

/** Leaves a block that is going under while there is still time. Returns true while it is on its way. */
export function evacuate(brain, world) {
  const { f, way } = brain;
  const { sinking } = world;
  if (!sinking || f.state !== 'ok') return false;
  const { x, z } = f.body;
  const block = sinking.at(x, z);
  if (!block || block.state === 'up') {
    brain.goAt = Infinity;
    const near = block && f.body.grounded && !f.climb.active && brink(world, block, x, z);
    if (!near) return false;
    // Off it, but not away from it yet.
    Object.assign(way, { x: x - near.dx * SHORE.clear, y: f.body.y, z: z - near.dz * SHORE.clear });
    if (f.form === CAR) driveTo(brain, world, way.x, way.z);
    else walkTo(brain, world, way);
    return true;
  }
  if (block.state !== 'warned') {
    if (f.swims && wantsSwim(brain, SHORE.duel)) return false;
    return scramble(brain, world);
  }
  if (brain.goAt === Infinity) brain.goAt = world.time + brain.level.react * world.rng.range(1, 3);
  const gap = sinking.wayOut(x, z, way);
  const left = block.at - sinking.clock;
  const car = f.form === CAR;
  // A bot knocked back onto the block late in the warning has already heard the siren.
  if (left > SHORE.late * inertia(f) && world.time < brain.goAt) return false;
  // Once on the way, stay on course even if transforming or closing the gap makes the trip look shorter.
  // Damaged or heavier frames need longer to turn and accelerate clear of the edge.
  const travel = (SHORE.spare + 1.5 * Math.max(f.body.roadWet || 0, f.body.mud ||
    0) + gap * (car ? SHORE.drive : SHORE.run)) * inertia(f);
  if (brain.goAt !== LEAVING && left > travel) return false;
  brain.goAt = LEAVING;
  brain.string = '';
  way.y = 0;
  if (leaveRoom(brain, world, way)) return true;
  if (!car) {
    walkTo(brain, world, way);
    if (gap > SHORE.far && f.body.grounded && !f.climb.active) change(brain, world);
    return true;
  }
  driveTo(brain, world, way.x, way.z);
  if (!brain.route.found || (f.body.y > 5 && !brain.route.direct)) change(brain, world);
  return true;
}

/** On foot there are no streets to follow, so this finds the way round when the straight line crosses water. */
export function dryWay(brain, world, goal) {
  if (!world.sinking?.lost) return goal;
  const { x, z } = brain.f.body;
  const gap = Math.hypot(goal.x - x, goal.z - z);
  const from = world.sinking.at(x, z);
  let wet = false;
  for (let d = 6; d < gap && !wet; d += 9) {
    wet = closed(world, from, x + ((goal.x - x) * d) / gap, z + ((goal.z - z) * d) / gap);
  }
  if (!wet) return goal;
  const { route, way } = brain;
  follow(route, brain.streets, brain.f.body, goal.x, goal.z, world.time);
  if (!route.found) return goal;
  return Object.assign(way, { x: route.x, y: brain.f.body.y, z: route.z });
}

/** The first block a straight run of `far` metres that way would fall into, or null. */
export function wetAhead(world, b, yaw, far) {
  if (!world.sinking) return null;
  const from = world.sinking.at(b.x, b.z);
  for (let d = Math.min(8, far); d <= far; d += Math.max(1, Math.min(8, far - d))) {
    const [x, z] = [b.x + Math.sin(yaw) * d, b.z + Math.cos(yaw) * d];
    if (closed(world, from, x, z)) return world.sinking.at(x, z);
  }
  return null;
}

/** Runs last. Whatever this bot had in mind, it does not walk, dash or drive into the water. */
export function mindTheEdge(brain, world) {
  const { sinking } = world;
  const { f, hands } = brain;
  const b = f.body;
  if (!sinking || f.state !== 'ok' || f.climb.active || f.swing.kind || !b.grounded) return;
  if (!sinking.lost && !sinking.next) return;
  const from = sinking.at(b.x, b.z);
  if (!from || from.state === 'falling' || f.swims || wantsSwim(brain, SHORE.dive)) return;
  const { cmd } = hands;
  const speed = Math.hypot(b.vx, b.vz);
  const car = f.form === CAR;
  if (!car && !cmd.moveX && !cmd.moveY) return;
  const yaw = car ? (speed > 4 ? yawOf(b.vx, b.vz) : f.yaw) : cmd.aimYaw + Math.atan2(-cmd.moveX, cmd.moveY);
  const leaping = !car && hands.taps & (ACT.dash | ACT.jump);
  // Nothing stops a car in the middle of its ultimate, so it has to start turning much earlier.
  const reach = car ? 5 + speed * (f.super.on ? SHORE.wild : SHORE.brake)
    : 2.5 + speed * 0.22 + (leaping ? SHORE.leap : 0);
  const to = wetAhead(world, b, yaw, reach * inertia(f));
  if (!to) return;
  const [dx, dz] = [Math.sign(to.x - from.x), Math.sign(to.z - from.z)];
  hands.taps &= ~(ACT.dash | ACT.jump);
  cmd.held &= ~(ACT.boost | ACT.jump);
  hands.until.boost = hands.until.jump = 0;
  if (car) {
    cmd.throttle = speed > 9 ? 0 : 0.6;
    cmd.brake = speed > 9 ? 1 : 0;
    // Round to whichever way along the edge it is already leaning.
    const lean = Math.cos(f.yaw) * dx - Math.sin(f.yaw) * dz;
    cmd.moveX = lean > 0 ? 1 : -1;
    return;
  }
  const [wx, wz] = [dx ? 0 : Math.sin(yaw), dz ? 0 : Math.cos(yaw)];
  if (Math.hypot(wx, wz) < 0.2) push(cmd, yawOf(-dx, -dz), 0.6);
  else push(cmd, yawOf(wx, wz), 0.8);
}
