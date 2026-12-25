// On their feet: along the pavement when nothing is wrong, and as fast as they can when something is.
import { middleOf } from '../city/grid.js';
import { CROWD } from '../config/crowd.js';
import { clamp, damp, turnToward, wrapAngle, yawOf } from '../core/maths.js';
import { blockAt } from '../physics/land.js';
import { groundAt } from '../physics/queries.js';
import { cornerOf, sideOf } from './people.js';

const BODY = 0.3;
const ground = { y: 0, slopeX: 0, slopeZ: 0 };
const goal = { x: 0, z: 0 };

/** Who is worth running from: anybody fast and near, or anybody at all right next to them. */
function threatTo(p, world) {
  let worst = null;
  let most = 0;
  for (const f of world.fighters) {
    if (!f.alive) continue;
    const { body: b } = f;
    const gap = Math.hypot(b.x - p.x, b.z - p.z);
    if (gap > CROWD.fear || Math.abs(b.y - p.y) > 9) continue;
    const speed = Math.hypot(b.vx, b.vz);
    const reach = CROWD.still + (CROWD.fear - CROWD.still) * clamp(speed / 14, 0, 1);
    if (gap < reach && reach - gap > most) {
      most = reach - gap;
      worst = f;
    }
  }
  return worst;
}

export function scare(p, world, seconds = CROWD.calm) {
  if (p.state !== 'walk' && p.state !== 'flee') return;
  if (p.state === 'walk') {
    Object.assign(p, { state: 'flee', at: world.time, pace: world.rng.range(...CROWD.run) });
    world.events.emit('panic', p);
  }
  p.fear = Math.max(p.fear, seconds);
}

/** Off a block that is about to go, by the shortest way. */
function evacuate(p, world) {
  const { sinking } = world;
  if (!sinking || sinking.isSafe(p.x, p.z)) return false;
  if (sinking.wayOut(p.x, p.z, goal) === Infinity) return false;
  scare(p, world, 1);
  p.yaw = yawOf(goal.x - p.x, goal.z - p.z);
  return true;
}

function look(p, world) {
  p.lookAt = world.time + CROWD.look * world.rng.range(0.7, 1.3);
  const here = blockAt(p.x, p.z);
  if (here >= 0) p.block = here;
  if (evacuate(p, world)) return;
  const f = threatTo(p, world);
  if (!f) return;
  scare(p, world);
  // Away from it, and out of its way rather than down the road ahead of it.
  const { body: b } = f;
  const away = yawOf(p.x - b.x, p.z - b.z);
  const speed = Math.hypot(b.vx, b.vz);
  const off = speed > 6 ? wrapAngle(away - yawOf(b.vx, b.vz)) : 0;
  const aside = speed > 6 && Math.abs(off) < 1.2 ? Math.sign(off || 1) * 0.9 : 0;
  p.yaw = away + aside + world.rng.range(-0.25, 0.25);
}

/** Buildings start where the pavement ends, so nobody runs further in than that. */
function keepOut(p, m) {
  const [dx, dz] = [p.x - m.x, p.z - m.z];
  const [ax, az] = [Math.abs(dx), Math.abs(dz)];
  const least = CROWD.lane[0] - 0.6;
  if (ax >= least || az >= least) return;
  if (ax > az) p.x = m.x + Math.sign(dx) * least;
  else p.z = m.z + Math.sign(dz) * least;
}

export function stroll(p, dt, world) {
  if (world.time >= p.lookAt) look(p, world);
  const m = middleOf(p.block);
  if (p.state === 'flee') {
    p.fear -= dt;
    if (p.fear <= 0) Object.assign(p, { state: 'walk', at: world.time, pace: world.rng.range(...CROWD.walk) });
  } else {
    cornerOf(sideOf(p, m), p.way, p.lane, m, goal);
    if (Math.hypot(goal.x - p.x, goal.z - p.z) < 1.2) cornerOf((sideOf(p, m) + p.way + 4) % 4, p.way, p.lane, m, goal);
    p.yaw = turnToward(p.yaw, yawOf(goal.x - p.x, goal.z - p.z), 5 * dt);
  }
  p.speed += (p.pace - p.speed) * damp(7, dt);
  p.x += Math.sin(p.yaw) * p.speed * dt;
  p.z += Math.cos(p.yaw) * p.speed * dt;
  const most = world.sinking && !world.sinking.isSafe(p.x, p.z) ? 999 : CROWD.out;
  p.x = clamp(p.x, m.x - most, m.x + most);
  p.z = clamp(p.z, m.z - most, m.z + most);
  keepOut(p, m);
  // Walls are never in the way out here, but slopes, pits and sinking blocks are.
  if ((world.tick + p.id) % 6 === 0) {
    const { y } = groundAt(world.colliders, p.x, p.z, p.y + 0.4, 0.5, BODY, ground);
    if (y < p.y - 0.8) Object.assign(p, { state: 'fly', vx: Math.sin(p.yaw) * p.speed, vy: 1, vz: Math.cos(p.yaw)
      * p.speed, spin: 3, by: null, at: world.time });
    else p.y = y;
  }
}
