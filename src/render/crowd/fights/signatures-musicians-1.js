// Musicians who have had enough, the first half of them: vol-1.js and solo-1.js.
import { BODY, L, R } from '../pose.js';
import { move } from './shared.js';
import { blast, boomerang, dive, flip, holding, swing, whip } from './stunts.js';
import { axeKick, backfist, flurry, headbutt, hook, kick, knee, leap, punch, roundhouse, shoulderThrow, shove, spun,
  sweepKick, uppercut } from './unarmed.js';
import { bash, blare, burst, lob, poke, slam, smack, stab, stomp, swipe } from './weapons.js';

export const MUSIC_FIGHTS_1 = {
  'mu-gilt-vesper': [
    move('Whistle Register', 1.5, 1.5, 'ears', blare('gilt-mic', 'note', { rx: -0.4, big: 1.2 })),
    move('Golden Platform', 1.2, 0.86, 'crown', leap(axeKick, 0.35)),
    move('Ponytail Whip', 1.15, 0.9, 'spin', spun(backfist)),
  ],
  'mu-gilt-knox': [
    move('Punch Line', 1, 0.9, 'push', punch(R, 1.35, 0.82)),
    move('Mic Check', 1.3, 0.95, 'crown', flurry([smack('gilt-knox-mic', { y: 1.5, big: 1.7 }), smack('gilt-knox-mic',
      { y: 1.6, up: 1, big: 1.7 })])),
    move('Low End', 1.3, 0.72, 'launch', leap(shove(1.3), 0.3)),
  ],
  'mu-gilt-relay': [
    move('Gold Record', 1.5, 1.4, 'head', boomerang('gilt-record', { big: 1.2 })),
    move('Crossfader', 1.4, 0.76, 'face', flurry([hook(L), hook(R)])),
    move('Needle Drop', 1.4, 1.3, 'launch', stomp('gilt-decks', { h: 0.95, w: 0.5, big: 0.85 })),
  ],
  'mu-axle-kit': [
    move('Six-String Axe', 1.3, 1.1, 'crown', slam('axle-guitar', { far: 0.95, y: 1.6 })),
    move('Feedback', 1.4, 1.4, 'ears', holding(blare('', 'siren', { y: 1.3, h: 1.1 }), 'axle-guitar', { side: BODY,
      rz: -1.1, x: -0.1, y: 1.05, z: 0.32 })),
    move('Off the Monitor', 1.35, 1, 'push', dive(0.55)),
  ],
  'mu-axle-grimm': [
    move('Four on the Floor', 1.35, 1.15, 'swept', swipe('axle-bass', { y: 0.5, far: 1.15 })),
    move('Drop D', 1.35, 1.12, 'crown', slam('axle-bass', { far: 1, y: 1.62 })),
    move('Grave Nod', 1.05, 0.62, 'daze', headbutt),
  ],
  'mu-axle-rook': [
    move('Sixteenths', 1.7, 0.95, 'face', stab('axle-stick', { y: 1.5, times: 6, big: 1.4 })),
    move('Kick Drum', 1, 0.98, 'body', kick(R, 1.05, 0.95)),
    move('Cymbal Crash', 1.4, 0.74, 'ears', burst(flurry([hook(L, 1.5), hook(R, 1.5)]), 'pow', { y: 1.5, far: 0.8 })),
  ],
  'mu-prism-mio': [
    move('Heartbreaker', 1.4, 1.35, 'body', lob('prism-heart', { y: 1.25, spin: 1, big: 1.3 })),
    move('Pop Shove', 1.05, 0.8, 'push', shove(1.35)),
    move('Glitter Kick', 1.2, 0.96, 'head', burst(roundhouse(L, 1.42), 'sparks', { y: 1.5, far: 0.95 })),
  ],
  'mu-prism-aza': [
    move('Keytar Solo', 1.2, 1.15, 'head', swipe('prism-keytar', { y: 1.45, far: 1.05 })),
    move('Octave Drop', 1.3, 1.1, 'crown', slam('prism-keytar', { far: 0.9, y: 1.6 })),
    move('Pitch Bend', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'mu-prism-lux': [
    move('Five, Six, Seven, Eight', 1.7, 0.8, 'head', flurry([punch(L), hook(R), knee(L), roundhouse(R, 1.35)])),
    move('Freestyle Flip', 1.4, 0.9, 'chin', flip()),
    move('Floor Work', 1.3, 0.98, 'swept', sweepKick(2)),
  ],
  'mu-briar-june': [
    move('Honky-Tonk', 1.3, 1.08, 'crown', slam('briar-guitar', { far: 0.9, y: 1.6 })),
    move('Boot Scoot', 0.95, 0.9, 'shin', roundhouse(R, 0.35)),
    move('Hold My Hat', 1, 0.78, 'chin', uppercut(L, 1.62)),
  ],
  'mu-briar-pike': [
    move('Clawhammer', 1.7, 0.95, 'daze', flurry([smack('briar-banjo', { y: 1.5, big: 0.9 }), smack('briar-banjo',
      { y: 1.6,
      up: 1, big: 0.9 })])),
    move('Porch Justice', 1.1, 1.05, 'body', poke('briar-banjo', { y: 1.15, far: 0.95 })),
    move('Old Dog’s Trick', 1.2, 0.98, 'swept', sweepKick()),
  ],
  'mu-briar-wren': [
    move('Bowstring', 1.5, 1.02, 'face', stab('briar-bow', { y: 1.5, times: 3, big: 1.1 })),
    move('Devil Went Down', 1.35, 1, 'spin', spun(smack('briar-bow', { y: 1.4, big: 1.2 }))),
    move('Fringe Benefit', 1.1, 0.98, 'body', kick(L, 1.1, 0.95, 0.25)),
  ],
  'mu-sol-alba': [
    move('Shake It Off', 1.5, 0.92, 'head', flurry([smack('sol-maraca', { y: 1.5, big: 1.5 }), smack('sol-maraca',
      { y: 1.5,
      side: L, big: 1.5 })])),
    move('Copper Sunburst', 1.5, 1.5, 'ears', blare('sol-mic', 'siren', { rx: -0.4, big: 1.2 })),
    move('Ruffle Turn', 1.35, 0.96, 'spin', roundhouse(R, 1.2, 2, 0.25)),
  ],
  'mu-sol-teo': [
    move('Hot Air', 1.5, 1.4, 'push', blast('sol-treble', 'mist', { y: 1.4, big: 0.8 })),
    move('Squeezebox', 1.25, 0.88, 'body', bash('sol-treble', { y: 1.2, from: 1.3, w: 0.2, big: 1.1 })),
    move('Last Waltz', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'mu-sol-nico': [
    move('More Cowbell', 1.15, 0.95, 'crown', smack('sol-guiro', { y: 1.6, up: 1, big: 1.8 })),
    move('Double Time', 1.7, 0.95, 'body', stab('axle-stick', { y: 1.15, times: 5, big: 1.4 })),
    move('Belly Laugh', 1, 0.74, 'push', leap(shove(1.15), 0.12)),
  ],
  'mu-mile-marker': [
    move('Exit Ninety-One', 1.5, 1.4, 'head', boomerang('mile-record')),
    move('Boom', 1, 0.86, 'body', punch(R, 1.12, 0.78)),
    move('Bap', 1.5, 0.76, 'head', flurry([hook(L), hook(R), uppercut(R)])),
  ],
  'mu-cherry-toll': [
    move('Time’s Up', 1.3, 1.1, 'head', swing('cherry-watch', { y: 1.45, big: 2 })),
    move('Pay the Toll', 1.1, 0.95, 'crown', smack('cherry-mic', { y: 1.6, up: 1, big: 1.7 })),
    move('Braid Lash', 1.3, 1.3, 'spin', whip('cord', { y: 1.45 })),
  ],
  'mu-fog-index': [
    move('White Noise', 1.5, 1.5, 'ears', blare('fog-mic', 'siren', { rx: -0.3, big: 1.2 })),
    move('Whiteout', 1.5, 1.35, 'daze', burst(lob('puff', { big: 0.9, spin: 1 }), 'puff', { big: 2.6 })),
    move('Hard Reset', 1.3, 0.9, 'crown', bash('fog-vocoder', { y: 1.72, from: 1.85, w: 0.22, big: 1.1 })),
  ],
};