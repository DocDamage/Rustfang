// H, wait, H: the scythe hangs over them just long enough to be read what it says on it.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'lastRites', input: 'H.H', label: 'Last Rites', kind: 'spike', startup: 0.3, active: 0.1,
  recovery: 0.36, chain: 0.4, damage: COMBAT.heavy + 5, reach: 3, radius: 2.8, knock: [12, -34], stop: 0.2,
  heavy: true };
