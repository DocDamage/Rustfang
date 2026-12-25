// One person: where they start, and how they come and go.
import { BLOCKS, middleOf } from '../city/grid.js';
import { CROWD } from '../config/crowd.js';

const TAU = Math.PI * 2;

export const createPerson = (id) => ({
  id, // also decides what they look like
  state: 'gone', // walk, flee, fly, down, falling or gone
  wait: 0, // seconds until they are back, or until they are cleared away
  x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0,
  yaw: 0, block: 0, lane: CROWD.lane[0], way: 1, pace: 1.4, speed: 0,
  fear: 0, // seconds of panic left
  lookAt: 0, // when they look round next
  spin: 0, // radians a second, in the air
  at: -100, // when their state last changed
  by: null, // whoever sent them flying
});

/** Which of the four sides of their block somebody is on: 0 south, 1 east, 2 north, 3 west. */
export function sideOf(p, m = middleOf(p.block)) {
  const [dx, dz] = [p.x - m.x, p.z - m.z];
  if (Math.abs(dz) >= Math.abs(dx)) return dz < 0 ? 0 : 2;
  return dx > 0 ? 1 : 3;
}

/** The corner at which side `side` ends when walking `way` (1 is anticlockwise seen from above). */
export function cornerOf(side, way, lane, m, out) {
  const i = (side + (way > 0 ? 1 : 0)) % 4; // corners in order: south-west, south-east, north-east, north-west
  out.x = m.x + (i === 1 || i === 2 ? lane : -lane);
  out.z = m.z + (i >= 2 ? lane : -lane);
  return out;
}

/** Puts somebody on the pavement, as far from the player as a few tries allow. Returns false with nowhere to go. */
export function comeBack(p, world, hero) {
  const { rng, sinking } = world;
  let best = -1;
  for (let i = 0; i < 3; i++) {
    const block = Math.floor(rng.next() * BLOCKS);
    if (sinking && sinking.blocks[block].state !== 'up') continue;
    const m = middleOf(block);
    const lane = rng.range(...CROWD.lane);
    const along = rng.range(-lane, lane);
    const side = Math.floor(rng.next() * 4);
    const x = m.x + (side === 1 ? lane : side === 3 ? -lane : along);
    const z = m.z + (side === 0 ? -lane : side === 2 ? lane : along);
    const gap = hero ? Math.hypot(x - hero.body.x, z - hero.body.z) : CROWD.far;
    if (gap <= best) continue;
    best = gap;
    Object.assign(p, { x, z, block, lane });
  }
  if (best < CROWD.far) return false;
  Object.assign(p, { state: 'walk', y: 0, px: p.x, py: 0, pz: p.z, vx: 0, vy: 0, vz: 0, fear: 0, speed: 0, spin: 0,
    by: null, way: rng.next() < 0.5 ? 1 : -1, pace: rng.range(...CROWD.walk), at: world.time, yaw: rng.range(0, TAU) });
  return true;
}

export function leave(p, world, wait = world.rng.range(...CROWD.back)) {
  Object.assign(p, { state: 'gone', wait, at: world.time });
}
