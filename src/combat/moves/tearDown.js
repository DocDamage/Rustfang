// On a wall, H: rips the target off its perch and throws it at the street.
import { MOVES } from '../../config/moves.js';

export default { id: 'tearDown', input: 'wH', label: 'Tear Down', kind: 'spike', ...MOVES.tearDown };
