// Hold L, H: into the mouth, once round, and out again across the street.
import { COMBAT } from '../../../config/combat.js';

export default { id: 'garbageDisposal', input: 'KH', label: 'Garbage Disposal', kind: 'knock', startup: 0.2,
  active: 0.1,
  recovery: 0.34, chain: 0.4, damage: COMBAT.heavy + 3, reach: 2.2, radius: 2.8, knock: [48, 16], stop: 0.2,
  heavy: true };
