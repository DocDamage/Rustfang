// What bots do between fights: ride about, fetch things, find a roof, wait by the water, or take down a tower.
import { MOOD } from '../config/bots-roster.js';
import { PICKUP } from '../config/pickups.js';
import { ARMS } from '../config/weapons.js';
import { CAR } from '../core/fighter.js';
import { wrapAngle, yawOf } from '../core/maths.js';
import { groundAt } from '../physics/queries.js';
import { push, tap } from './hands.js';
import { waterNear } from './shore.js';
import { isOpen } from './streets.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };
const ARRIVED = 7; // metres
const ROUND = 9; // seconds until it thinks of something else
const PUNCH = 3.2; // metres from a wall at which it is worth hitting

const safe = (world, x, z) => !world.sinking || (world.sinking.isSafe(x, z) && !world.sinking.soon(x, z));
const roomy = (world, v) => Math.abs(v) < world.colliders.limit - 6;

/** Somewhere in the streets a good way off, and away from everybody else. */
function ride(brain, world) {
  const { x, z } = brain.f.body;
  let best = null;
  let most = -Infinity;
  for (let i = 0; i < 8; i++) {
    const a = world.rng.range(0, Math.PI * 2);
    const far = world.rng.range(...MOOD.tour);
    const [gx, gz] = [x + Math.sin(a) * far, z + Math.cos(a) * far];
    if (!roomy(world, gx) || !roomy(world, gz) || !isOpen(brain.streets, gx, gz) || !safe(world, gx, gz)) continue;
    let room = 120;
    for (const t of world.fighters) {
      if (t !== brain.f && t.alive) room = Math.min(room, Math.hypot(t.body.x - gx, t.body.z - gz));
    }
    if (room > most) [best, most] = [{ x: gx, y: 0, z: gz }, room];
  }
  return best;
}

/** Armor if it needs any, weapons if there is room for them. */
function forage(brain, world) {
  const { f } = brain;
  const hurt = f.armor < f.def.armor * MOOD.heal;
  const light = f.arms.slots.length < ARMS.slots;
  let best = null;
  let bestGap = Infinity;
  for (const p of world.pickups) {
    if (p.wait > 0 || (p.health ? !hurt : !light) || brain.shunned === p || !safe(world, p.x, p.z)) continue;
    const gap = Math.hypot(p.x - f.body.x, (p.y - f.body.y) * 2, p.z - f.body.z) * (p.health ? 0.5 : 1);
    if (gap < bestGap) [best, bestGap] = [p, gap];
  }
  return best ?? ride(brain, world);
}

/** A roof that looks down on whoever is next. */
function roof(brain, world) {
  const { body: t } = brain.target;
  for (let i = 0; i < 9; i++) {
    const a = world.rng.range(0, Math.PI * 2);
    const far = world.rng.range(...MOOD.watch);
    const [x, z] = [t.x + Math.sin(a) * far, t.z + Math.cos(a) * far];
    if (!roomy(world, x) || !roomy(world, z) || !safe(world, x, z)) continue;
    const { y } = groundAt(world.colliders, x, z, 200, 0, 0.5, ground);
    if (y >= MOOD.roof[0] && y <= MOOD.roof[1]) return { x, y, z, stay: true };
  }
  return forage(brain, world);
}

/** Beside the water, once there is any. */
function shore(brain, world) {
  const { x, z } = brain.f.body;
  const water = waterNear(world, x, z, 90);
  if (!water || water.gap < 20 || brain.f.armor < brain.f.def.armor * MOOD.heal) return forage(brain, world);
  const far = water.gap - 14;
  return { x: x + water.nx * far, y: 0, z: z + water.nz * far };
}

/** The side of the nearest tower still standing. */
function wreck(brain, world) {
  const { x, z } = brain.f.body;
  if (world.bout.clock < MOOD.wreckFrom) return forage(brain, world);
  let best = null;
  let bestGap = Infinity;
  for (const tower of world.ruin?.towers ?? []) {
    if (tower.phase !== 'stand' || !safe(world, tower.middle.x, tower.middle.z)) continue;
    const { box: b } = tower;
    const [px, pz] = [Math.max(b.x0, Math.min(b.x1, x)), Math.max(b.z0, Math.min(b.z1, z))];
    // One that is cracked already is worth going further for.
    const gap = Math.hypot(px - x, pz - z) - tower.stage * 40;
    if (gap < bestGap) [best, bestGap] = [{ x: px, y: 0, z: pz, tower }, gap];
  }
  return best ?? forage(brain, world);
}

const WAYS = { ride, forage, roof, shore, wreck };

/** Heavy blows at a wall, and whatever it is carrying as well. Returns false until it is close enough. */
function demolish(brain, world, { x, z, tower }) {
  const { f, hands } = brain;
  const { body: b } = f;
  if (tower.phase !== 'stand') {
    brain.mood.goal = null;
    return true;
  }
  const gap = Math.hypot(x - b.x, z - b.z);
  if (gap > 16 || b.y > 5 || f.climb.active) return false;
  if (f.form === CAR) {
    if (gap > 9) return false;
    if (world.time > brain.flipAfter) tap(hands, 'transform');
    brain.flipAfter = Math.max(brain.flipAfter, world.time + 0.7);
    brain.footSince = world.time;
    return true;
  }
  const yaw = yawOf(tower.middle.x - b.x, tower.middle.z - b.z);
  const at = gap > 0.5 ? yawOf(x - b.x, z - b.z) : yaw;
  hands.cmd.aimYaw = at;
  // Not so close that it starts climbing.
  if (gap > PUNCH) push(hands.cmd, at, 0.8);
  else if (gap < 1.6) push(hands.cmd, at + Math.PI, 0.5);
  if (gap < PUNCH && world.time > brain.nextKey && Math.abs(wrapAngle(at - f.yaw)) < 0.6 && !f.attack.move) {
    tap(hands, 'heavy');
    brain.nextKey = world.time + 0.5 + brain.level.react;
  }
  return true;
}

/** On its roof already: turns to look down at whoever is next. */
function lurk(brain, goal) {
  const { f, hands, target: t } = brain;
  const { body: b } = f;
  if (f.form === CAR || f.climb.active || Math.abs(b.y - goal.y) > 2.5) return false;
  if (Math.hypot(goal.x - b.x, goal.z - b.z) > 6) return false;
  hands.cmd.aimYaw = yawOf(t.body.x - b.x, t.body.z - b.z);
  hands.cmd.aimPitch = Math.atan2(t.body.y - b.y, Math.max(1, Math.hypot(t.body.x - b.x, t.body.z - b.z)));
  return true;
}

/** Returns a place to go, or null when it is busy doing something where it is. */
export function passTime(brain, world) {
  const { f, mood } = brain;
  const { goal } = mood;
  const { x, z } = f.body;
  const used = goal && (goal.wait > 0 || (goal.health && f.armor >= f.def.armor) || !safe(world, goal.x, goal.z));
  const there = goal && !goal.stay && !goal.tower && Math.hypot(goal.x - x, goal.z - z) < (goal.id ? PICKUP.reach * 0.6
    : ARRIVED);
  if (!goal || used || there || world.time - mood.goalAt > (goal.stay || goal.tower ? 30 : ROUND)) {
    mood.goal = WAYS[mood.nature.spare](brain, world);
    mood.goalAt = world.time;
  }
  const next = mood.goal;
  if (!next) return null;
  if (next.tower && demolish(brain, world, next)) return null;
  if (next.stay && lurk(brain, next)) return null;
  return next;
}
