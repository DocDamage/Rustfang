// Explosions: the full blow for whoever was hit, a share for everyone else close by, and marks on the buildings.
import { blowMines } from './field-mines.js';
import { ARMS } from '../config/weapons.js';
import { deliver, gapTo } from '../combat/hits.js';
import { castSegment } from '../physics/queries.js';
import { scar } from '../city/scars.js';

const spec = { damage: 0, knock: [0, 0], stop: 0, shot: true, heavy: false, kind: 'blast' };

function hurl(world, shot, target, share, contact) {
  const { gear } = shot;
  const b = target.body;
  const dx = b.x - shot.x + shot.vx * 0.02;
  const dz = b.z - shot.z + shot.vz * 0.02;
  const gap = Math.hypot(dx, dz) || 1;
  spec.damage = gear.damage * share;
  spec.knock[0] = gear.knock[0] * share;
  spec.knock[1] = gear.knock[1] * share;
  spec.stop = gear.stop;
  spec.heavy = gear.knock[1] > 6 && share > 0.8;
  return deliver(world, shot.by, target, spec, dx / gap, dz / gap, 1, contact);
}

/** Sets a shot off where it is. `direct` is whoever it flew into, who has already been asked about shields. */
export function explode(shot, direct, world) {
  const { gear, by } = shot;
  shot.life = 0;
  blowMines(world, by, shot.x, shot.y, shot.z, gear.blast);
  if (direct) hurl(world, shot, direct, 1, world.armorRays?.has(direct) ? shot : undefined);
  for (const t of world.targets) {
    if (t === direct || t === by || !t.canBeHit()) continue;
    const gap = gapTo(t, shot.x, shot.y, shot.z);
    if (gap > gear.blast) continue;
    const { body: b } = t;
    if (castSegment(world.colliders, shot.x, shot.y + 0.4, shot.z, b.x, b.y + 1.6, b.z) < 0.95) continue;
    hurl(world, shot, t, ARMS.splash * (1 - (gap / gear.blast) * 0.5));
  }
  scar(world, shot.x, shot.y, shot.z, gear.blast * 0.55, gear.wall, by);
  world.events.emit('blast', { x: shot.x, y: shot.y, z: shot.z, size: gear.blast, id: gear.id, by });
}
