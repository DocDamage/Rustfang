// Supers: one for each form, sharing a single timer (`recharge` in fighters.js). They ignore the limit on combo
// damage.
// Hellblock's are here; everybody else's are in the kits folder.
import { COUPE_SUPERS } from './kits/blacktop.js';
import { TOW_SUPERS } from './kits/gallows.js';
import { TRUCK_SUPERS } from './kits/greasetrap.js';
import { SWEEPER_SUPERS } from './kits/guttermaw.js';
import { RONIN_SUPERS } from './kits/machwraith.js';
import { HEARSE_SUPERS } from './kits/pallbearer.js';
import { SAW_SUPERS } from './kits/sawtooth.js';
import { SKY_SUPERS } from './kits/skyreaver.js';
import { DRIFT_SUPERS } from './kits/skidrift.js';
import { HAULER_SUPERS } from './kits/tombhaul.js';
import { SIEGE_SUPERS } from './kits/warbringer.js';

import { TOUR_SUPERS } from './tour-moves.js';

export const SUPERS = {
  ...TOUR_SUPERS,
  ...SAW_SUPERS,
  ...HEARSE_SUPERS,
  ...TOW_SUPERS,
  ...SWEEPER_SUPERS,
  ...TRUCK_SUPERS,
  ...HAULER_SUPERS,
  ...DRIFT_SUPERS,
  ...SKY_SUPERS,
  ...COUPE_SUPERS,
  ...RONIN_SUPERS,
  ...SIEGE_SUPERS,
  nitro: {
    name: 'Hellfire Nitro', damage: 40, time: 1.15, speed: 74, turn: 1.7, seek: 55, reach: 1.2, radius: 3.1,
    knock: [58, 19], stop: 0.18, wall: 45, blast: 7,
  },
  rush: {
    name: 'Five-Piston Rush', seek: 17, jab: 5, last: 20, jabTime: 0.115, wind: 0.2, reach: 2.6, radius: 2.7,
    lunge: 62, close: 0.34, knock: [54, 17], stop: 0.2, wall: 35, blast: 6,
  },
};
