// Battle damage that changes how somebody fights: what comes off, when, and what is done without it.
import { nightly } from './nightmares.js';

export const LOSS = {
  below: 0.5, // share of armor under which arms and wheels can be torn off
  tear: 0.4, // chance that a heavy blow does it
  apart: 4, // seconds between the two, at least
  slower: 0.85, // top speed with a wheel missing
  weaker: 0.85, // damage of whatever stands in for a missing arm
  pull: 0.34, // how hard a missing wheel drags the nose round, in radians a second
  reach: 2.7, // metres at which a loose part is picked up by driving or walking over it
  high: 3, // and how far above or below
  settle: 1.4, // seconds a torn-off part has to itself first
  sizes: [0.74, 1.3], // how wrong the size of a replacement can be
  fling: [7, 13], // how fast parts leave, along the blow and up
};

// Garage parts knocked loose by heavy blows.
export const LOOSE = {
  below: 0.85, // share of armor
  chance: 0.1,
  apart: 14, // seconds between two parts of the same machine, at least
};

export const BLEED = { time: 3 }; // seconds a cut keeps on hurting

/** What stands in for an attack that needed the missing arm. Anything not named goes by its weight. */
export const STAND_INS = {
  uppercut: 'headbutt', hook: 'kick', bodyHook: 'kick', guardBreak: 'kick', sweep: 'kick', spinKick: 'kick',
  groundSlam: 'kick', fallingSlam: 'kick', spike: 'kick', tearDown: 'kick', airCross: 'kick', hoodSmash: 'headbutt',
  bellRinger: 'headbutt',
};
export const STAND_IN_NAMES = { headbutt: 'Headbutt', shoulder: 'Shoulder charge', kick: 'Boot' };

/** Attacks each fighter throws with the other arm alone, and so keeps. The missing one is always the left. */
export const KEEPS = {
  ...nightly(() => ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep']),
  'punchline': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'highwire': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'till': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'earthmover': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'railreaper': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'frostbite': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'backdraft': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'skyhook': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'undertow': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'lowblow': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'graveworm': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'iron-tithe': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  'prismwrit': ['cross', 'straight', 'haymaker', 'airCross', 'wallJab', 'sweep'],
  hellblock: ['cross', 'rushEnder', 'uppercut', 'guardBreak', 'straight', 'haymaker', 'sweep', 'airCross', 'wallJab',
    'bodyHook'],
  sawtooth: ['jab', 'cross', 'hook', 'uppercut', 'guardBreak', 'lunge', 'sweep', 'airJab', 'airCross', 'spinKick',
    'wallJab', 'tearDown', 'shred', 'skipRope'],
  pallbearer: ['cross', 'rushEnder', 'straight', 'haymaker', 'sweep', 'airCross', 'wallJab', 'lastRites', 'behindYou'],
  gallows: ['hook', 'rushEnder', 'uppercut', 'guardBreak', 'groundSlam', 'straight', 'haymaker', 'lunge', 'sweep',
    'airJab', 'airCross', 'spike', 'fallingSlam', 'hoodSmash', 'wallJab', 'tearDown', 'repossession', 'chainWhip',
    'chainBack', 'chainGang'],
  guttermaw: ['cross', 'airCross', 'wallJab', 'grind', 'garbageDisposal', 'bulkPickup'],
  greasetrap: ['cross', 'straight', 'haymaker', 'airCross', 'wallJab'],
  blacktop: ['cross', 'straight', 'haymaker', 'uppercut', 'airCross', 'wallJab', 'counterpunch', 'engine_block'],
  tombhaul: ['cross', 'straight', 'haymaker', 'uppercut', 'airCross', 'wallJab', 'earthquake_stomp', 'big_finish'],
  skidrift: ['cross', 'straight', 'haymaker', 'uppercut', 'airCross', 'spinKick', 'wallJab', 'skidrift_kick',
    'afterimage'],
  skyreaver: ['cross', 'straight', 'haymaker', 'uppercut', 'sweep', 'airCross', 'spinKick', 'wallJab',
    'thruster_punch',
    'aerial_barrage'],
  machwraith: ['cross', 'rushEnder', 'straight', 'haymaker', 'guardBreak', 'lunge', 'sweep', 'airCross', 'wallJab',
    'tearDown', 'spinKick', 'machwraith_kick', 'exhaust_sweep', 'sonic_dash'],
  warbringer: ['cross', 'straight', 'haymaker', 'uppercut', 'airCross', 'wallJab', 'artillery_fist', 'bunker_buster',
    'tank_tread', 'iron_wall'],
};
/** One arm is enough to carry something. */
export const CARRYING = ['swing', 'swingBack', 'smash', 'hurl'];
