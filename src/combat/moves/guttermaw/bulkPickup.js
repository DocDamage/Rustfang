// L L H H: they went up. He would like them back.
import { COMBAT } from '../../../config/combat.js';

const PULL = 30;

export default { id: 'bulkPickup', input: 'LLHH', label: 'Bulk Pickup', kind: 'spike', startup: 0.26, active: 0.12,
  recovery: 0.34, chain: 0.42, damage: COMBAT.heavy + 1, reach: 2, radius: 3.6, knock: [8, -32], stop: 0.18,
    heavy: true,
  still: true,
  onStart(f, world) {
    const { target: t } = f.attack;
    if (!t || !t.canBeHit()) return;
    const { body: b } = f;
    const [x, y, z] = [b.x + f.attack.dirX * 2 - t.body.x, b.y + 2.2 - t.body.y, b.z + f.attack.dirZ * 2 - t.body.z];
    const gap = Math.hypot(x, y, z) || 1;
    const pull = Math.min(PULL, gap / 0.24);
    Object.assign(t.body, { vx: (x / gap) * pull, vy: Math.max(4, (y / gap) * pull + 7), vz: (z / gap) * pull });
    world.events.emit('inhale', { by: f, target: t });
  } };
