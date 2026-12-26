// Skidrift: the quickest hands in the city, attached to the least patience. Little of it hurts by itself.
import { MOVES } from '../../config/moves.js';
import afterimage from '../moves/skidrift/afterimage.js';
import { bladeWaltz } from '../moves/skidrift/bladeWaltz.js';
import crosscut from '../moves/skidrift/crosscut.js';
import skidriftKick from '../moves/skidrift/skidriftKick.js';
import wheelGuard from '../moves/skidrift/wheelGuard.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 0.86, reach: 1.12, push: 0.88,
  names: { jab: 'Tap', cross: 'Tap Tap', hook: 'Hello?', rushEnder: 'Scissors', straight: 'Overtake',
    haymaker: 'Full Throttle', uppercut: 'Wheelie', guardBreak: 'Horn Button', groundSlam: 'Kick Stand',
    lunge: 'Tailgating', sweep: 'Hairpin', airJab: 'Air Tap', airCross: 'Air Tap Tap', spike: 'Dismount',
    fallingSlam: 'Parking Badly', spinKick: 'Tail Out', hoodSmash: 'Bug on the Screen', wallJab: 'Wall Tap',
    tearDown: 'Skidrift Kick' },
  // Leaves them where the second pair of blades can find them.
  moves: { jab: { ...MOVES.jab, startup: 0.06, keepsInto: 'blade_waltz' },
    straight: { ...MOVES.straight, knock: [9, 2], startup: 0.14, chain: 0.24 } },
}, [...bladeWaltz, crosscut, wheelGuard, skidriftKick, afterimage]);
