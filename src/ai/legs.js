// Getting around as a robot: running, climbing whatever is in the way, and leaping from roof to roof.
import { BOTS } from '../config/bots.js';
import { yawOf } from '../core/maths.js';
import { groundAt } from '../physics/queries.js';
import { hold, push, tap } from './hands.js';
import { shun } from './shun.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Height of whatever is under a point ahead. */
function dropAhead(f, world, yaw, reach) {
  const b = f.body;
  groundAt(world.colliders, b.x + Math.sin(yaw) * reach, b.z + Math.cos(yaw) * reach, b.y, 1.5, 0.5, ground);
  return b.y - ground.y;
}

/** With something jutting out overhead there is no way up: works along the wall until there is. */
function shuffle(brain, world) {
  const { hang, hands: { cmd }, f: { body: b } } = brain;
  if (world.time < hang.until) {
    cmd.moveX = hang.way;
    cmd.moveY = 0.3;
    return true;
  }
  if (Math.abs(b.y - hang.y) > 0.25 || world.time - hang.at > 1) Object.assign(hang, { y: b.y, at: world.time });
  if (world.time - hang.at < BOTS.blocked) return false;
  Object.assign(hang, { until: world.time + BOTS.shuffle, at: world.time + BOTS.shuffle });
  if (world.rng.next() < 0.35) hang.way = -hang.way;
  return true;
}

function onWall(brain, world, goal) {
  const { f, hands } = brain;
  const { cmd } = hands;
  const c = f.climb;
  cmd.aimYaw = yawOf(-c.nx, -c.nz);
  // Over the top when the goal is higher or on the far side, otherwise let go and drop.
  const beyond = -(goal.x - f.body.x) * c.nx - (goal.z - f.body.z) * c.nz;
  if (goal.y > f.body.y - 6 || beyond > 3) {
    if (shuffle(brain, world)) return;
    cmd.moveY = 1;
    const wantsHop = c.up < 9 && f.turbo.value > 40 && world.time > brain.hopAfter;
    if (wantsHop) {
      tap(hands, 'jump');
      brain.hopAfter = world.time + 0.9;
    }
    return;
  }
  cmd.moveY = -0.4;
  if (world.time > brain.hopAfter) {
    tap(hands, 'jump');
    brain.hopAfter = world.time + 0.9;
  }
}

/** Right above or below the goal there is nowhere to walk to: wanders off for a moment to find the way round. */
function stepAside(brain, world, gap, rise) {
  if (world.time > brain.asideUntil) {
    if (gap > 3 || Math.abs(rise) < 4) return false;
    // Back under it again, so there is nothing left to climb here.
    brain.asides = world.time - brain.asideUntil < 3 ? brain.asides + 1 : 0;
    if (brain.asides > 0 && brain.errand) shun(brain, world);
    brain.asideUntil = world.time + BOTS.aside * world.rng.range(0.7, 1.3);
    brain.asideYaw = world.rng.range(-Math.PI, Math.PI);
  }
  brain.hands.cmd.aimYaw = brain.asideYaw;
  push(brain.hands.cmd, brain.asideYaw, 1);
  return true;
}

/** Heads for a point at any height. */
export function walkTo(brain, world, goal) {
  const { f, hands } = brain;
  const { cmd } = hands;
  const b = f.body;
  if (f.climb.active) {
    onWall(brain, world, goal);
    return;
  }
  const dx = goal.x - b.x;
  const dz = goal.z - b.z;
  const gap = Math.hypot(dx, dz);
  if (!f.swing.kind && stepAside(brain, world, gap, goal.y - b.y)) return;
  const yaw = yawOf(dx, dz);
  cmd.aimYaw = yaw;
  cmd.aimPitch = 0;
  push(cmd, yaw, gap > 1 ? 1 : 0.4);
  if (f.swing.kind) {
    if (world.time > brain.hopAfter) {
      tap(hands, 'jump');
      brain.hopAfter = world.time + 0.6;
    }
    return;
  }
  if (!b.grounded) return;
  const edge = dropAhead(f, world, yaw, 4.5) > 3;
  if (edge && gap > 9 && goal.y > b.y - 9 && world.time > brain.leapAfter) {
    hold(hands, 'jump', 0.5, world.time);
    brain.leapAfter = world.time + 1.6;
  } else if (gap > 18 && f.turbo.value > 70 && world.time > brain.hopAfter) {
    tap(hands, 'dash');
    brain.hopAfter = world.time + 1.2;
  }
}
