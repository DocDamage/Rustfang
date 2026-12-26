// How each car gets rid of its passengers. `shoot` is called with where to start, a unit direction and who it leads
// to.
import { shootCannon } from './cannon.js';
import { shootNonstop } from './nonstop.js';
import { shootHood } from './hood.js';
import { shootSkydiver } from './skydiver.js';
import { shootSling } from './sling.js';
import { shootSnack } from './snack.js';
import { shootTomb } from './tomb.js';
import { shootWarbringer } from './conscript.js';
import { shootBlacktop } from './spitfire.js';
import { shootRoundTrip } from './roundtrip.js';
import { shootTyre } from './tyre.js';

export const LAUNCHERS = {
  hellblock: { shoot: shootHood },
  sawtooth: { shoot: shootSling },
  pallbearer: { shoot: shootTomb },
  gallows: { whirls: true },
  guttermaw: { shoot: shootCannon, auto: true },
  greasetrap: { shoot: shootSnack },
  machwraith: { shoot: shootNonstop },
  tombhaul: { shoot: shootTyre },
  skidrift: { shoot: shootRoundTrip },
  skyreaver: { shoot: shootSkydiver },
  blacktop: { shoot: shootBlacktop },
  warbringer: { shoot: shootWarbringer },
};
