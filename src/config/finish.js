// Dying hard, and killing properly.
import { nightly } from './nightmares.js';

export const GASP = {
  time: 3, // seconds a fighter burns instead of dying, once a life
  armor: 45, // what landing a hit gives back
  shots: 3, // damage a burning fighter's bullets have to add up to; any other hit is enough by itself
  reel: 0.4, // longest anything can take control away while burning
  safe: 0.5, // seconds nothing can hurt somebody who has just been saved
  radius: 7.5,
  blast: { damage: 20, knock: [30, 14], stop: 0.12, heavy: true, shot: true, kind: 'gasp' },
};

export const FINISH = {
  share: 0.15, // armor left at which somebody can be finished
  reach: 4.8,
  high: 2.6, // most difference in height
  hold: 0.2, // seconds the heavy button is held to finish instead of hitting
  pose: 0.5, // the last blow is held this long, unless its owner moves
  engine: [40, 9], // speed the engine leaves at
};

/**
 * How each fighter does it, always in five beats. `blows` is when each one comes, `place` where the victim is held for
 * it ([ahead, up]), and `way` what becomes of them.
 */
export const EXECUTIONS = {
  ...nightly((row) => row.finish),
  'punchline': { name: 'LAST LAUGH', way: 'boxed', blows: [0.3, 0.6, 1, 1.38, 1.9],
    place: [[2.7, 0], [2.4, 0], [2.1, 0.3], [2.1, 0]] },
  'highwire': { name: 'FINAL BOW', way: 'whirled', blows: [0.3, 0.6, 1, 1.38, 1.84],
    place: [[2.6, 0], [2.3, 0], [2, 0.7], [2, 0]] },
  'till': { name: 'NO REFUNDS', way: 'buried', blows: [0.3, 0.6, 1, 1.38, 1.7],
    place: [[2.6, 0], [2.3, 0], [2, 0.25], [2, 0]] },
  'earthmover': { name: 'SIGNED OFF', way: 'buried', blows: [0.3, 0.6, 1, 1.38, 1.7],
    place: [[2.6, 0], [2.3, 0], [2, 0.25], [2, 0]] },
  'railreaper': { name: 'TICKET CANCELLED', way: 'lawndart', blows: [0.3, 0.6, 1, 1.38, 1.72],
    place: [[2.6, 0], [2.3, 0.25], [2, 1.5], [2, 0]] },
  'frostbite': { name: 'COLD STORAGE', way: 'cube', blows: [0.3, 0.6, 1, 1.38, 1.74],
    place: [[2.6, 0], [2.3, 0.5], [2, 0.5], [2, 0]] },
  'backdraft': { name: 'ALL CLEAR', way: 'buckshot', blows: [0.3, 0.6, 1, 1.38, 1.76],
    place: [[2.6, 0], [2.3, 0], [2, 0.6], [2, 0]] },
  'skyhook': { name: 'SURVEY COMPLETE', way: 'grounded', blows: [0.3, 0.6, 1, 1.38, 1.78],
    place: [[2.6, 0], [2.3, 0.25], [2, 3], [2, 0]] },
  'undertow': { name: 'WASHED ASHORE', way: 'whirled', blows: [0.3, 0.6, 1, 1.38, 1.8],
    place: [[2.6, 0], [2.3, 0.5], [2, 1], [2, 0]] },
  'lowblow': { name: 'CURTAIN CALL', way: 'apart', blows: [0.3, 0.6, 1, 1.38, 1.8199999999999998],
    place: [[2.6, 0], [2.3, 0], [2, 0.25], [2, 0]] },
  'graveworm': { name: 'DEEP SLEEP', way: 'halves', blows: [0.3, 0.6, 1, 1.38, 1.8399999999999999],
    place: [[2.6, 0], [2.3, 0.25], [2, 1], [2, 0]] },
  'iron-tithe': { name: 'ACCOUNT CLOSED', way: 'boxed', blows: [0.3, 0.6, 1, 1.38, 1.8599999999999999],
    place: [[2.6, 0], [2.3, 0.5], [2, 0.4], [2, 0]] },
  'prismwrit': { name: 'DELETE ENTRY', way: 'inspected', blows: [0.3, 0.6, 1, 1.38, 1.88],
    place: [[2.6, 0], [2.3, 0], [2, 0.6], [2, 0]] },
  hellblock: { way: 'apart', blows: [0.24, 0.42, 0.6, 0.84, 1.5], place: [[2.5, 0]] },
  // Two cuts to hold them still, the saw set on top of the head, half way down, and out at the bottom.
  sawtooth: { way: 'halves', blows: [0.24, 0.46, 0.8, 1.3, 1.8], place: [[2.3, 0]] },
  // Hooked by the neck, dropped in, lid shut, and two nails.
  pallbearer: { way: 'boxed', blows: [0.34, 0.72, 1.06, 1.36, 1.72], place: [[2.6, 0], [2.6, 0], [2.4, 0.2]] },
  // Picked up, folded, folded, folded, and squeezed.
  gallows: { way: 'cube', blows: [0.32, 0.66, 0.96, 1.26, 1.74], place: [[2.6, 0], [2.4, 1.3]] },
  // Sucked off their feet, two bites, and the rest in one go.
  guttermaw: { way: 'eaten', blows: [0.36, 0.72, 1.08, 1.4, 1.8], place: [[3, 0], [2, 1.1], [1.7, 1.3], [1.4, 1.4]] },
  // Into the furnace, turned, turned again, seasoned, and served.
  greasetrap: { way: 'served', blows: [0.34, 0.74, 1.12, 1.44, 1.84], place: [[2.8, 0], [1.5, 0.8]] },
  // Knocked flat, a boot on the chest, a few words, one stamp to get them started, and then all of him.
  tombhaul: { way: 'buried', blows: [0.34, 0.66, 1.1, 1.4, 1.86],
    place: [[2.6, 0], [1.6, 0], [1.6, -0.1], [1.6, -0.3]] },
  // One across the front, one across the back, once more round, out with the balance, and a kick to see what happens.
  skidrift: { way: 'whirled', blows: [0.26, 0.58, 0.9, 1.24, 1.72],
    place: [[2.4, 0], [2.4, 0], [2.4, 0], [2.0, 0.3]] },
  // Run through, taken up, wrapped in both wings, held there for the announcement, and brought down head first.
  skyreaver: { way: 'grounded', blows: [0.32, 0.74, 1.1, 1.5, 1.86],
    place: [[2.7, 0], [1.9, 0.5], [1.15, 3.4], [1.05, 5.2]] },
  blacktop: { way: 'buckshot', blows: [0.34, 0.76, 1.13, 1.5, 1.91], place: [[2.8, 0], [2.5, 0], [2.1, 0]] },
  // Up they go, a lap on each side of them, a long look down, and then the ground. `rise` is how high he is for each.
  machwraith: { way: 'lawndart', blows: [0.3, 0.66, 1.0, 1.36, 1.72],
    place: [[2.3, 0], [2.6, 3.4], [2.6, 3.7], [2.3, 4.4], [1.9, 0]], rise: [0, 2.4, 3.4, 8, 0] },
  // Charged, found guilty, put on the ground, held there with the gun, and discharged.
  warbringer: { way: 'inspected', blows: [0.32, 0.64, 1.0, 1.42, 1.9],
    place: [[2.7, 0], [2.6, 0], [2.5, 0], [2.4, -0.1]] },
};

// Final Toll lifts the victim on alternating blows before the overhead crush.
const TOLL = { way: 'cube', blows: [0.2, 0.44, 0.66, 1.03, 1.64],
  place: [[2.4, 0], [2.1, 0.45], [2, 0.95], [2.1, 1.6], [2.5, 0]] };
export const executionOf = (f) => f.tie?.cut ?? (f.badges?.finish ? TOLL : EXECUTIONS[f.def.id]);
