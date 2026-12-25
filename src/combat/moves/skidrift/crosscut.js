// H H: one blade down from the left, one from the right. The first holds them still for the second.
import { COMBAT } from '../../../config/combat.js';
import { strikeSphere } from '../../hits.js';

const FIRST = { damage: 6, knock: [1, 0], stop: 0.05, heavy: false, kind: '' };
const BETWEEN = 0.1; // seconds

export default { id: 'crosscut', input: 'HH', label: 'Crosscut', kind: 'knock', startup: 0.15, active: 0.2,
  recovery: 0.27, chain: 0.4, damage: COMBAT.heavy - 1, reach: 2.4, radius: 2.3, knock: [24, 8], stop: 0.12,
  heavy: true, ownHits: true,
  onStart(f) { f.attack.cuts = 0; },
  onActive(f) {
    const { attack: a } = f;
    if (a.cuts < 2 && a.time >= this.startup + a.cuts * BETWEEN) a.landed = false; // the next one is due
  },
  onStrike(f, world) {
    const { attack: a, body: b } = f;
    a.cuts += 1;
    a.hits = [];
    strikeSphere(world, f, a.hits, a.cuts === 1 ? FIRST : this, b.x + a.dirX * this.reach, b.y + 2.2,
      b.z + a.dirZ * this.reach, this.radius);
  } };
