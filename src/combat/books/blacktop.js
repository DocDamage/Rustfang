// Blacktop: short, exact, and mostly in answer to something.
import { MOVES } from '../../config/moves.js';
import { counterpunch, lowBlow } from '../moves/blacktop/answers.js';
import { doubleBarrel, engineBlock, hotExhaust } from '../moves/blacktop/barrels.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 0.97, reach: 0.96, push: 0.95,
  names: { jab: 'Lead Left', cross: 'Right Behind It', hook: 'Short Left', rushEnder: 'Move Along',
    straight: 'Straight Answer', haymaker: 'Closing Argument', uppercut: 'Chin Check', guardBreak: 'Knock First',
    groundSlam: 'Fresh Tarmac', lunge: 'Curb Cut', sweep: 'Gutter Ball', airJab: 'Passing Lane',
    airCross: 'Oncoming', spike: 'Pothole', fallingSlam: 'Road Closed', spinKick: 'Drift Exit',
    hoodSmash: 'Paint Job', wallJab: 'Curb Check', tearDown: 'No Parking' },
  moves: { jab: { ...MOVES.jab, startup: 0.06, keepsInto: 'hot_exhaust' },
    // Leaves them within a chest's length of what comes next.
    straight: { ...MOVES.straight, knock: [8, 1], startup: 0.16 } },
}, [lowBlow, engineBlock, doubleBarrel, counterpunch, hotExhaust]);
