// Coming back after a wreck: a while later, somewhere open and out of the way, dropped in from above.
import { outsideOval } from '../config/track.js';
import { BOUT } from '../config/bout.js';
import { groundAt } from '../physics/queries.js';
import { createFighter, rememberPrevious } from './fighter.js';
import { yawOf } from './maths.js';
import { applyForm } from './form-rules.js';
import { placeFighter } from './place-fighter.js';

const TRIES = 40;
const FAR = 90; // metres from everybody else beyond which it does not matter
const ROOM = 3; // metres of flat ground wanted on every side
const AROUND = [[0, 0], [ROOM, 0], [-ROOM, 0], [0, ROOM], [0, -ROOM]];
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Nothing overhead, nothing underfoot, and not about to sink. */
function isOpen(world, x, z) {
  const { sinking } = world;
  if (sinking && (!sinking.isSafe(x, z) || sinking.soon(x, z))) return false;
  // Drop onto playable ground inside the stands. The Colosseum sand is raised above its outer track.
  const rome = world.place.show?.rome;
  if (world.show && (rome ? Math.hypot(x / 91, z / 79) > 1 : outsideOval(x, z) > 14)) return false;
  if (world.ruin?.towers.some(({ danger: d }) => d && x > d.x0 && x < d.x1 && z > d.z0 && z < d.z1)) return false;
  return AROUND.every(([dx, dz]) => {
    const { y } = groundAt(world.colliders, x + dx, z + dz, 200, 0, 0.5, ground);
    return rome ? Math.abs(y - 8) < 0.2 && Math.abs(x) < 52 && Math.abs(z) < 45 : y > -1 && y < 1;
  });
}

function placeFor(world, f) {
  const reach = world.show ? (world.place.show.rome ? 50 : 198) : world.colliders.limit - 8;
  let best = null;
  let most = -Infinity;
  for (let i = 0; i < TRIES; i++) {
    const [x, z] = [world.rng.range(-reach, reach), world.rng.range(-reach, reach)];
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
  const spot = placeFor(world, f);
  if (!spot) return; // tries again next tick
  const { kills, lives, rage, body, build, stolen, paint, signed } = f;
  const { charge } = f.super;
  const best = f.combo.best;
  const [x, z] = spot;
  const yaw = yawOf(-x, -z);
  Object.assign(f, createFighter(f.def, x, BOUT.drop, z, yaw), { kills, lives, rage, build,
    stolen, paint, signed });
  Object.assign(body, f.body); // everybody who was looking at the old one still is
  f.body = body;
  placeFighter(world, f, x, BOUT.drop, z, yaw);
  applyForm(f, world.bout);
  f.body.grounded = false;
  f.super.charge = charge;
  f.combo.best = best;
  f.hurt.safe = world.time + BOUT.guard;
  world.events.emit('back', f);
}

// Locked cars cannot climb the city walls. Tow them out without restoring armor, parts, or a life.
function tow(world, f) {
  if (!f.swims || !f.alive || f.tie.kind || f.state !== 'ok') {
    f.towAt = 0;
    return;
  }
  if (!f.towAt) f.towAt = world.time + 2.5;
  if (world.time < f.towAt) return;
  const spot = placeFor(world, f);
  if (!spot) return;
  const [x, z] = spot;
  f.halt();
  Object.assign(f.body, { x, y: BOUT.drop, z, vx: 0, vy: 0, vz: 0, afloat: false, grounded: false });
  f.yaw = yawOf(-x, -z);
  f.towAt = 0;
  f.swims = false;
  rememberPrevious(f);
}

export function tickReturns(world) {
  if (world.bout?.rule === 'car' && world.sinking) for (const f of world.fighters) tow(world, f);
  for (const f of world.fighters) if (!f.alive && f.lives > 0 && world.time >= f.backAt) comeBack(world, f);
}
