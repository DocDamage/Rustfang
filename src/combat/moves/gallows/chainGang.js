// H L L H: the hook on the end of all that chain, overarm, at everybody.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'chainGang', input: 'HLLH', label: 'Chain Gang', kind: 'knock', startup: 0.22, active: 0.12,
  recovery: 0.36, chain: 0.42, damage: COMBAT.heavy + 1, reach: 3, radius: 4.4, knock: [42, 15], stop: 0.18,
  heavy: true };
