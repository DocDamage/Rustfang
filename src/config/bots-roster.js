// How bots play each fighter. `strings` are presses in ai/fists.js form; every list holds the shared ones as well.
// `reach` is [nearest, furthest] metres at which each big move is worth using, by form.
import { nightly } from './nightmares.js';

const SHARED = ['LLLL', 'LLH', 'LHH', 'DLH', 'LLF', 'LLHF', 'LLHJLLH', 'LLLL'];
const style = (strings, reach) => ({ strings: [...SHARED, ...strings, ...strings], reach });

export const HABITS = {
  ...nightly(({ strings, far: [car, robot] }) => style(strings,
    { car: [2, car], robot: [0, robot], carUlt: [3, car + 6], robotUlt: [0, 9] })),
  'punchline': style(['LLH', 'DH', 'HL'], { car: [2, 20], robot: [0, 6], carUlt: [3, 26], robotUlt: [0, 9] }),
  'highwire': style(['LHL', 'DH', 'LLH'], { car: [2, 26], robot: [0, 7], carUlt: [3, 30], robotUlt: [0, 9] }),
  'till': style(['LLH', 'HL', 'DH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'earthmover': style(['LLH', 'LHH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'railreaper': style(['LLH', 'DH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'frostbite': style(['LLH', 'LHH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'backdraft': style(['LLH', 'DH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'skyhook': style(['LLH', 'LHH'], { car: [2, 10], robot: [0, 10], carUlt: [3, 28], robotUlt: [0, 9] }),
  'undertow': style(['LLH', 'DH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'lowblow': style(['LHL', 'DH', 'LLH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'graveworm': style(['LLH', 'DH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'iron-tithe': style(['LLH', 'LHH'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  'prismwrit': style(['LLH', 'DH', 'HL'], { car: [2, 22], robot: [0, 6], carUlt: [3, 28], robotUlt: [0, 9] }),
  hellblock: style(['LHLH', 'HDH'], { car: [0, 34], robot: [0, 13], carUlt: [14, 60], robotUlt: [0, 20] }),
  sawtooth: style(['LLLLLH', 'LLLLLH'], { car: [0, 60], robot: [0, 24], carUlt: [8, 70], robotUlt: [0, 34] }),
  pallbearer: style(['H.H', 'LLDH'], { car: [0, 70], robot: [0, 7], carUlt: [10, 70], robotUlt: [0, 9] }),
  gallows: style(['LHH', 'HLLH'], { car: [4, 26], robot: [0, 8], carUlt: [0, 27], robotUlt: [0, 11] }),
  guttermaw: style(['LLHH', 'LLHH'], { car: [6, 40], robot: [0, 14], carUlt: [6, 45], robotUlt: [0, 24] }),
  greasetrap: style(['HHH', 'LHJH'], { car: [6, 34], robot: [0, 9], carUlt: [8, 34], robotUlt: [6, 40] }),
  blacktop: style(['HHH', 'DL'], { car: [5, 34], robot: [0, 6], carUlt: [10, 38], robotUlt: [0, 6] }),
  tombhaul: style(['HHH', 'LLHH'], { car: [6, 32], robot: [0, 9], carUlt: [5, 34], robotUlt: [0, 18] }),
  skidrift: style(['HH', 'LLDL', 'LH', 'DH'], { car: [6, 44], robot: [0, 13], carUlt: [6, 34], robotUlt: [2, 22] }),
  skyreaver: style(['HL', 'HH', 'DHJLH', 'JLHH'], { car: [5, 50], robot: [3, 26], carUlt: [0, 60],
    robotUlt: [3, 38] }),
  machwraith: style(['LLH', 'DH', 'HL', 'LHL'], { car: [8, 44], robot: [1, 23], carUlt: [6, 44],
    robotUlt: [4, 44] }),
  warbringer: style(['HH', 'LLHH', 'DH'], { car: [8, 42], robot: [0, 16], carUlt: [8, 55], robotUlt: [2, 17] }),
};

/**
 * What each of them is like. A bot fights for `stay` seconds and then leaves it for `rest` seconds; `spare` says
 * what it does with those. `weak`, `busy` and `last` are how many metres closer than it is somebody seems for being
 * nearly wrecked, being in a fight with somebody else, or having hit this bot last. `calm` is the chance to let a blow
 * go while resting instead of turning round, and `shove` how far from water it thinks of using it.
 * `repair` overrides the usual armor fraction for taking a detour to a repair pickup.
 */
export const NATURES = {
  ...nightly((row) => row.nature),
  'punchline': { repair: 0.52, stay: [5, 10], rest: [7, 11], spare: 'wreck',
    weak: 16, busy: 7, last: 11, calm: 0.58, shove: 14 },
  'highwire': { repair: 0.6, stay: [4, 8], rest: [8, 12], spare: 'ride',
    weak: 21, busy: 12, last: 16, calm: 0.5, shove: 18 },
  'till': { repair: 0.48, stay: [4, 9], rest: [7, 11], spare: 'wreck',
    weak: 14, busy: 6, last: 10, calm: 0.86, shove: 12 },
  'earthmover': { repair: 0.48, stay: [4, 9], rest: [7, 11], spare: 'wreck',
    weak: 14, busy: 6, last: 10, calm: 0.86, shove: 12 },
  'railreaper': { repair: 0.48, stay: [5, 10], rest: [8, 12], spare: 'ride',
    weak: 15, busy: 7, last: 11, calm: 0.66, shove: 13 },
  'frostbite': { repair: 0.48, stay: [6, 11], rest: [9, 13], spare: 'ride',
    weak: 16, busy: 8, last: 12, calm: 0.72, shove: 14 },
  'backdraft': { repair: 0.48, stay: [7, 12], rest: [10, 14], spare: 'wreck',
    weak: 17, busy: 9, last: 13, calm: 0.78, shove: 15 },
  'skyhook': { repair: 0.48, stay: [8, 13], rest: [7, 11], spare: 'ride',
    weak: 18, busy: 10, last: 14, calm: 0.66, shove: 16 },
  'undertow': { repair: 0.48, stay: [9, 14], rest: [8, 12], spare: 'ride',
    weak: 19, busy: 11, last: 15, calm: 0.64, shove: 17 },
  'lowblow': { repair: 0.62, stay: [4, 9], rest: [9, 13], spare: 'ride',
    weak: 20, busy: 12, last: 16, calm: 0.48, shove: 18 },
  'graveworm': { repair: 0.48, stay: [5, 10], rest: [10, 14], spare: 'wreck',
    weak: 21, busy: 13, last: 17, calm: 0.82, shove: 19 },
  'iron-tithe': { repair: 0.48, stay: [6, 11], rest: [7, 11], spare: 'wreck',
    weak: 22, busy: 14, last: 18, calm: 0.8, shove: 20 },
  'prismwrit': { repair: 0.62, stay: [7, 12], rest: [8, 12], spare: 'ride',
    weak: 23, busy: 15, last: 19, calm: 0.54, shove: 21 },
  // Hit and run.
  sawtooth: { repair: 0.4,
    stay: [4.5, 7], rest: [8, 12], spare: 'ride', weak: 12, busy: 6, last: 0, calm: 0.85, shove: 17 },
  // Whoever hit him last.
  hellblock: { repair: 0.4,
    stay: [9, 14], rest: [7, 11], spare: 'forage', weak: 6, busy: 0, last: 45, calm: 0.4, shove: 17 },
  // Watches from a roof, and comes down when it suits him.
  pallbearer: { stay: [8, 12], rest: [9, 13], spare: 'roof', weak: 18, busy: 0, last: 8, calm: 0.5, shove: 17 },
  // Everything ends in the water.
  gallows: { repair: 0.4,
    stay: [9, 14], rest: [8, 11], spare: 'shore', weak: 8, busy: 0, last: 14, calm: 0.4, shove: 30 },
  // Lets others do the work.
  guttermaw: { stay: [7, 10], rest: [9, 14], spare: 'forage', weak: 52, busy: 26, last: 4, calm: 0.55, shove: 17 },
  // Whoever is nearest, and whatever is behind them.
  blacktop: { repair: 0.6,
    stay: [6, 9], rest: [10, 14], spare: 'ride', weak: 18, busy: 14, last: 18, calm: 0.7, shove: 14 },
  tombhaul: { stay: [9, 14], rest: [8, 13], spare: 'wreck', weak: 10, busy: 12, last: 22, calm: 0.35, shove: 20 },
  // Whoever is on their own. Gone again before anybody else arrives.
  skidrift: { repair: 0.56,
    stay: [4, 6], rest: [11, 15], spare: 'ride', weak: 16, busy: -8, last: 6, calm: 0.75, shove: 17 },
  // Comes down, does something unforgivable, and goes back up to talk about it.
  skyreaver: { repair: 0.59,
    stay: [5, 8], rest: [12, 17], spare: 'roof', weak: 26, busy: 6, last: 6, calm: 0.7, shove: 17 },
  // One pass, and see you on the next lap.
  machwraith: { repair: 0.6,
    stay: [4, 6], rest: [11, 15], spare: 'ride', weak: 14, busy: 10, last: 0, calm: 0.75, shove: 17 },
  // Holds ground. Leaves it only in good order, and never by the front.
  warbringer: { repair: 0.52,
    stay: [8, 12], rest: [11, 16], spare: 'forage', weak: 14, busy: 16, last: 16, calm: 0.5, shove: 17 },
  // Never mind the people, look at that building.
  greasetrap: { stay: [8, 12], rest: [11, 17], spare: 'wreck', weak: 6, busy: 0, last: 18, calm: 0.45, shove: 17 },
};

export const MOOD = {
  grudge: 34, // metres closer somebody seems for having spoiled a fight or taken a kill
  forget: 25, // seconds until half of that is forgotten
  most: 90,
  spoiled: 3, // a fight is one in which something landed within this many seconds
  near: 16, // metres within which time counts as time spent fighting
  duel: 0.2, // rests are this much shorter between the last two
  prey: 0.22, // nobody walks away from somebody with less armor than this share
  hero: 26, // metres from the player within which a rest ends early, when nobody else is after them
  roof: [7, 34], // heights of a roof worth watching from
  watch: [14, 34], // and how far from the target it may be
  wreckFrom: 35, // seconds into the match before anybody starts on a tower
  heal: 0.8, // share of armor below which health is worth fetching while resting
  tour: [55, 150], // metres of a ride round the block
};
