// Everything a super or an ultimate sends out into the world by itself: saws, coffins, ghosts, pans and rubbish. One
// fixed pool, like the missiles; what each kind does is in the flyers folder.
import { deliver, gapTo } from '../combat/hits.js';
import { clamp } from '../core/maths.js';
import { bottomAt } from '../physics/land.js';
import { castSegment, footingAt } from '../physics/queries.js';
import { countHit, land, shareOf } from '../ultimates/share.js';
import { scar } from '../city/scars.js';

const POOL = 72;
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

export const createFlyers = () => Array.from({ length: POOL }, () => ({
  life: 0, kind: '', by: null, target: null, x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0,
  age: 0, bounces: 0, yaw: 0, size: 1, look: 0,
  hits: [], // everyone it has touched. Flyers sent out together may share one list
}));

/** Sends one off. `at` holds x, y, z, vx, vy, vz and anything else that kind wants. Returns it, or null when full. */
export function sendFlyer(world, by, kind, at) {
  const s = world.flyers.find((one) => one.life <= 0);
  if (!s) return null;
  Object.assign(s, { kind, by, target: null, vx: 0, vy: 0, vz: 0, age: 0, bounces: 0, yaw: 0, size: 1, look: 0,
    hits: [] }, at);
  Object.assign(s, { px: s.x, py: s.y, pz: s.z });
  world.events.emit('flyer', s);
  return s;
}

/** Something solid between here and there, along one axis at a time so that bounces go the right way. */
function blocked(s, dx, dy, dz, world) {
  return castSegment(world.colliders, s.x, s.y, s.z, s.x + dx, s.y + dy, s.z + dz) < 1;
}

/** Moves on by one tick, bouncing off whatever is in the way. Returns true when it met something. */
export function bounce(s, dt, world, keep = 1) {
  const [x, y, z] = [s.vx * dt, s.vy * dt, s.vz * dt];
  const low = bottomAt(world.colliders, s.x, s.z, s.y) + 0.3;
  if (s.y + y > low && !blocked(s, x, y, z, world)) {
    s.x += x;
    s.y += y;
    s.z += z;
    return false;
  }
  if (blocked(s, x, 0, 0, world)) s.vx *= -keep;
  else s.x += x;
  if (blocked(s, 0, 0, z, world)) s.vz *= -keep;
  else s.z += z;
  if (s.y + y <= low || blocked(s, 0, y, 0, world)) s.vy *= -keep;
  else s.y += y;
  s.bounces += 1;
  return true;
}

/** Moves on until something is in the way. Returns true when it has got there. */
export function fly(s, dt, world) {
  const [nx, ny, nz] = [s.x + s.vx * dt, s.y + s.vy * dt, s.z + s.vz * dt];
  const low = bottomAt(world.colliders, nx, nz, ny) + 0.2;
  const t = ny < low ? 0 : castSegment(world.colliders, s.x, s.y, s.z, nx, ny, nz);
  if (t < 1) {
    s.x += (nx - s.x) * t * 0.9;
    s.y = Math.max(low + 0.1, s.y + (ny - s.y) * t * 0.9);
    s.z += (nz - s.z) * t * 0.9;
    return true;
  }
  s.x = nx;
  s.y = ny;
  s.z = nz;
  return false;
}

/** Turns toward a point at `rate` radians a second without changing speed. */
export function homeIn(s, x, y, z, rate, dt) {
  const speed = Math.hypot(s.vx, s.vy, s.vz) || 1;
  const [dx, dy, dz] = [x - s.x, y - s.y, z - s.z];
  const far = Math.hypot(dx, dy, dz) || 1;
  const dot = clamp((dx * s.vx + dy * s.vy + dz * s.vz) / (far * speed), -1, 1);
  const k = Math.min(1, (rate * dt) / Math.max(0.001, Math.acos(dot)));
  const ax = s.vx + ((dx / far) * speed - s.vx) * k;
  const ay = s.vy + ((dy / far) * speed - s.vy) * k;
  const az = s.vz + ((dz / far) * speed - s.vz) * k;
  const size = speed / (Math.hypot(ax, ay, az) || 1);
  s.vx = ax * size;
  s.vy = ay * size;
  s.vz = az * size;
}

/** The nearest of its owner's enemies that it has not been to yet. */
export function nextVictim(s, world, range) {
  let best = null;
  let bestGap = range;
  for (const t of world.targets) {
    if (t === s.by || !t.canBeHit() || s.hits.includes(t)) continue;
    const gap = gapTo(t, s.x, s.y, s.z);
    if (gap >= bestGap) continue;
    best = t;
    bestGap = gap;
  }
  return best;
}

const landed = (answer) => answer === 'hit' || answer === 'broken';

/** Hits everyone within `radius` it has not hit before. `spec` is an ordinary blow. Returns the last one hurt. */
export function strikeWith(s, spec, radius, world) {
  return meet(s, radius, world, (t, dx, dz) => deliver(world, s.by, t, spec, dx, dz));
}

/** The same for part of an ultimate: `part` of all it may do. */
export function landWith(s, part, radius, knock, stop, name, world) {
  return meet(s, radius, world, (t, dx, dz) => {
    const answer = land(world, s.by, t, part, knock, stop, dx, dz);
    if (landed(answer)) countHit(s.by, shareOf(t, part), name);
    return answer;
  });
}

function meet(s, radius, world, blow) {
  let last = null;
  for (const t of world.targets) {
    if (t === s.by || s.hits.includes(t) || !t.canBeHit() || gapTo(t, s.x, s.y, s.z) > radius) continue;
    const speed = Math.hypot(s.vx, s.vz);
    const [dx, dz] = speed > 2 ? [s.vx / speed, s.vz / speed] : away(s, t);
    s.hits.push(t);
    if (landed(blow(t, dx, dz))) last = t;
  }
  return last;
}

function away(s, t) {
  const [dx, dz] = [t.body.x - s.x, t.body.z - s.z];
  const gap = Math.hypot(dx, dz) || 1;
  return [dx / gap, dz / gap];
}

/** Goes off with a bang that marks the buildings. `id` picks the way it looks and sounds. */
export function burst(s, size, wall, id, world) {
  s.life = 0;
  scar(world, s.x, s.y, s.z, size * 0.6, wall, s.by);
  world.events.emit('blast', { x: s.x, y: s.y, z: s.z, size, id, by: s.by });
}

export const floorUnder = (s, world) => footingAt(world.colliders, s.x, s.z, s.y + 1, 0.5, 0.3, 0, ground).y;

/** `kinds` is handed in, so that a kind may send others of its own. */
export function tickFlyers(dt, world, kinds) {
  for (const s of world.flyers) {
    if (s.life <= 0) continue;
    s.px = s.x;
    s.py = s.y;
    s.pz = s.z;
    s.age += dt;
    s.life -= dt;
    kinds[s.kind](s, dt, world);
  }
}

