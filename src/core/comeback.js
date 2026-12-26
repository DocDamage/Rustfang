// Coming back after a wreck: a while later, somewhere open and out of the way, dropped in from above.
import { spawnRules } from '../modes/state.js';
import { BOUT } from '../config/bout.js';
import { floorOf } from '../physics/land.js';
import { wideOpen, wideStreets } from '../ai/wide-route.js';
import { groundAt } from '../physics/queries.js';
import { createFighter } from './fighter.js';
import { yawOf } from './maths.js';
import { placeFighter } from './place-fighter.js';

const TRIES = 40;
const FAR = 90; // metres from everybody else beyond which it does not matter
const ROOM = 3; // metres of flat ground wanted on every side
const AROUND = [[0, 0], [ROOM, 0], [-ROOM, 0], [0, ROOM], [0, -ROOM]];
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Nothing overhead, nothing underfoot, and not about to sink. */
function isOpen(world, x, z) {
  if(world.colliders.bounds)return AROUND.every(([dx,dz])=>wideOpen(wideStreets(world.colliders),x+dx,z+dz));
  const { sinking } = world;
  if (sinking && (!sinking.isSafe(x, z) || sinking.soon(x, z))) return false;
  if (world.ruin?.towers.some(({ danger: d }) => d && x > d.x0 && x < d.x1 && z > d.z0 && z < d.z1)) return false;
  return AROUND.every(([dx, dz]) => {
    const { y } = groundAt(world.colliders, x + dx, z + dz, 200, 0, 0.5, ground);
    return y > -1 && y < 1;
  });
}

function placeFor(world, f) {
  const reach = world.colliders.limit - 8;
  const anchor=world.colliders.bounds ? world.fighters.find(t=>t!==f&&t.alive)?.body : null;
  let best = null;
  let most = -Infinity;
  for (let i = 0; i < TRIES; i++) {
    const [x,z]=anchor?[anchor.x+world.rng.range(-130,130),anchor.z+world.rng.range(-130,130)]
      :[world.rng.range(-reach,reach),world.rng.range(-reach,reach)];
    if (!isOpen(world, x, z)) continue;
    let room = FAR;
    for (const t of world.fighters) {
      if (t !== f && t.alive) room = Math.min(room, Math.hypot(t.body.x - x, t.body.z - z));
    }
    if (room > most) [best, most] = [[x, z], room];
    if (room === FAR) break;
  }
  return best;
}

function comeBack(world, f) {
  const marker = world.bout?.mode?.rules.objective === 'ring' ? world.bout.mode.center : null;
  const spot = marker ? [marker.x, marker.z] : placeFor(world, f);
  if (!spot) return; // tries again next tick
  const { kills, lives, rage, body, build, stolen } = f;
  const { charge } = f.super;
  const best = f.combo.best;
  const [x, z] = spot;
  const yaw = yawOf(-x, -z);
  const drop=BOUT.drop+(world.colliders.bounds?floorOf(world.colliders.land,x,z):0);
  Object.assign(f, createFighter(f.def, x, drop, z, yaw), { kills, lives, rage, build,
    stolen });
  Object.assign(body, f.body); // everybody who was looking at the old one still is
  f.body = body;
  placeFighter(world, f, x, drop, z, yaw);
  spawnRules(world, f);
  f.body.grounded = false;
  f.super.charge = charge;
  f.combo.best = best;
  f.hurt.safe = world.time + BOUT.guard;
  world.events.emit('back', f);
}

export function tickReturns(world) {
  for (const f of world.fighters) if (!f.alive && f.lives > 0 && world.time >= f.backAt) comeBack(world, f);
}
