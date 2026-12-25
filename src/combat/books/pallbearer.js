// Pallbearer: nobody reaches further, and nobody takes longer about it.
import behindYou from '../moves/pallbearer/behindYou.js';
import lastRites from '../moves/pallbearer/lastRites.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 1.08, reach: 1.22, push: 1.05,
  names: { jab: 'Bony Finger', cross: 'Ferrule', hook: 'Shroud Slap', rushEnder: 'Mow the Lawn', straight: 'Reach',
    haymaker: 'Harvest', uppercut: 'Exhume', guardBreak: 'Knock Knock', groundSlam: 'Break Ground',
    lunge: 'Draught', sweep: 'Low Mist', airJab: 'Crow Peck', airCross: 'Crow Wing', spike: 'Six Feet Under',
    fallingSlam: 'Lowered In', spinKick: 'Cloak Turn', hoodSmash: 'Nailed Down', wallJab: 'Scrape',
    tearDown: 'Pulled Under' },
}, [lastRites, behindYou]);
