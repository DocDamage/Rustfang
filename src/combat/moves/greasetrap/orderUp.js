// L H, jump, H: guard broken, up he goes, and they are plated from above.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'orderUp', input: 'LHJH', label: 'Order Up', kind: 'spike', startup: 0.2, active: 0.14,
  recovery: 0.34, chain: 0.44, damage: COMBAT.heavy + 4, reach: 1.8, radius: 3.8, knock: [10, -30], stop: 0.22,
  heavy: true, hover: true,
  onStart(f, world) {
    // Gets there: he is not built for jumping after people.
    const { target: t } = f.attack;
    if (!t?.canBeHit()) return;
    const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
    const gap = Math.hypot(dx, dz) || 1;
    const speed = Math.min(26, Math.max(0, gap - 1.6) / 0.2);
    Object.assign(f.body, { vx: (dx / gap) * speed, vz: (dz / gap) * speed });
    world.events.emit('orderUp', f);
  } };
