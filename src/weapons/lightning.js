// Lightning: strikes at once, within 25 metres, straight through shields.
import { WEAPONS } from '../config/weapons.js';
import { deliver } from '../combat/hits.js';
import { chestOf } from './aim.js';

const gear = WEAPONS.lightning;
const spec = { damage: gear.damage, knock: gear.knock, stop: gear.stop, shot: true, pierce: true, kind: 'shock' };

/** Returns false when nobody is close enough, and then nothing is spent. */
export function zap(f, from, aim, world) {
  const { target: t } = aim;
  if (!t) return false;
  world.events.emit('zap', { by: f, target: t, x0: from.x, y0: from.y, z0: from.z, x: t.body.x, y: chestOf(t),
    z: t.body.z });
  deliver(world, f, t, spec, aim.x, aim.z);
  return true;
}
