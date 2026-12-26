// Things to collect: a weapon that changes each time it returns, or armor somewhere exposed.
import { repairFrame } from '../combat/weight.js';
import { recovery } from '../combat/mending.js';
import { PICKUP } from '../config/pickups.js';
import { WEAPON_IDS } from '../config/weapons.js';
import { groundAt, spawnHeight } from '../physics/queries.js';
import { carry } from './arms.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

const topAt = (world, x, z, y) => groundAt(world.colliders, x, z, y, 0, 0.5, ground).y;

/** Spots marked on a city's plan as [x, z], on whatever is highest there, or [x, height, z] when it says how high. */
function citySpots(world) {
  const spot = (row, health) => (row.length > 2 ? { x: row[0], y: row[1], z: row[2], health }
    : { x: row[0], y: topAt(world, row[0], row[1], 200), z: row[1], health });
  const { plan } = world.place;
  return [...plan.health.map((row) => spot(row, true)), ...plan.weapons.map((row) => spot(row, false))];
}

/** Spots on open ground around the middle of an arena, unless it names its own as [x, z]. */
function arenaSpots(world) {
  const { pickups } = world.place;
  if (pickups) return pickups.map(([x, z], i) => ({
    x, y: spawnHeight(world.colliders, x, z), z, health: i % 3 === 0,
  }));
  const [near, far] = PICKUP.arenaRing;
  return Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + 0.2;
    const away = i % 2 ? far : near;
    const [x, z] = [Math.sin(angle) * away, Math.cos(angle) * away];
    return { x, y: topAt(world, x, z, 200), z, health: i % 3 === 0 };
  });
}

export function createPickups(world) {
  const spots = world.place.kind === 'city' ? citySpots(world) : arenaSpots(world);
  return spots.map(({ x, y, z, health = false }, i) => ({
    x, y, z, health, id: health ? 'health' : WEAPON_IDS[(i + world.rng.pick([0, 1, 2, 3])) % WEAPON_IDS.length],
    wait: 0, back: 0,
  }));
}

function take(p, f, world) {
  if (p.health) {
    if (f.armor >= f.def.armor && !f.loss.frame) return false;
    repairFrame(f);
    f.armor = Math.min(f.def.armor, f.armor + PICKUP.health * recovery(world));
  } else if (!carry(f, p.id)) return false;
  p.wait = p.health ? PICKUP.healthBack : PICKUP.weaponBack;
  world.events.emit('pickup', { by: f, id: p.id, x: p.x, y: p.y, z: p.z });
  return true;
}

export function tickPickups(dt, world) {
  for (const p of world.pickups) {
    if (p.wait > 0) {
      p.wait -= dt;
      if (p.wait > 0) continue;
      if (!p.health) p.id = world.rng.pick(WEAPON_IDS);
      p.back = world.time;
    }
    for (const f of world.fighters) {
      const b = f.body;
      if (world.encounter?.boss === f || !f.alive || Math.abs(b.y - p.y) > PICKUP.height) continue;
      if (Math.hypot(b.x - p.x, b.z - p.z) < PICKUP.reach && take(p, f, world)) break;
    }
  }
}
