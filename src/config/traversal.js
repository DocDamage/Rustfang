// Parkour everyone shares, and each fighter's signature way of getting about.
import { nightly } from './nightmares.js';

export const PARKOUR = {
  flipUp: 15.5, // lift from a mid-air flip
  flipSpeed: 20, // least speed a flip carries toward the stick
  flipTime: 0.5,
  holdForGear: 0.16, // hold jump this long in the air to bring the signature gear out
  floorGuard: 1.5, // presses this close to the floor wait for the landing instead
  rollDrop: 11, // landings at least this hard, moving at least this fast, become a roll
  rollSpeed: 9,
  rollTime: 0.42,
  slideMin: 8, // a slide ends below this speed
  slideStart: 27,
  slideDecel: 9,
  slideSteer: 2.6,
  slideHeight: 1.7, // low enough to pass under things a standing robot cannot
  wallRunSpeed: 25,
  wallRunMin: 12, // speed along a wall needed to start running on it
  wallRunTime: 1.9,
  wallRunLift: 7,
  wallRunSink: 8.5,
  wallRunKick: 13,
  ledgeFlip: 13, // climbing over a ledge faster than this turns into a flip
};

// climb: speed on walls. tears: takes some of the wall along. flips: mid-air flips per jump. dash: how the dash
// travels.
export const TRAVERSAL = {
  ...nightly((row) => row.way),
  'punchline': { gear: 'meatball', dash: 'rocket', climb: 0.98, flips: 1, label: 'Jack-in-the-Box' },
  'highwire': { gear: 'hook', dash: 'reel', climb: 1.36, flips: 2, label: 'Trapeze' },
  'till': { gear: 'skates', dash: 'rocket', climb: 0.93, flips: 1, label: 'Hop the Stile' },
  'earthmover': { gear: 'meatball', dash: 'slam', climb: 0.93, flips: 1, label: 'Bucket Vault' },
  'railreaper': { gear: 'skates', dash: 'rocket', climb: 1.22, flips: 1, label: 'Bogie Grind' },
  'frostbite': { gear: 'skates', dash: 'slam', climb: 1.22, flips: 1, label: 'Ridge Climb' },
  'backdraft': { gear: 'rockets', dash: 'gust', climb: 0.93, flips: 1, label: 'Jet Lift' },
  'skyhook': { gear: 'hook', dash: 'reel', climb: 1.22, flips: 2, label: 'Outrigger Swing' },
  'undertow': { gear: 'hover', dash: 'gust', climb: 1.22, flips: 1, label: 'Crest Hop' },
  'lowblow': { gear: 'skates', dash: 'slash', climb: 1.22, flips: 2, label: 'Three-Wheel Hop' },
  'graveworm': { gear: 'meatball', dash: 'slam', climb: 0.93, flips: 1, label: 'Surface Drill' },
  'iron-tithe': { gear: 'rockets', dash: 'slam', climb: 0.93, flips: 1, label: 'Vault Step' },
  'prismwrit': { gear: 'hover', dash: 'slash', climb: 1.22, flips: 2, label: 'Gimbal Step' },
  hellblock: { gear: 'rockets', dash: 'rocket', climb: 1, flips: 1, label: 'Afterburner' },
  sawtooth: { gear: 'skates', dash: 'slash', climb: 1.5, flips: 2, label: 'Blade skates' },
  pallbearer: { gear: 'wings', dash: 'blink', climb: 1.05, flips: 1, label: 'Shroud wings' },
  gallows: { gear: 'hook', dash: 'reel', climb: 0.95, flips: 1, label: 'Long Drop' },
  guttermaw: { gear: 'hover', dash: 'gust', climb: 1, flips: 1, label: 'Blowback' },
  greasetrap: { gear: 'meatball', dash: 'slam', climb: 0.9, tears: true, flips: 1, label: 'Meatball' },
  tombhaul: { gear: 'meatball', dash: 'slam', climb: 0.92, tears: true, flips: 1, label: 'Loose Wheel' },
  skidrift: { gear: 'skates', dash: 'slash', climb: 1.42, flips: 2, label: 'Heelies' },
  skyreaver: { gear: 'vtol', dash: 'gust', climb: 0.75, flips: 2, label: 'Holding Pattern' },
  blacktop: { gear: 'skates', dash: 'rocket', climb: 1.15, flips: 1, label: 'Rolling Stop' },
  machwraith: { gear: 'hover', dash: 'rocket', climb: 1.3, flips: 2, label: 'Ground Effect' },
  warbringer: { gear: 'rockets', dash: 'slam', climb: 0.9, tears: true, flips: 1, label: 'Lift Charges' },
};

// speed in m/s, time in seconds, lift is upward speed at the start, float keeps it level.
export const DASHES = {
  rocket: { speed: 44, time: 0.18, lift: 0 },
  slash: { speed: 40, time: 0.16, lift: 14, freshFlips: true, rolls: true, // comes down in a roll
    cut: { damage: 4, reach: 1.1, radius: 1.9, knock: [9, 6], stop: 0.05 } },
  blink: { speed: 95, time: 0.1, lift: 0 },
  reel: { speed: 54, time: 0.2, lift: 3, // straight to whatever the hook bites, if anything is in range
    reels: { range: 26, speed: 62, time: 0.44, rise: 0.16 } },
  gust: { speed: 35, time: 0.36, lift: 2, glide: 0.55 }, // hangs in the air this long afterwards
  slam: { speed: 31, time: 0.2, lift: 16, slams: true },
};

// drain is turbo per second. Gear without a drain is free.
export const GEAR = {
  rockets: { drain: 24, rise: 17, riseRate: 85, speed: 27, accel: 62 },
  wings: { sink: 4.2, cruise: 21, dive: 40, diveSink: 13, accel: 20, turn: 2.7, swoop: 15, flap: 12, flapCost: 12 },
  hook: { range: 55, minRise: 3, gravity: 34, swing: 26, reel: 9, reelHard: 24, shortest: 3.2, fling: 1.12, pop: 9,
    speed: 46 },
  skates: { speed: 37, accel: 34, turn: 3.4, wall: 30, wallAccel: 85, gravity: 26, hop: 15 },
  hover: { drain: 11, height: 2.7, spring: 26, damp: 8, speed: 31, accel: 46, sink: 2.2, kick: 7 },
  meatball: { gravity: 46, bounce: 0.84, least: 14, most: 34, speed: 38, accel: 30, push: 2.5, slam: 52 },
  vtol: { drain: 26, kick: 5, sink: 0.8, settle: 60, speed: 21, accel: 60 },
};
