// L L L L L H: Sawtooth's signature. In at the hip, out through the shoulder.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'paperShredder', input: 'LLLLLH', label: 'Paper Shredder', kind: 'knock', startup: 0.12,
  active: 0.1, recovery: 0.3, chain: 0.34, damage: COMBAT.heavy, reach: 2.6, radius: 2.4, knock: [34, 18],
  stop: 0.18, heavy: true };
