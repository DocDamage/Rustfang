// Take the launched opponent by the collar. A burst escape breaks the same tie used by a normal grab.
import { COMBAT } from '../../../config/combat.js';
import { clutch } from '../../clutch.js';
import { heldFoe } from '../../grip.js';
import { deliver, gapTo } from '../../hits.js';
import { setFree } from '../../held.js';
import { untie } from '../../tie.js';

export default { id: 'shell_grab', input: 'LLHH', label: 'Shell Grab', kind: 'knock', startup: 0.22, active: 0.38,
  recovery: 0.4, chain: 1.06, damage: COMBAT.heavy, reach: 1.9, radius: 2.6, knock: [47, 16], stop: 0.15,
  heavy: true, hover: true, ownHits: true,
  onStrike(f, world) {
    const { body: b, attack: a } = f;
    const t = a.target;
    if (!t || !t.canBeHit() || t.tie?.kind || t.grab?.safe > world.time || !t.beHeld
      || gapTo(t, b.x + a.dirX * this.reach, b.y + 2.2, b.z + a.dirZ * this.reach) > this.radius
      || !clutch(f, t, this.active + 0.2, world)) a.time = this.startup + this.active;
  },
  onActive(f, world) {
    const t = heldFoe(f);
    const a = f.attack;
    if (!t || a.time < this.startup + this.active) return;
    untie(f);
    setFree(f, t, this.reach, world);
    deliver(world, f, t, { ...this, pierce: true }, a.dirX, a.dirZ);
  } };
