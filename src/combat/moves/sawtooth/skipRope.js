// AIR L, FLIP, L: over the top as a motorcycle, and back round as something with a blade on it, three times.
import { biting } from '../bites.js';

export default biting({ id: 'skipRope', input: 'aLFL', label: 'Skip Rope', kind: '', startup: 0.05, active: 0.42,
  beat: 0.13, recovery: 0.14, chain: 0.4, damage: 5, reach: 1.2, radius: 2.8, knock: [2, 9], stop: 0.03, hover: true });
