// Tombhaul: everything takes him a moment, and everybody else a good deal longer.
import { MOVES } from '../../config/moves.js';
import roadkill from '../moves/tombhaul/roadkill.js';
import { bigFinish, coffinCrusher, earthquakeStomp } from '../moves/tombhaul/slams.js';
import tireGrinder from '../moves/tombhaul/tireGrinder.js';
import { makeBook } from './shared.js';

export default makeBook({
  pace: 1.05, reach: 1.12, push: 1.18,
  names: { jab: 'Left Piston', cross: 'Right Piston', hook: 'Tire Club', rushEnder: 'Shoulder Freight',
    straight: 'Head Stone', haymaker: 'Wide Load', uppercut: 'Exhumation', guardBreak: 'Knock on Wood',
    groundSlam: 'Fresh Dirt', lunge: 'Tailgate', sweep: 'Donut', airJab: 'Swipe', airCross: 'Other Swipe',
    spike: 'Pile Driver', fallingSlam: 'Full Drop', spinKick: 'Burnout', hoodSmash: 'Paid Respects',
    wallJab: 'Brickwork', tearDown: 'Landslide' },
  moves: { jab: { ...MOVES.jab, startup: 0.09, keepsInto: 'tire_grinder' },
    // Has to leave them where the next one can find them.
    straight: { ...MOVES.straight, knock: [11, 2], startup: 0.2, chain: 0.32 },
    groundSlam: { ...MOVES.groundSlam, startup: 0.24, holdInto: 'big_finish' } },
}, [coffinCrusher, earthquakeStomp, bigFinish, roadkill, tireGrinder]);
