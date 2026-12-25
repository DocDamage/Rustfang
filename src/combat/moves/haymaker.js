// Hold H, release: the charged blow. More charge, more damage.
import { COMBAT } from '../../config/combat.js';
import { MOVES } from '../../config/moves.js';
import { lerp } from '../../core/maths.js';

export default {
  id: 'haymaker', input: 'CH', label: 'Haymaker', kind: 'knock', ...MOVES.haymaker,
  onStart(f) {
    f.attack.power = lerp(1, COMBAT.charged / COMBAT.heavy, f.attack.charge);
  },
};
