// Musicians who have had enough, the second half of them: vol-2.js and solo-2.js.
import { BODY, L, R } from '../pose.js';
import { move } from './shared.js';
import { blast, boomerang, deathDrop, dive, flip, holding, roll, swarm, swing, vault, whip } from './stunts.js';
import { backKick, backfist, dropKick, flurry, headbutt, hook, kick, knee, leap, punch, roundhouse,
  shoulderThrow, shove, spun, sweepKick, uppercut } from './unarmed.js';
import { bash, blare, burst, lob, poke, scoop, slam, smack, stab, stomp, swipe } from './weapons.js';

/** The same thing in both hands, one after the other. */
const both = (name, options) => [smack(name, options), smack(name, { ...options, side: L })];

export const MUSIC_FIGHTS_2 = {
  'mu-rites-dirge': [
    move('Final Verse', 1.6, 1.5, 'ears', blare('rites-mic', 'siren', { rx: -0.3, big: 1.3 })),
    move('Six Feet', 1.35, 1.1, 'crown', slam('rites-stand', { far: 1.15, y: 1.55 })),
    move('Pallbearer', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'mu-rites-static': [
    move('Dead Channel', 1.3, 1.3, 'spin', whip('rites-cord', { y: 1.45 })),
    move('Rewind', 1.3, 1.1, 'head', swing('rites-recorder', { y: 1.45, big: 1.1 })),
    move('Mosh Etiquette', 1.05, 0.62, 'daze', leap(headbutt, 0.2)),
  ],
  'mu-rites-seance': [
    move('Lid Down', 1.3, 0.95, 'crown', bash('rites-case', { y: 1.75, from: 1.9, w: 0.2, big: 0.95 })),
    move('Table Turning', 1.4, 1.3, 'launch', stomp('rites-decks', { h: 0.95, w: 0.5, big: 0.8 })),
    move('Spirit Guide', 1.7, 1.35, 'daze', swarm('rites-lantern', { count: 4, big: 1 })),
  ],
  'mu-curb-rush': [
    move('Over the Limit', 1.2, 0.95, 'chin', burst(leap(uppercut(R, 1.7), 0.4), 'sparks', { y: 1.6, far: 0.8 })),
    move('Twelve Pads', 1.25, 0.9, 'body', bash('curb-sampler', { y: 1.2, from: 1.1, w: 0.24, big: 1 })),
    move('Over the Barrier', 1.35, 1, 'push', dive(0.75)),
  ],
  'mu-curb-jinx': [
    move('Lightning Rod', 1.3, 1.1, 'crown', slam('curb-guitar', { far: 0.95, y: 1.62 })),
    move('Stomp Box', 1.2, 1.35, 'shin', lob('curb-pedal', { y: 0.4, low: true, spin: 2 })),
    move('Blue Streak', 1.1, 0.92, 'spin', spun(backfist, 2)),
  ],
  'mu-curb-brick': [
    move('Load-Bearing Punch', 1.05, 0.9, 'push', punch(R, 1.3, 0.84)),
    move('Paradiddle', 1.6, 0.95, 'crown', flurry(both('curb-stick', { y: 1.6, up: 1, big: 1.6 }))),
    move('Wall to Wall', 1.3, 0.74, 'launch', leap(shove(1.25), 0.15)),
  ],
  'mu-iron-morga': [
    move('Excommunication', 1.35, 1.12, 'head', swipe('iron-guitar', { y: 1.5, far: 1.05 })),
    move('Cathedral Drop', 1.4, 1.15, 'crown', slam('iron-stand', { far: 1.2, y: 1.6 })),
    move('Descant', 1.6, 1.5, 'ears', holding(blare('', 'note', { y: 1.5, h: 1.2 }), 'iron-guitar', { side: BODY,
      rz: -1,
      x: -0.1, y: 1.05, z: 0.32 })),
  ],
  'mu-iron-cairn': [
    move('Here Be Dragons', 1.2, 1.15, 'body', poke('iron-bass', { y: 1.2, far: 1.05 })),
    move('Low Cairn', 1.4, 1.15, 'swept', swipe('iron-bass', { y: 0.45, far: 1.15, dir: -1 })),
    move('Beard First', 1.05, 0.62, 'daze', headbutt),
  ],
  'mu-iron-ash': [
    move('Double Bass', 1.4, 0.96, 'body', flurry([kick(R, 1.05), kick(L, 1.05)])),
    move('Red Sticks', 1.8, 0.95, 'face', stab('iron-stick', { y: 1.5, times: 7, big: 1.4 })),
    move('Roll Out the Barrel', 1.6, 1.3, 'swept', roll('iron-keg', { r: 0.36, big: 1 })),
  ],
  'mu-sugar-kip': [
    move('Power Ballad', 1.35, 1.1, 'head', swipe('sugar-guitar', { y: 1.45, far: 1.05 })),
    move('Scarf Trick', 1.5, 1.1, 'spin', swipe('sugar-stand', { y: 1.4, far: 1.25, dir: -1 })),
    move('Split Kick', 1.15, 0.96, 'chin', leap(kick(R, 1.6), 0.4)),
  ],
  'mu-sugar-rio': [
    move('Hip Check', 1, 0.7, 'push', knee(L, 0.15)),
    move('Teal Deal', 1.3, 1.1, 'chin', scoop('sugar-bass', { far: 1.05 })),
    move('Encore Roundhouse', 1.25, 0.96, 'head', roundhouse(R, 1.45, 1, 0.2)),
  ],
  'mu-sugar-tizzy': [
    move('Count Me In', 1.5, 1.4, 'face', lob('sugar-stick', { count: 4, spin: 5, big: 1.2 })),
    move('Excess Baggage', 1.3, 0.95, 'crown', bash('sugar-case', { y: 1.46, from: 1.8, w: 0.3, big: 0.9 })),
    move('Hairspray', 1.4, 1.35, 'daze', blast('sugar-spray', 'mist', { y: 1.5, big: 0.6 })),
  ],
  'mu-venom-raven': [
    move('Snakebite', 1, 0.86, 'face', burst(punch(R, 1.52, 0.8), 'pow', { y: 1.52, far: 0.85 })),
    move('Flying V', 1.35, 1.1, 'crown', leap(slam('venom-guitar', { far: 0.95, y: 1.6 }), 0.3)),
    move('Constrictor', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'mu-venom-dove': [
    move('Four Right Notes', 1.8, 0.85, 'head', flurry([punch(L), punch(R), hook(L), uppercut(R)])),
    move('Leopard Crawl', 1.3, 0.98, 'swept', sweepKick(1)),
    move('Walk Away', 1.15, 0.95, 'body', backKick(1.15, 0.1)),
  ],
  'mu-venom-ruby': [
    move('You, In Row Six', 1.45, 1.4, 'head', boomerang('venom-stick', { big: 1.6 })),
    move('Cross Stick', 1.4, 0.95, 'ears', flurry(both('venom-stick', { y: 1.5, big: 1.6 }))),
    move('Curtain Drop', 1.5, 0.9, 'chin', deathDrop),
  ],
  'mu-indigo-quill': [
    move('Throw the Book', 1.3, 1.4, 'face', lob('quill-tome', { y: 1.5, spin: 2, big: 1.2 })),
    move('Fine Print', 1.4, 1, 'body', stab('quill-pen', { y: 1.25, times: 4, big: 2.4 })),
    move('Last Word', 1.15, 0.95, 'crown', smack('quill-mic', { y: 1.6, up: 1, big: 1.8 })),
  ],
  'mu-gravel-jack': [
    move('Piston', 1.7, 0.86, 'body', flurry([punch(R, 1.15), punch(L, 1.15), punch(R, 1.15)])),
    move('Drop the Bass', 1.5, 1.3, 'launch', stomp('jack-boom', { h: 1.1, w: 0.46, big: 0.9 })),
    move('Connecting Rod', 1.15, 0.95, 'head', smack('jack-mic', { y: 1.5, big: 1.8 })),
  ],
  'mu-mothbyte': [
    move('Moths to a Flame', 1.7, 1.35, 'daze', swarm('moth-moth', { count: 7, big: 1 })),
    move('Buffer Overflow', 1.35, 0.92, 'chin', flip(-1, 0.8)),
    move('Frame Skip', 1.25, 0.98, 'push', dropKick),
  ],
};
