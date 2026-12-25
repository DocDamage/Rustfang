// Hold L: round one way, round the other, a cut from each arm every time. Four turns, and then he has made his point.
import { biting } from '../bites.js';

const TURNS = 4;
const idOf = (i) => (i ? `blade_waltz_${i + 1}` : 'blade_waltz');

const turn = (i) => biting({ id: idOf(i), input: i ? `K${i + 1}` : 'K', label: 'Blade Waltz', kind: '',
  startup: i ? 0.05 : 0.09, active: 0.26, beat: 0.13, recovery: i < TURNS - 1 ? 0.12 : 0.28, chain: 0.3, damage: 3,
  reach: 1, radius: 3.1, knock: [2, 0], stop: 0.02, walk: 8, ...(i < TURNS - 1 && { keepsInto: idOf(i + 1) }),
  onActive(f) {
    const { attack: a, body: b } = f;
    if (!b.grounded) return;
    b.vx = a.dirX * this.walk;
    b.vz = a.dirZ * this.walk;
  } });

export const bladeWaltz = Array.from({ length: TURNS }, (_, i) => turn(i));
