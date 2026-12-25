// Hold L: head down, both shoulder tyres up to speed, and forward.
import { biting } from '../bites.js';

export default biting({ id: 'tire_grinder', input: 'K', label: 'Tire Grinder', kind: '', startup: 0.12, active: 1.05,
  beat: 0.15, recovery: 0.24, chain: 0.1, damage: 2, reach: 2, radius: 2.4, knock: [4, 0], stop: 0.02, whileHeld: true,
  walk: 8,
  onActive(f) {
    const { attack: a, body: b } = f;
    if (!b.grounded) return;
    b.vx = a.dirX * this.walk;
    b.vz = a.dirZ * this.walk;
  } });
