// Gallows: a short arm to find them with and a very long one to hit them with.
import { MOVES } from '../../config/moves.js';
import chainBack from '../moves/gallows/chainBack.js';
import chainGang from '../moves/gallows/chainGang.js';
import chainWhip from '../moves/gallows/chainWhip.js';
import repossession from '../moves/gallows/repossession.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 1.1, reach: 1.12, push: 1.15,
  names: { jab: 'Door Knock', cross: 'Door Slam', hook: 'Tow Bar', rushEnder: 'Hazard Lights', straight: 'Boom Out',
    haymaker: 'Full Extension', uppercut: 'Hoist', guardBreak: 'Pry Bar', groundSlam: 'Drop Load',
    lunge: 'Double Parked', sweep: 'Low Loader', airJab: 'Hook', airCross: 'Line', spike: 'Sinker',
    fallingSlam: 'Dead Weight', spinKick: 'Swinging Door', hoodSmash: 'Write-Off', wallJab: 'Bracket',
    tearDown: 'Condemned' },
  moves: { groundSlam: { ...MOVES.groundSlam, holdInto: 'repossession' } },
}, [repossession, chainWhip, chainBack, chainGang]);
