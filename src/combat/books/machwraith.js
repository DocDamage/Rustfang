import { makeBook } from './shared.js';
import { exhaustSweep, jetFist, kick, sonicDash } from '../moves/machwraith/jets.js';
import skyhook from '../moves/machwraith/skyhook.js';

export default makeBook({
  pace: 0.91, reach: 1.03, push: 0.94,
  names: { jab: 'Ignition', cross: 'Second Gear', hook: 'Overtake', rushEnder: 'Photo Finish', straight: 'Downshift',
    uppercut: 'Lift Off', airJab: 'Cockpit Tap', airCross: 'Slipstream', spike: 'Flame Out' },
  moves: { straight: { knock: [4, 0] } },
}, [jetFist, kick, exhaustSweep, sonicDash, skyhook]);
