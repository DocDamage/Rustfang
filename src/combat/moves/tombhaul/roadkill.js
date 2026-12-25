// L L H H: they went up. He is waiting underneath with both hands out.
import { COMBAT } from '../../../config/combat.js';
import { scar } from '../../../city/scars.js';
import { clutch } from '../../clutch.js';
import { heldFoe } from '../../grip.js';
import { deliver, gapTo } from '../../hits.js';
import { setFree } from '../../held.js';
import { untie } from '../../tie.js';

const slammed = { damage: COMBAT.heavy + 4, knock: [8, 17], stop: 0.2, heavy: true, pierce: true, kind: 'spike',
  down: 0.7 };

export default { id: 'roadkill', input: 'LLHH', label: 'Roadkill', kind: 'spike', startup: 0.22, active: 0.62,
  recovery: 0.36, chain: 1.05, damage: COMBAT.heavy + 4, reach: 1.8, radius: 2.6, knock: [8, 17], stop: 0.2,
  heavy: true, hover: true, ownHits: true,
  onStrike(f, world) {
    const { body: b, attack: a } = f;
    const [x, z] = [b.x + a.dirX * this.reach, b.z + a.dirZ * this.reach];
    const near = world.targets.filter((t) => t !== f && t.canBeHit() && !t.tie?.kind
      && gapTo(t, x, b.y + 2.2, z) < this.radius).sort((p, q) => gapTo(p, x, b.y, z) - gapTo(q, x, b.y, z));
    if (near.length && clutch(f, near[0], this.active + 0.2, world)) return;
    a.time = this.startup + this.active; // nobody there
  },
  onActive(f, world) {
    const { attack: a, body: b } = f;
    const t = heldFoe(f);
    if (!t || a.time < this.startup + this.active) return;
    untie(f);
    setFree(f, t, 2.2, world);
    t.body.y = b.y + 0.3;
    deliver(world, f, t, slammed, a.dirX, a.dirZ);
    scar(world, t.body.x, b.y + 0.3, t.body.z, 2.2, 40, f);
    world.events.emit('quake', { by: f, x: t.body.x, y: b.y, z: t.body.z, reach: 3.4 });
  } };
