import { COMBAT } from '../../../config/combat.js';
import { clutch } from '../../clutch.js';
import { heldFoe } from '../../grip.js';
import { deliver, gapTo } from '../../hits.js';
import { setFree } from '../../held.js';
import { untie } from '../../tie.js';

export default { id: 'skyhook', input: 'HL', label: 'Skyhook', kind: 'launch', startup: 0.2, active: 0.65,
  recovery: 0.3, chain: 1, damage: COMBAT.heavy + 2, reach: 1.9, radius: 2.3, knock: [18, 23], stop: 0.14,
  heavy: true, hover: true, ownHits: true, lift: 12,
  onStrike(f, world) {
    const { attack: a, body: b } = f;
    const t = a.target;
    if (t?.canBeHit() && t.body.grounded && !t.tie.kind && t.grab.safe <= world.time
      && gapTo(t, b.x + a.dirX * this.reach, b.y + 1.4, b.z + a.dirZ * this.reach) <= this.radius
      && clutch(f, t, this.active + 0.2, world)) {
      Object.assign(b, { grounded: false, vy: this.lift });
    } else a.time = this.startup + this.active;
  },
  onActive(f, world) {
    const t = heldFoe(f);
    if (!t || f.attack.time < this.startup + this.active) return;
    untie(f);
    setFree(f, t, this.reach, world);
    deliver(world, f, t, this, f.attack.dirX, f.attack.dirZ);
  },
};
