// Napalm: a can of fuel that splashes into a burning pool. Fire sticks to whoever touches it.
import { ARMS, WEAPONS } from '../config/weapons.js';
import { gapTo } from '../combat/hits.js';
import { wound } from '../combat/victim.js';
import { scar } from '../city/scars.js';
import { footingAt } from '../physics/queries.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };
const { burn, damage, pool } = WEAPONS.napalm;

export const createFires = () => Array.from({ length: ARMS.fires }, () => ({
  life: 0, x: 0, y: 0, z: 0, by: null,
  lit: [], // everyone this fire has set alight: once each, so one can never burns anyone for more than its damage
}));

function light(t, fire, world) {
  if (t.isDummy || fire.lit.includes(t)) return;
  fire.lit.push(t);
  if (t.arms.burn <= 0) world.events.emit('ablaze', t);
  t.arms.burn = burn;
  t.arms.burnBy = fire.by;
}

/** A burning pool on whatever is under a point. */
export function lightFire(world, x, y, z, by) {
  const fire = world.fires.find((f) => f.life <= 0) ?? world.fires[0];
  Object.assign(fire, { life: burn, x, y: footingAt(world.colliders, x, z, y, 0.5, 0.3, 0, ground).y, z, by });
  fire.lit.length = 0;
  return fire;
}

export function spill(s, target, world) {
  s.life = 0;
  const fire = lightFire(world, s.x, s.y, s.z, s.by);
  if (target) light(target, fire, world);
  scar(world, s.x, s.y, s.z, 2, s.gear.wall, s.by);
  world.events.emit('blast', { x: s.x, y: s.y, z: s.z, size: s.gear.blast, id: 'napalm', by: s.by });
}

export function tickFires(dt, world) {
  for (const fire of world.fires) {
    if (fire.life <= 0) continue;
    fire.life -= dt;
    for (const t of world.targets) {
      if (t === fire.by || !t.canBeHit() || Math.abs(t.body.y - fire.y) > 2.5) continue;
      if (gapTo(t, fire.x, t.body.y, fire.z) > pool) continue;
      if (t.isDummy) t.takeHit({ from: fire.by, damage: (damage / burn) * dt, vx: 0, vy: 0, vz: 0, heavy: false,
        stop: 0, time: world.time, soft: true });
      else if (world.time >= t.evade.safe) light(t, fire, world);
    }
  }
}

/** The fire a fighter is carrying around. */
export function tickBurning(f, dt, world) {
  const a = f.arms;
  if (a.burn <= 0) return;
  a.burn -= dt;
  wound(f, (damage / burn) * dt, a.burnBy, world);
}
