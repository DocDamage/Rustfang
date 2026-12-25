// Hold L: both brushes, pushed into somebody for as long as he feels like it.
import { biting } from '../bites.js';

export default biting({ id: 'grind', input: 'K', label: 'Rinse Cycle', kind: '', startup: 0.08, active: 1.1, beat: 0.14,
  recovery: 0.18, chain: 0.08, damage: 2, reach: 2, radius: 2.3, knock: [1, 0], stop: 0.02, whileHeld: true });
