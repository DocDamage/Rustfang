// H L L: and back from the right.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'chainBack', input: 'HLL', label: 'Other End', kind: '', startup: 0.12, active: 0.08,
  recovery: 0.22,
  chain: 0.16, damage: COMBAT.light, reach: 3, radius: 2.7, knock: [7, 0], stop: 0.06 };
