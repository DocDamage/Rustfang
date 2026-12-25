// H H H: one fist, the other fist, both.
import { COMBAT } from '../../../config/combat.js';

const shared = { damage: COMBAT.heavy, heavy: true, reach: 2.6, radius: 2.7 };

export const poundTwo = { id: 'poundTwo', input: 'HH', label: 'Second Side', kind: '', startup: 0.2, active: 0.1,
  recovery: 0.3, chain: 0.3, ...shared, knock: [9, 0], stop: 0.13 };

export const tenderize = { id: 'tenderize', input: 'HHH', label: 'Tenderize', kind: 'knock', startup: 0.3, active: 0.12,
  recovery: 0.4, chain: 0.5, ...shared, radius: 3.3, knock: [44, 18], stop: 0.22 };
