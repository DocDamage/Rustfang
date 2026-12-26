import { makeBook } from './shared.js';
import { artilleryFist, bunkerBuster, ironWall, tankTread } from '../moves/warbringer/siege.js';
import shellGrab from '../moves/warbringer/shellGrab.js';

export default makeBook({
  pace: 1.1, reach: 1.17, push: 1.16,
  names: { jab: 'Orders', cross: 'Discipline', hook: 'March', rushEnder: 'Dismissed', straight: 'Line Up',
    haymaker: 'High Explosive', uppercut: 'Launch Orders', guardBreak: 'Breach', groundSlam: 'Scorched Earth',
    lunge: 'Advance', sweep: 'Clear the Deck', airJab: 'Flak', airCross: 'Airburst', spike: 'Bombardment',
    fallingSlam: 'Airdrop', spinKick: 'About Face', hoodSmash: 'Armored Column', wallJab: 'Mortar', tearDown: 'Siege' },
  moves: { jab: { keepsInto: 'iron_wall' }, straight: { knock: [7, 1] }, guardBreak: { knock: [2, 0] } },
}, [artilleryFist, bunkerBuster, ironWall, tankTread, shellGrab]);
