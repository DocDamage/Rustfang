// The neighbors on the corner, and everybody who only went out for a minute.
import { BODY, L, R } from '../pose.js';
import { move } from './shared.js';
import { blast, deathDrop, dive, flip, holding, sic, swing, whip } from './stunts.js';
import { axeKick, backKick, backfist, dropKick, flurry, headbutt, hook, kick, leap, punch, roundhouse, shove,
  shoulderThrow, spun, sweepKick, uppercut } from './unarmed.js';
import { bash, blare, burst, lob, poke, ram, smack, stab } from './weapons.js';

export const NEIGHBOR_FIGHTS = {
  'Pair 01': [
    move('Free Refill', 1.4, 1.35, 'face', burst(lob('mug', { big: 1.3 }), 'splash', { big: 0.8 })),
    move('Mug Shot', 1.05, 0.88, 'head', smack('mug', { y: 1.5, big: 1.8 })),
    move('Morning Stretch', 1.3, 0.66, 'chin', flurry([uppercut(R), uppercut(L)])),
  ],
  'Pair 02': [
    move('Seven Across', 1.1, 0.92, 'head', smack('crossword', { y: 1.5, big: 1.6 })),
    move('Four Down', 1.15, 0.86, 'crown', axeKick),
    move('Mightier Than the Sword', 1.6, 0.9, 'body', stab('pen', { y: 1.2, times: 4, big: 2.2 })),
  ],
  'Pair 03': [
    move('Cat Scratch', 1.5, 0.74, 'face', flurry([hook(L), hook(R), hook(L)])),
    move('Here, Kitty', 1.4, 1.2, 'face', sic('cat', { y: 1.4 })),
    move('Land on Your Feet', 1.4, 0.92, 'chin', flip(-1, 0.8)),
  ],
  'Pair 04': [
    move('Drum Roll', 1.7, 0.98, 'head', flurry([L, R, L, R].map((side) => smack('stick', { y: 1.5, side,
      big: 1.4 })))),
    move('Rimshot', 1.1, 1, 'crown', smack('stick', { y: 1.65, up: 1, big: 1.5 })),
    move('Bucket Hat', 1.3, 0.85, 'crown', bash('drum', { y: 1.65, from: 1.9, w: 0.17 })),
  ],
  'Pair 05': [
    move('Life Drawing', 1.15, 0.95, 'head', smack('sketchpad', { y: 1.5, big: 1.3 })),
    move('Rough Outline', 1.5, 0.76, 'spin', flurry([hook(L), backfist])),
    move('Vanishing Point', 1.3, 1, 'body', backKick(1.2, 0.2)),
  ],
  'Pair 06': [
    move('Knit One, Purl Two', 1.6, 0.95, 'body', flurry([R, L, R].map((side) => stab('stick', { y: 1.2, side,
      big: 1.3 })))),
    move('Yarn Ball', 1.35, 1.35, 'face', lob('yarn', { big: 1.6, spin: 4 })),
    move('Dropped Stitch', 1.4, 1.35, 'pulled', whip('line', { y: 1.4 })),
  ],
  'Pair 07': [
    move('Train Whistle', 1.5, 1.5, 'ears', blare('harmonica', 'note', { rx: 0, both: true, h: 1.45, big: 1.4 })),
    move('Twelve Bars', 1.7, 0.76, 'body', flurry([punch(L, 1.15), punch(R, 1.15), punch(L, 1.2), punch(R, 1.1)])),
    move('Boot Tap', 1, 0.86, 'shin', kick(R, 0.35, 0.82)),
  ],
  'Pair 08': [
    move('Good Dog', 1.45, 1.25, 'push', sic('dog')),
    move('Roll Over', 1.3, 0.98, 'swept', dive(0.15)),
    move('Play Dead', 1.4, 0.95, 'chin', deathDrop),
  ],
  'Pair 09': [
    move('Boombox', 1.3, 0.88, 'crown', bash('boombox', { y: 1.7, from: 1.85, w: 0.18 })),
    move('Turn It Up', 1.5, 1.4, 'ears', holding(blare('', 'siren', { h: 1.2 }), 'boombox', { side: BODY, y: 1.25,
      z: 0.42 })),
    move('Side B', 1.4, 0.96, 'spin', roundhouse(R, 1.15, 1)),
  ],
  'Pair 10': [
    move('Juggling Act', 1.7, 1.35, 'face', lob('juggle', { count: 5, big: 1.5 })),
    move('Three-Ring Circus', 1.6, 0.96, 'spin', roundhouse(L, 1.15, 2, 0.3)),
    move('Big Top', 1.45, 0.92, 'crown', flip(1, 0.8)),
  ],
};

export const EVERYDAY_FIGHTS = {
  'Corner Store Run': [
    move('Snack Attack', 1.4, 1.35, 'face', burst(lob('chipbag', { big: 1.4 }), 'papers', { big: 0.8 })),
    move('Paper or Plastic', 1.15, 0.98, 'head', swing('paperbag', { y: 1.45, big: 1.2 })),
    move('Ten Items or Fewer', 1.6, 0.74, 'body', flurry([punch(L, 1.2), punch(R, 1.1), punch(L, 1.2), hook(R, 1.2)])),
  ],
  'Bus Stop': [
    move('Next Stop', 1.35, 1.2, 'head', smack('busflag', { y: 1.4, big: 0.5 })),
    move('Exact Change', 1.5, 1.35, 'face', lob('chips', { count: 4 })),
    move('Move Along Inside', 1.05, 0.98, 'push', kick(L, 0.95)),
  ],
  'Lunch Break': [
    move('Knuckle Sandwich', 1, 0.86, 'head', holding(punch(R), 'sandwich', { rx: 1.2, big: 1.2 })),
    move('Food Fight', 1.4, 1.35, 'face', lob('sandwich', { count: 2, big: 1.3 })),
    move('Back in Ten Minutes', 1.2, 0.98, 'body', backKick(1)),
  ],
  'Laundry Day': [
    move('Spin Cycle', 1.6, 0.96, 'spin', roundhouse(R, 1.1, 2, 0.15)),
    move('Wet Shirt', 1.15, 1, 'head', swing('shirt', { y: 1.5, big: 1.1 })),
    move('Hamper', 1.3, 0.85, 'crown', bash('basket', { y: 1.65, from: 1.9, w: 0.28 })),
  ],
  'Park Stroll': [
    move('Stop and Smell the Roses', 1.15, 0.95, 'face', stab('flower', { y: 1.5, big: 2 })),
    move('A Walk in the Park', 1.3, 0.98, 'body', flurry([kick(L, 0.4, 0.8), kick(R, 1)])),
    move('Second Lap', 1.35, 0.96, 'head', roundhouse(L, 1.25, 1)),
  ],
  'Coffee Run': [
    move('Extra Hot', 1.4, 1.35, 'face', burst(lob('cup', { big: 1.4 }), 'splash', { big: 0.7 })),
    move('Four to Go', 1.3, 0.85, 'crown', bash('carrier', { y: 1.65, from: 1.85, w: 0.14, big: 1.2 })),
    move('Too Much Caffeine', 1.8, 0.72, 'daze', flurry([punch(L), punch(R), punch(L), punch(R), punch(L), hook(R)])),
  ],
  'Rainy Day': [
    move('Umbrella Stand', 1.2, 1, 'body', stab('umbrella', { y: 1.2, big: 0.85 })),
    move('Turned Inside Out', 1.35, 0.98, 'spin', spun(stab('umbrella', { y: 1.35, big: 0.85 }))),
    move('Puddle Jump', 1.2, 0.86, 'shin', burst(leap(kick(R, 0.3, 0.82), 0.25), 'splash', { y: 0.4, far: 0.9 })),
  ],
  'Winter Walk': [
    move('Cold Hands', 1.4, 0.74, 'ears', flurry([hook(R), hook(L)])),
    move('Cold Shoulder', 1.05, 0.6, 'push', hook(R, 1.32, true)),
    move('Black Ice', 1.25, 0.98, 'swept', sweepKick(1)),
  ],
  'Heat Wave': [
    move('Heatstroke', 1.05, 0.62, 'daze', headbutt),
    move('Cool Off', 1.5, 1.4, 'face', blast('water', 'jet', { y: 1.5, big: 0.45, rx: 1.2 })),
    move('Some Air, Please', 1.15, 0.94, 'head', smack('fan', { y: 1.5, dir: -1, big: 1.2 })),
  ],
  'Date Night': [
    move('Stood Up', 1.1, 0.66, 'chin', uppercut(R, 1.72)),
    move('A Dozen Roses', 1.15, 0.95, 'head', smack('bouquet', { y: 1.5, big: 1.6 })),
    move('Dinner and Dancing', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'Movie Night': [
    move('Extra Butter', 1.6, 1.35, 'face', lob('kernel', { count: 7, big: 2.6 })),
    move('Plot Twist', 1.15, 0.78, 'spin', backfist),
    move('Jump Scare', 1.25, 0.8, 'push', leap(shove(1.35), 0.5)),
  ],
  'Weekend Brunch': [
    move('Short Stack', 1.4, 1.35, 'face', lob('pancakes', { spin: 1, big: 1.2 })),
    move('Fork It Over', 1.45, 0.9, 'body', stab('fork', { y: 1.2, times: 3, big: 2 })),
    move('Sunny Side Up', 1.15, 0.86, 'chin', kick(L, 1.4, 0.82)),
  ],
  'Bookshop Visitor': [
    move('Page Turner', 1.5, 0.92, 'head', flurry([smack('shutbook', { big: 1.3 }), smack('shutbook', { dir: -1,
      big: 1.3 })])),
    move('Clearance Cart', 1.35, 1.2, 'push', ram('bookcart', { y: 1.15, w: 0.3, far: 0.78, up: 0.2 })),
    move('Spoiler Alert', 1, 0.86, 'face', punch(R, 1.52)),
  ],
  'Sunday Best': [
    move('Tambourine', 1.1, 0.92, 'head', smack('tambourine', { y: 1.5, big: 1.5 })),
    move('Hallelujah', 1.5, 1.5, 'ears', blare('', 'note', { h: 1.4 })),
    move('Turn the Other Cheek', 1.4, 0.74, 'face', flurry([hook(R), hook(L)])),
  ],
  'Picnic Guest': [
    move('An Apple a Day', 1.4, 1.35, 'head', lob('apple', { count: 3, big: 1.6 })),
    move('Picnic Blanket', 1.3, 0.85, 'face', bash('cloth', { y: 1.4, from: 1.75, w: 0.3, rx: 1.5, big: 4 })),
    move('Ants!', 1.9, 0.88, 'shin', flurry([roundhouse(R, 0.3), roundhouse(L, 0.3), roundhouse(R, 0.3)])),
  ],
  'Apartment Neighbor': [
    move('Falling Flower Pot', 1.4, 0.9, 'crown', bash('planter', { y: 1.6, from: 1.9, w: 0.18, big: 0.6 })),
    move('Watering Can', 1.15, 1, 'head', smack('watercan', { y: 1.45, big: 1.1 })),
    move('Keep It Down!', 1.4, 1.2, 'crown', poke('broom', { y: 1.65, far: 1.15, times: 2 })),
  ],
  'Evening Walk': [
    move('Constitutional', 1.05, 0.98, 'body', kick(R, 1.05, 0.95)),
    move('Going Down', 1.3, 0.86, 'crown', leap(axeKick, 0.4)),
    move('Shooting Star', 1.4, 1.02, 'push', burst(dropKick, 'sparks', { y: 1.3, far: 1, big: 1.5 })),
  ],
  'Outdoor Market': [
    move('Perfectly Ripe', 1.3, 0.85, 'crown', bash('melon', { y: 1.7, from: 1.9, w: 0.13 })),
    move('Market Crash', 1.4, 1.3, 'push', ram('stall', { y: 1, w: 0.4, far: 0.85, up: 0.3 })),
    move('Haggle', 1.6, 0.72, 'daze', flurry([punch(L), punch(R, 1.2), punch(L), hook(R)])),
  ],
  'Game Day Fan': [
    move('Number One', 1.2, 0.95, 'face', stab('foamhand', { y: 1.5, big: 1.3 })),
    move('The Wave', 1.5, 0.78, 'launch', flurry([shove(1.2), shove(1.5)])),
    move('Goal Line Dive', 1.4, 1, 'push', dive(0.45)),
  ],
  'Late Shift Home': [
    move('Lunch Pail', 1.1, 0.98, 'head', swing('lunchpail', { y: 1.45, big: 1.3 })),
    move('Asleep on Their Feet', 1.3, 0.62, 'daze', (p, u, t) => {
      headbutt(p, u, t);
      p.nod += 0.3 * Math.max(0, 1 - Math.abs(u - 0.2) * 6);
    }),
    move('Clocked Out', 1, 0.7, 'head', hook(R, 1.52)),
  ],
};
