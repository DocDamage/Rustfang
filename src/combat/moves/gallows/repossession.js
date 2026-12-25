// L H, hold H: the hook goes out, and they come back with it, over his head and onto theirs.
import { COMBAT } from '../../../config/combat.js';
import { castLine } from '../../../traversal/line.js';
import { seekTarget } from '../../targeting.js';

const RANGE = 15;
const PULL = 44;

export default { id: 'repossession', input: 'LHCH', label: 'Repossession', kind: 'knock', startup: 0.24, active: 0.1,
  recovery: 0.36, chain: 0.4, damage: COMBAT.heavy + 4, reach: 2.6, radius: 3.4, knock: [-26, 21], stop: 0.2,
  heavy: true, still: true,
  onStart(f, world) {
    const { body: b } = f;
    const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), RANGE);
    const [x, y, z] = t ? [t.body.x, t.body.y + 2, t.body.z]
      : [b.x + Math.sin(f.yaw) * 12, b.y + 2, b.z + Math.cos(f.yaw) * 12];
    castLine(f, x, y, z, world, 0.2);
    world.events.emit('hookOut', f);
    if (!t || (!t.isDummy && world.time < t.evade.safe)) return;
    const [dx, dz] = [b.x - t.body.x, b.z - t.body.z];
    const gap = Math.hypot(dx, dz) || 1;
    const pull = Math.max(0, Math.min(PULL, (gap - 2.8) / 0.2));
    Object.assign(t.body, { vx: (dx / gap) * pull, vz: (dz / gap) * pull });
  } };
