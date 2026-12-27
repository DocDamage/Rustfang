// One person: where they start, and how they come and go.
import { BLOCKS, middleOf } from '../city/grid.js';
import { MOB } from '../config/brawl.js';
import { CROWD } from '../config/crowd.js';
import { roleOf } from '../config/folk.js';
import { lerp } from '../core/maths.js';
import { luck } from './cast.js';
import { createBlow } from './mob.js';
import { plan } from './work.js';

const TAU = Math.PI * 2;

/** `who` is their number in the list of everybody who lives here, which decides their job. */
export const createPerson = (id, who = 0) => ({
  id, who,
  state: 'gone', // walk, flee, fly, down, falling or gone
  wait: 0, // seconds until they are back, or until they are cleared away
  x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0,
  yaw: 0, block: 0, lane: CROWD.lane[0], way: 1, pace: 1.4, speed: 0,
  fear: 0, // seconds of panic left
  lookAt: 0, // when they look round next
  work: false, // at their job, since `since` and facing `face`
  since: 0, face: 0,
  next: 0, // when they start or stop
  foe: null, // who they are fighting
  squared: -1, // when the two of them had squared up
  calm: luck(id, 3) * 50, // when they are next in a mood for it
  prey: null, // the machine they are going for
  dare: lerp(...MOB.first, luck(id, 9)), // when they are next up to that
  blow: createBlow(), // and what they are doing to it
  spin: 0, // radians a second, in the air
  at: -100, // when their state last changed
  by: null, // whoever sent them flying
});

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
    by: null, way: rng.next() < 0.5 ? 1 : -1, pace: rng.range(...roleOf(p.who).pace), at: world.time,
    yaw: rng.range(0, TAU), work: false, foe: null, prey: null, squared: -1 });
  plan(p, world, true);
  return true;
}

export function leave(p, world, wait = world.rng.range(...CROWD.back)) {
  Object.assign(p, { state: 'gone', wait, at: world.time });
}
