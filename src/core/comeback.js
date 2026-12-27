import { spawnRules, record } from '../modes/state.js';
// Coming back after a wreck: a while later, somewhere open and out of the way, dropped in from above.
import { outsideOval } from '../config/track.js';
import { BOUT } from '../config/bout.js';
import { wideOpen, wideStreets } from '../ai/wide-route.js';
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
function isOpen(world, x, z, streets) {
  if (streets) return AROUND.every(([dx, dz]) => wideOpen(streets, x + dx, z + dz));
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
  const layer=world.colliders.land?.startAt;
  if(layer){
    const spots=world.place.plan.starts.filter(([x,z])=>layer(x,z)!==undefined);
    const room=([x,z])=>Math.min(...world.fighters.filter(t=>t!==f&&t.alive).map(t=>Math.hypot(t.body.x-x,t.body.z-z)));
    if(spots.length)return spots.sort((a,b)=>room(b)-room(a))[0];
  }
  const reach = world.show ? (world.place.show.rome ? 50 : 198) : world.colliders.limit - 8;
  const streets = world.colliders.bounds && wideStreets(world.colliders);
  const anchor = streets && (world.fighters.find(t => t !== f && t.alive)?.body ?? f.body);
  let best = null;
  let most = -Infinity;
  for (let i = 0; i < TRIES; i++) {
    const x = anchor ? anchor.x + world.rng.range(-130, 130) : world.rng.range(-reach, reach);
    const z = anchor ? anchor.z + world.rng.range(-130, 130) : world.rng.range(-reach, reach);
    const m = world.bout?.mode;
    if (m?.rules.objective === 'ring' && Math.hypot(x-m.center.x,z-m.center.z)
      > Math.max(14,m.ring-(m.rules.shrink?m.elapsed*.65:0))-5) continue;
    if (!isOpen(world, x, z, streets)) continue;
    let room = FAR;
    for (const t of world.fighters) {
      if (t !== f && t.alive) room = Math.min(room, Math.hypot(t.body.x - x, t.body.z - z));
    }
    if (room > most) [best, most] = [[x, z], room];
    if (room === FAR) break;
  }
  // A whole group can end up offshore. Fall back to the selected district's dry starts.
  if (!best && streets && world.bout?.stageStarts?.length) return world.rng.pick(world.bout.stageStarts);
  return best;
}

function dropAt(world, x, z) {
  const layer=world.colliders.land?.startAt?.(x,z);
  if(layer!==undefined)return layer+.45;
  if (!world.colliders.bounds) return BOUT.drop;
  return BOUT.drop + groundAt(world.colliders, x, z, 1000, 0, 0.5, ground).y;
}

function comeBack(world, f) {
  const m = world.bout?.mode;
  const gate = m?.rules.objective === 'race' && m.points[Math.max(0, record(world,
    f).checkpoint - 1) % m.points.length];
  const spot = gate ? [gate.x, gate.z] : placeFor(world, f);
  if (!spot) return; // tries again next tick
  const { kills, lives, rage, body, build, stolen, paint, signed } = f;
  const { charge } = f.super;
  const best = f.combo.best;
  const [x, z] = spot;
  const yaw = yawOf(-x, -z);
  const drop = dropAt(world, x, z);
  Object.assign(f, createFighter(f.def, x, drop, z, yaw), { kills, lives, rage, build,
    stolen, paint, signed });
  Object.assign(body, f.body); // everybody who was looking at the old one still is
  f.body = body;
  placeFighter(world, f, x, drop, z, yaw);
  applyForm(f, world.bout);
  spawnRules(world, f);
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
  Object.assign(f.body, { x, y: dropAt(world, x, z), z, vx: 0, vy: 0, vz: 0, afloat: false, grounded: false });
  f.yaw = yawOf(-x, -z);
  f.towAt = 0;
  f.swims = false;
  rememberPrevious(f);
}

export function tickReturns(world) {
  if (world.bout?.rule === 'car' && (world.sinking || world.colliders.land?.waterAt)) {
    for (const f of world.fighters) tow(world, f);
  }
  for (const f of world.fighters) if (!f.alive && f.lives > 0 && world.time >= f.backAt) comeBack(world, f);
}
