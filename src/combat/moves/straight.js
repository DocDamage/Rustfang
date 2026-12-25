// H: a rocket-assisted straight. Holding the button keeps winding it up.
import { MOVES } from '../../config/moves.js';

export default { id: 'straight', input: 'H', label: 'Rocket Straight', kind: 'knock', holdInto: 'haymaker',
  ...MOVES.straight };
