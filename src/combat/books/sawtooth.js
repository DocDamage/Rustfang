// Sawtooth: everything a fifth quicker than anybody else, a little longer, and it hardly pushes at all.
import paperShredder from '../moves/sawtooth/paperShredder.js';
import shred from '../moves/sawtooth/shred.js';
import skipRope from '../moves/sawtooth/skipRope.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 0.84, reach: 1.1, push: 0.85,
  names: { jab: 'Prick', cross: 'Slash', hook: 'Backslash', rushEnder: 'Table Saw', straight: 'Lunge',
    haymaker: 'Ripcut', uppercut: 'Kickback', guardBreak: 'Chop', groundSlam: 'Trench', lunge: 'Flèche',
    sweep: 'Low Pass', airJab: 'Air Slash', airCross: 'Air Backslash', spike: 'Guillotine Wheel',
    fallingSlam: 'Drill Press',
    spinKick: 'Wheel Kick', hoodSmash: 'Pinned and Sawn', wallJab: 'Wall Slash', tearDown: 'Cut Loose' },
  // Four quick cuts still push, but not so far that a fifth cannot follow.
  moves: { rushEnder: { knock: [23, 4], startup: 0.1, active: 0.12, chain: 0.2, stop: 0.07 } },
}, [shred, paperShredder, skipRope]);
