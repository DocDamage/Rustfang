// Drift, FLIP: the tail swipe carries into a spinning kick.
import { MOVES } from '../../config/moves.js';

export default { id: 'spinKick', input: 'FK', label: 'Tail Swipe Kick', kind: 'knock', ...MOVES.spinKick, spin: true };
