// H L: the chain comes off his arm and goes round once, from the left.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'chainWhip', input: 'HL', label: 'Loose End', kind: '', startup: 0.12, active: 0.08, recovery: 0.2,
  chain: 0.16, damage: COMBAT.light, reach: 3, radius: 2.7, knock: [9, 0], stop: 0.06 };
