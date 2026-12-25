// Guttermaw: short arms, but they go round.
import { MOVES } from '../../config/moves.js';
import bulkPickup from '../moves/guttermaw/bulkPickup.js';
import garbageDisposal from '../moves/guttermaw/garbageDisposal.js';
import grind from '../moves/guttermaw/grind.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 1.02, reach: 1.02, push: 0.95,
  names: { jab: 'Left Brush', cross: 'Right Brush', hook: 'Scrub', rushEnder: 'Kerb Crawl', straight: 'Snap',
    haymaker: 'Full Suction', uppercut: 'Bin Day', guardBreak: 'Lid Off', groundSlam: 'Compactor', lunge: 'Slurp',
    sweep: 'Gutter Ball', airJab: 'Flick', airCross: 'Wipe', spike: 'Down the Drain', fallingSlam: 'Fly Tip',
    spinKick: 'Spin Dry', hoodSmash: 'Can Opener', wallJab: 'Wall Wash', tearDown: 'Strip Out' },
  moves: { jab: { ...MOVES.jab, keepsInto: 'grind' } },
}, [grind, garbageDisposal, bulkPickup]);
