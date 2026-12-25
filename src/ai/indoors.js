// Getting out of a building the way robots do: straight through the nearest wall.
import { ROOMS } from '../config/rooms.js';
import { CAR } from '../core/fighter.js';
import { yawOf } from '../core/maths.js';
import { hold, push, tap } from './hands.js';
import { steer } from './wheel.js';

const PATIENCE = 1.2; // seconds spent on one wall before trying another
const REACH = 3; // metres from a wall at which a blow opens it
const DOORWAY = 1.2; // this close to a wall that is not broken it could not be: it is standing in a hole
const AGAIN = 4; // seconds after leaving a room within which coming back means going out the other side
const RUN = 9; // metres of run-up a dash or a car wants
const within = (b, p) => p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1;

/** Picks a wall: near, roughly where this bot wants to go, with nothing right behind it, and not tried already. */
function chooseWay(brain, world, room, goal, from = null, again = false) {
  const { f: { body: b }, exit } = brain;
  const [gx, gz] = goal ? [goal.x - b.x, goal.z - b.z] : [0, 0];
  const far = Math.hypot(gx, gz) || 1;
  let best = null;
  let bestCost = Infinity;
  for (const way of world.ruin.hulls.waysOut(room, b.x, b.y, b.z)) {
    const cost = way.gap - ((gx * way.nx + gz * way.nz) / far) * 12 + (way.shut ? 60 : way.gap < DOORWAY ? -60 : 0)
      + (from && way.nx === -from.nx && way.nz === -from.nz ? 90 : 0) // not straight back into the last one
      + (again && way.nx === exit.nx && way.nz === exit.nz ? 150 : 0) // it has just come out that way
      + (exit.tried.includes(way.side) ? 40 : 0);
    if (cost < bestCost) [best, bestCost] = [way, cost];
  }
  if (exit.tried.length > 3) exit.tried.length = 0;
  exit.tried.push(best.side);
  Object.assign(exit, { nx: best.nx, nz: best.nz, since: world.time });
}

/** Returns true while it is on its way out. */
export function leaveRoom(brain, world, goal) {
  const { f, hands, exit } = brain;
  const b = f.body;
  const room = world.ruin?.hulls.roomAt(b.x, b.y, b.z);
  if (!room || (goal && within(room.hull.box, goal) && Math.abs(goal.y - b.y) < 4)) {
    exit.room = null;
    return false;
  }
  if (f.climb.active) {
    if (world.time > brain.hopAfter) { // let go of the wall and take a run at it
      tap(hands, 'jump');
      brain.hopAfter = world.time + 0.6;
    }
    return true;
  }
  if (f.attack.move) return false;
  if (exit.room !== room) {
    const from = exit.room && { nx: exit.nx, nz: exit.nz };
    const again = exit.last === room && world.time - exit.lastAt < AGAIN;
    exit.room = room;
    exit.tried.length = 0;
    chooseWay(brain, world, room, goal, from, again);
  } else if (world.time - exit.since > PATIENCE) chooseWay(brain, world, room, goal);
  Object.assign(exit, { last: room, lastAt: world.time });
  const yaw = yawOf(exit.nx, exit.nz);
  if (f.form === CAR) {
    // No room to turn a car round in: gets up and walks.
    const slow = Math.hypot(b.vx, b.vz) < ROOMS.carOut;
    if (slow && world.time - exit.since > 0.5 && world.time > brain.flipAfter) {
      tap(hands, 'transform');
      brain.flipAfter = world.time + 1.5;
    }
    steer(brain, yaw, 1, world.time);
    hold(hands, 'boost', 0.2, world.time);
    return true;
  }
  hands.cmd.aimYaw = yaw;
  hands.cmd.aimPitch = 0;
  push(hands.cmd, yaw, 1);
  const { x0, x1, z0, z1 } = room.hull.box;
  const gap = exit.nx ? (exit.nx > 0 ? x1 - b.x : b.x - x0) : exit.nz > 0 ? z1 - b.z : b.z - z0;
  if (gap < RUN && world.time > exit.dashAfter) {
    tap(hands, 'dash');
    exit.dashAfter = world.time + 0.45;
  }
  // Too tired to dash through it: a heavy blow does as well.
  if (gap < REACH && world.time - exit.since > 0.5 && world.time > brain.nextKey) {
    tap(hands, 'heavy');
    brain.nextKey = world.time + 0.5;
  }
  return true;
}
