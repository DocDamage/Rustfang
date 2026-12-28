// Days out, evenings, parks, the roadside and the waterfront.
import { L, R } from '../pose.js';
import { move } from './shared.js';
import { axeKick, backKick, backfist, dropKick, flurry, headbutt, hook, kick, knee, leap, punch, roundhouse,
  shoulderThrow,
  spun, sweepKick, uppercut } from './unarmed.js';
import { bash, blare, burst, lasso, lob, poke, punt, ram, scoop, slam, smack, stab, stomp, swipe } from './weapons.js';

export const OUTDOOR_FIGHTS = {
  'Morning Runner': [
    move('Personal Best', 1.8, 0.95, 'launch', flurry([knee(L), knee(R), kick(R, 1.3, 0.85)])),
    move('Sprint Finish', 1.15, 0.52, 'push', leap(knee(R), 0.6)),
    move('Second Wind', 1.4, 0.96, 'spin', roundhouse(R, 1.3, 2, 0.3)),
  ],
  'Tourist': [
    move('Say Cheese', 1.1, 0.95, 'face', burst(stab('camera', { y: 1.55, big: 1.3 }), 'pow', { y: 1.55, far: 0.8,
      big: 1.6 })),
    move('Camera Strap', 1.3, 1.1, 'head', spun(smack('camera', { y: 1.5, reach: 0.7, big: 1.3 }))),
    move('Lost in the City', 1.6, 0.75, 'daze', flurry([hook(L), hook(R), hook(L), headbutt])),
  ],
  'Skater': [
    move('Kickflip to the Chin', 1.25, 1.3, 'chin', punt('board', { y: 1.5, rest: 1, spin: 3 })),
    move('Deck Swing', 1.15, 1.05, 'head', smack('board', { y: 1.5, reach: 0.65, big: 1 })),
    move('Grind', 1.3, 1.0, 'swept', sweepKick(2)),
  ],
  'Local Parent': [
    move('Stroller Ram', 1.3, 1.2, 'swept', ram('stroller', { w: 0.19 })),
    move('Wheelie', 1.35, 1.2, 'launch', ram('stroller', { w: 0.19, up: 0.9 })),
    move('Because I Said So', 1.1, 0.78, 'crown', axeKick),
  ],
  'Jazz Musician': [
    move('Blue Note', 1.6, 1.5, 'ears', blare('sax', 'note', { both: true, rx: -0.6, h: 1.06 })),
    move('Sax Solo', 1.35, 1, 'head', smack('sax', { y: 1.45, reach: 0.6, big: 0.9 })),
    move('Syncopation', 1.7, 0.78, 'spin', flurry([punch(L), hook(R), punch(L), backfist])),
  ],
  'Gallery Visitor': [
    move('Critique', 1.1, 0.8, 'head', flurry([hook(R, 1.5), hook(R, 1.5)])),
    move('Negative Space', 1.2, 1, 'push', backKick(1.15)),
    move('Performance Piece', 1.6, 0.96, 'spin', spun(roundhouse(R, 1.35, 0, 0.35), 2)),
  ],
  'Night Owl': [
    move('Last Orders', 1.15, 0.98, 'body', leap(kick(R, 1.1), 0.25)),
    move('Glow Stick', 1.4, 1, 'daze', flurry([smack('wand', { y: 1.5 }), smack('wand', { y: 1.4, side: L })])),
    move('Drop the Beat', 1.4, 0.98, 'swept', sweepKick(2)),
  ],
  'Grandparent': [
    move('Cane Hook', 1.2, 1.15, 'swept', swipe('cane', { y: 0.3, far: 1.05 })),
    move('Young Lady! Young Man!', 1.1, 0.95, 'crown', slam('cane', { far: 0.85, y: 1.6 })),
    move('Tickle the Ribs', 1.4, 1.2, 'body', poke('cane', { y: 1.2, far: 0.85, times: 3 })),
  ],
  'Park Ranger': [
    move('Bear Hug Breaker', 1.2, 0.6, 'launch', flurry([headbutt, uppercut(R)])),
    move('Field Glasses', 1.1, 0.95, 'face', smack('glasses', { y: 1.5, big: 1.4, reach: 0.6 })),
    move('Leave No Trace', 1.2, 0.98, 'swept', sweepKick(1)),
  ],
  'Arborist': [
    move('Timber!', 1.35, 1.1, 'launch', scoop('chainsaw', { far: 0.8 })),
    move('Saw Handle', 1.1, 0.85, 'push', bash('chainsaw', { y: 1.3, w: 0.13 })),
    move('Pruning Kick', 1.1, 0.96, 'head', roundhouse(R, 1.35)),
  ],
  'Recreation Coach': [
    move('Whistle Blast', 1.4, 1.5, 'ears', blare('', 'siren', { y: 1.5 })),
    move('Fastball', 1.2, 1.35, 'head', lob('volley', { y: 1.52, spin: 5, big: 1 })),
    move('Star Jump Slam', 1.25, 0.6, 'crown', leap(hook(R, 1.65), 0.5)),
  ],
  'Lifeguard': [
    move('Rescue Can', 1.15, 1, 'head', smack('can', { y: 1.4, reach: 0.6, big: 1 })),
    move('Rip Current', 1.35, 1, 'swept', burst(sweepKick(2), 'splash', { y: 0.5, far: 1, big: 1.8 })),
    move('Out of the Pool', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'Parking Enforcement': [
    move('Served', 1, 0.86, 'face', stab('leaflet', { y: 1.52, big: 1.3 })),
    move('Book Them', 1.4, 0.9, 'head', flurry([smack('pad', { y: 1.5, big: 1.4 }), smack('pad', { y: 1.5, dir: -1,
      big: 1.4 })])),
    move('Wheel Clamp', 1.05, 0.9, 'shin', roundhouse(R, 0.28)),
  ],
  'Tow Operator': [
    move('Hooked', 1.6, 1.35, 'pulled', lasso('hook', 'line')),
    move('Hook Swing', 1.15, 1, 'chin', smack('hook', { y: 1.5, up: 1, big: 1.3 })),
    move('Towed Away', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'Snowplow Driver': [
    move('Snow Shovel', 1.3, 1.15, 'launch', scoop('snowshovel', { far: 1.2 })),
    move('Snowball', 1.4, 1.35, 'face', lob('snow', { y: 1.5, count: 3, big: 0.6, spin: 2 })),
    move('Clear the Road', 1.25, 1.25, 'push', poke('snowshovel', { y: 1.15, far: 1.1 })),
  ],
  'Signal Technician': [
    move('Short Circuit', 1.2, 0.9, 'launch', burst(stab('driver', { y: 1.3, big: 2 }), 'pow', { y: 1.3, far: 0.9,
      big: 1.4 })),
    move('Red, Amber, Green', 1.55, 0.78, 'daze', flurry([punch(L, 1.55), punch(R, 1.3), punch(L, 1.05)])),
    move('Meter Reading', 1.05, 0.86, 'crown', smack('meter', { y: 1.6, up: 1, big: 1.6 })),
  ],
  'Ferry Deckhand': [
    move('Lasso', 1.6, 1.35, 'pulled', lasso('loop', 'line')),
    move('Rope Whip', 1.15, 1.2, 'shin', swipe('line', { y: 0.5, far: 1.2 })),
    move('Coil Swing', 1.2, 1, 'head', spun(smack('rope', { y: 1.4, reach: 0.65, big: 1.2 }))),
  ],
  'Harbor Pilot': [
    move('Semaphore', 1.6, 1.05, 'face', flurry([smack('flag', { y: 1.5 }), smack('flag', { y: 1.5, side: L }),
      smack('flag', { y: 1.6, up: 1 })])),
    move('Foghorn', 1.6, 1.5, 'ears', blare('megaphone', 'siren', { y: 1.5 })),
    move('Hard to Port', 1.3, 1, 'spin', spun(kick(L, 1.2, 0.88))),
  ],
  'Dockworker': [
    move('Heavy Lifting', 1.3, 0.9, 'crown', bash('box', { y: 1.65, from: 1.85, w: 0.22 })),
    move('Forklift', 1.35, 1.15, 'launch', ram('truck', { up: 0.7, w: 0.2, y: 1, far: 0.82 })),
    move('Dropped Shipment', 1.4, 1.05, 'swept', stomp('box', { h: 0.9, w: 0.22, big: 1 })),
  ],
  'Water Rescue': [
    move('Life Ring', 1.4, 1.35, 'pulled', lob('ring', { y: 1.25, spin: 2, big: 1, low: true })),
    move('Breach', 1.25, 1.02, 'push', dropKick),
    move('Undertow', 1.3, 1, 'swept', burst(sweepKick(1), 'splash', { y: 0.4, far: 1, big: 2 })),
  ],
};
