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
import { nightly } from '../../config/nightmares.js';

function shootPassenger(f, spec, from, way, send) {
  send('body', from, { vx: way.x * spec.speed, vy: way.y * spec.speed + 1, vz: way.z * spec.speed },
    { target: way.target });
}

export const LAUNCHERS = {
  ...nightly(() => ({ shoot: shootPassenger })),
  'punchline': { shoot: shootPassenger },
  'highwire': { shoot: shootPassenger },
  'till': { shoot: shootPassenger },
  'earthmover': { shoot: shootPassenger },
  'railreaper': { shoot: shootPassenger },
  'frostbite': { shoot: shootPassenger },
  'backdraft': { shoot: shootPassenger },
  'skyhook': { shoot: shootPassenger },
  'undertow': { shoot: shootPassenger },
  'lowblow': { shoot: shootPassenger },
  'graveworm': { shoot: shootPassenger },
  'iron-tithe': { shoot: shootPassenger },
  'prismwrit': { shoot: shootPassenger },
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
