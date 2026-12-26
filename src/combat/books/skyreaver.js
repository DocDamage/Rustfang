// Skyreaver: a long spear, a longer opinion of it, and nothing much to say once somebody has got past the point.
import { MOVES } from '../../config/moves.js';
import { thrusterPunch, wingScythe } from '../moves/skyreaver/blades.js';
import { aerialBarrage, gravityDrop, targetLock } from '../moves/skyreaver/sky.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 1.02, reach: 1.16, push: 1.05,
  names: { jab: 'Beak', cross: 'Pinion', hook: 'Backhand Feather', rushEnder: 'Shown the Door', straight: 'Long Point',
    haymaker: 'Mach One', uppercut: 'Updraft', guardBreak: 'Wind Shear', groundSlam: 'Downdraft', lunge: 'Low Pass',
    sweep: 'Crop Duster', airJab: 'Peck', airCross: 'Clip', spike: 'Loss of Lift', fallingSlam: 'Stoop',
    spinKick: 'Barrel Roll', hoodSmash: 'Birdstrike', wallJab: 'Window Tap', tearDown: 'Cleared to Land' },
  // Has to leave them close enough for the wing.
  moves: { airJab: { still: true },
    straight: { ...MOVES.straight, knock: [10, 2], startup: 0.19, chain: 0.3 } },
}, [wingScythe, thrusterPunch, targetLock, aerialBarrage, gravityDrop]);
