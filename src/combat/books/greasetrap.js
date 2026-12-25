// Grease Trap: slow, long, and nobody asks him to repeat himself.
import { MOVES } from '../../config/moves.js';
import orderUp from '../moves/greasetrap/orderUp.js';
import { poundTwo, tenderize } from '../moves/greasetrap/tenderize.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 1.12, reach: 1.16, push: 1.12,
  names: { jab: 'Slap', cross: 'Other Slap', hook: 'Spatula', rushEnder: 'Wipe Down', straight: 'First Side',
    haymaker: 'Well Done', uppercut: 'Flip the Patty', guardBreak: 'Can Opener', groundSlam: 'Flatten',
    lunge: 'Knuckle Drag', sweep: 'Mop Up', airJab: 'Swat', airCross: 'Swat Back', spike: 'Dunk',
      fallingSlam: 'Drop Off',
    spinKick: 'Tray Spin', hoodSmash: 'Smash Burger', wallJab: 'Wall Pound', tearDown: 'Rip Down' },
  // The first of three has to leave them where the second can find them.
  moves: { straight: { ...MOVES.straight, knock: [12, 2], chain: 0.3 } },
}, [poundTwo, tenderize, orderUp]);
