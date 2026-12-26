// The Rage meter, and the ultimate each form spends it on. One ultimate can never do a target more than `most`, or
// `share` of its full armor if that is less. Everything below is a share of that limit. `warn` says what is shouted at
// whoever it is about to hit, and what kind of danger it is (see ai/dread.js).
// Hellblock's two are here; everybody else's are in the kits folder.
import { COUPE_ULTS } from './kits/blacktop.js';
import { TOW_ULTS } from './kits/gallows.js';
import { TRUCK_ULTS } from './kits/greasetrap.js';
import { SWEEPER_ULTS } from './kits/guttermaw.js';
import { RONIN_ULTS } from './kits/machwraith.js';
import { HEARSE_ULTS } from './kits/pallbearer.js';
import { SAW_ULTS } from './kits/sawtooth.js';
import { SKY_ULTS } from './kits/skyreaver.js';
import { DRIFT_ULTS } from './kits/skidrift.js';
import { HAULER_ULTS } from './kits/tombhaul.js';
import { SIEGE_ULTS } from './kits/warbringer.js';

export const RAGE = {
  full: 100,
  dealt: 1, // for each point of damage done
  taken: 0.5, // and for each suffered
  perfect: 5, // a perfectly timed flip
  clash: 10, // winning a clash
  practice: 9, // a second, while there is no match
  kept: 50, // left over when the wind-up is broken off
};

import { TOUR_ULTS } from './tour-moves.js';

export const ULTIMATES = {
  ...TOUR_ULTS,
  wind: 0.5, // seconds of warning before any of them
  most: 60,
  share: 0.6,
  ...SAW_ULTS,
  ...HEARSE_ULTS,
  ...TOW_ULTS,
  ...SWEEPER_ULTS,
  ...TRUCK_ULTS,
  ...HAULER_ULTS,
  ...DRIFT_ULTS,
  ...SKY_ULTS,
  ...COUPE_ULTS,
  ...RONIN_ULTS,
  ...SIEGE_ULTS,
  wheels: {
    name: 'Hell on Wheels', warn: { text: 'COMET! MOVE!', lane: 60 },
    seek: 70, time: 2.6, pace: 2, // times top speed
    slow: 0.4, stuck: 0.08, // held below this share of its speed for this long, it goes off
    steer: 1.7, home: 1.3, // radians a second: from the stick, and by itself toward its target
    reach: 1.4, radius: 3.4, hit: 0.5, knock: [44, 17], stop: 0.12,
    blast: 13, burst: 0.5, burstKnock: [36, 22], wall: 170,
  },
  round: {
    name: 'Final Round', warn: { text: 'GET OUT OF THE RING!', reach: 7.5, spot: true },
    seek: 26, ahead: 7, // where the ring goes when there is nobody to put in it
    ring: 6.5, high: 5, punches: 12, jab: 0.05, jabTime: 0.075, close: 0.1, apart: 2.3,
    upper: 0.4, up: 62, out: 5, stop: 0.2, leap: 30, miss: 0.3,
    blast: 11, wall: 120, bystanders: 10,
  },
};
