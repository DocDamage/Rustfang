// Whoever comes when called, and whoever has the day off to spend on wheels, waves and weights.
import { L, R } from '../pose.js';
import { move } from './shared.js';
import { blast, boomerang, dive, flip, holding, rear, sic, swing, whip } from './stunts.js';
import { backKick, backfist, flurry, headbutt, hook, kick, leap, punch, roundhouse, shove, shoulderThrow,
  sweepKick, uppercut } from './unarmed.js';
import { bash, burst, lob, slam, smack, spray, stab, swipe } from './weapons.js';

export const CALL_FIGHTS = {
  'Veterinarian': [
    move('Just a Little Pinch', 1.05, 0.92, 'body', stab('syringe', { y: 1.1, big: 1.8 })),
    move('Cone of Shame', 1.25, 0.8, 'crown', bash('cone', { y: 1.8, from: 1.88, w: 0.15 })),
    move('Nine Lives', 1.4, 1.2, 'face', sic('cat', { y: 1.35 })),
  ],
  'Dog Walker': [
    move('Heel!', 1.1, 0.95, 'shin', backKick(0.4)),
    move('Tangled Leads', 1.35, 1.3, 'swept', whip('lead', { y: 0.35 })),
    move('Fetch', 1.45, 1.25, 'push', sic('dog')),
  ],
  'News Reporter': [
    move('Breaking News', 1.1, 0.96, 'head', smack('newsmic', { y: 1.5, big: 1.5 })),
    move('No Comment', 1, 0.8, 'push', shove(1.42)),
    move('Live at Five', 1.7, 0.95, 'face', stab('newsmic', { y: 1.5, times: 5, big: 1.2 })),
  ],
  'Photographer': [
    move('Flash Bulb', 1.3, 1, 'daze', burst(stab('camera', { y: 1.5, big: 1.2 }), 'flash', { y: 1.5, far: 0.95,
      big: 1.5 })),
    move('Tripod', 1.25, 1.15, 'head', swipe('tripod', { y: 1.4, far: 1.1 })),
    move('Long Exposure', 1.8, 0.8, 'body', flurry([punch(L, 1.2), punch(R, 1.1), uppercut(L, 1.3)])),
  ],
  'Civil Attorney': [
    move('Cease and Desist', 1.15, 0.85, 'push', bash('folder', { y: 1.35, from: 1.1, w: 0.13, big: 1.2 })),
    move('Heavy Briefcase', 1.15, 1.05, 'head', swing('briefcase', { y: 1.45 })),
    move('Out-of-Court Settlement', 1.3, 0.55, 'daze', flurry([hook(R, 1.5, true), headbutt])),
  ],
  'Real Estate Agent': [
    move('Sold!', 1.3, 1.15, 'crown', slam('soldsign', { far: 1.05, y: 1.65 })),
    move('Open House', 1.1, 0.98, 'push', kick(R, 1.05, 0.92)),
    move('Closing Costs', 1.5, 0.95, 'face', flurry([smack('folder', { y: 1.5, big: 1.2 }), smack('folder', { y: 1.5,
      dir: -1, big: 1.2 })])),
  ],
  'Fire Investigator': [
    move('Point of Origin', 1.05, 0.95, 'body', stab('magnifier', { y: 1.15, big: 1.7 })),
    move('Ash Cloud', 1.45, 1.35, 'face', burst(lob('puff', { count: 3, big: 0.6 }), 'puff', { big: 2 })),
    move('Burn Pattern', 1.35, 0.96, 'spin', burst(roundhouse(R, 1.2, 1), 'sparks', { y: 1.4, far: 1, big: 1.4 })),
  ],
  'Detective': [
    move('Good Cop, Bad Cop', 1.4, 0.74, 'head', flurry([punch(L, 1.3, 0.6), hook(R)])),
    move('Interrogation Lamp', 1.3, 1, 'daze', burst(stab('torch', { y: 1.5, big: 1.3 }), 'flash', { y: 1.5, far: 1,
      big: 1.2 })),
    move('Case Closed', 1.1, 0.92, 'crown', smack('pad', { y: 1.65, up: 1, big: 2 })),
  ],
  'Private Security': [
    move('Radio Check', 1.1, 0.95, 'head', smack('radio', { y: 1.5, big: 1.6 })),
    move('Armlock', 2.1, 0.5, 'thrown', shoulderThrow),
    move('Night Shift', 1.4, 0.95, 'body', stab('torch', { y: 1.1, times: 3, big: 1.5 })),
  ],
  'Funeral Director': [
    move('Rest in Peace', 1.3, 0.85, 'crown', bash('wreath', { y: 1.65, from: 1.9, w: 0.2, rx: 1.4 })),
    move('Final Farewell', 1.15, 0.66, 'chin', uppercut(L, 1.7)),
    move('Six Feet Under', 1.3, 1.15, 'crown', slam('snowshovel', { far: 1.1, y: 1.65 })),
  ],
  'Steel Welder': [
    move('Arc Flash', 1.35, 0.98, 'face', burst(stab('welder', { y: 1.45 }), 'sparks', { y: 1.5, far: 1, big: 1.6 })),
    move('Spot Weld', 1.6, 0.98, 'body', burst(stab('welder', { y: 1.1, times: 3 }), 'sparks', { y: 1.1, far: 1 })),
    move('I-Beam', 1.4, 1.2, 'head', swipe('girder', { y: 1.4, far: 1.15 })),
  ],
  'Roofer': [
    move('Shingle Frisbee', 1.5, 1.4, 'head', boomerang('shingle', { rx: 1.57 })),
    move('Nail Gun', 1.6, 1.35, 'body', holding(lob('driver', { y: 1.15, count: 5, spin: 0, big: 0.6 }), 'nailgun',
      { rx: 0.1 })),
    move('Off the Roof', 1.45, 0.95, 'crown', dive(0.95)),
  ],
  'Locksmith': [
    move('Skeleton Key', 1.1, 0.98, 'body', stab('bigkey', { y: 1.2, big: 1.6 })),
    move('Deadbolt', 1.05, 0.98, 'push', kick(L, 1.05, 0.95)),
    move('Safe Landing', 1.4, 0.9, 'crown', bash('safe', { y: 1.6, from: 1.9, w: 0.24, big: 0.8 })),
  ],
  'Pest Control': [
    move('Fumigate', 1.5, 1.5, 'face', spray('sprayer', 'mist', { y: 1.45, both: false })),
    move('Swat', 1.05, 1.05, 'crown', smack('swatter', { y: 1.65, up: 1, big: 1.4 })),
    move('Roach Stomp', 1.1, 0.86, 'shin', burst(kick(R, 0.3, 0.8), 'puff', { y: 0.3, far: 0.9 })),
  ],
  'Beach Regular': [
    move('Beach Ball Spike', 1.35, 1.35, 'face', lob('beachball', { y: 1.5, arc: 0, spin: 1 })),
    move('Sand in the Eyes', 1.35, 1.35, 'daze', lob('puff', { y: 1.5, count: 4, low: true, big: 0.6 })),
    move('Towel Snap', 1.05, 1.1, 'body', smack('towel', { y: 1.1, big: 0.85 })),
  ],
  'Surfer': [
    move('Hang Ten', 1.4, 0.92, 'chin', flip(-1, 0.6)),
    move('Board Swing', 1.35, 1.15, 'head', swipe('surfboard', { y: 1.35, far: 1.05 })),
    move('Wipeout', 1.3, 1, 'swept', dive(0.12)),
  ],
  'Yacht Guest': [
    move('Champagne Cork', 1.5, 1.4, 'face', blast('bottle', 'jet', { y: 1.5, big: 0.4, rx: 1.2 })),
    move('Man Overboard', 2.1, 0.5, 'thrown', shoulderThrow),
    move('Boat Shoe', 1.1, 0.96, 'head', roundhouse(L, 1.3)),
  ],
  'Gym Regular': [
    move('Dumbbell Hook', 1.1, 0.76, 'head', holding(hook(R), 'dumbbell', { big: 1.2 })),
    move('Barbell Row', 1.35, 0.95, 'push', bash('barbell', { y: 1.3, from: 0.9, w: 0.36 })),
    move('Leg Day', 1.75, 0.98, 'body', flurry([kick(R, 0.5), kick(L, 0.8), kick(R, 1.1)])),
  ],
  'Yoga Instructor': [
    move('Warrior Three', 1.3, 0.98, 'body', backKick(1.25)),
    move('Flying Crane', 1.4, 0.92, 'chin', leap(kick(L, 1.3, 0.85), 0.5)),
    move('Downward Dog', 1.4, 0.92, 'crown', flip(1, 0.5)),
  ],
  'Roller Dancer': [
    move('Disco Inferno', 1.6, 0.76, 'spin', flurry([hook(L), hook(R), backfist])),
    move('Spinning Skate', 1.5, 0.96, 'head', roundhouse(R, 1.3, 3, 0.1)),
    move('Backwards Crossover', 1.3, 1, 'body', backKick(1.1, 0.25)),
  ],
  'BMX Rider': [
    move('Bunny Hop', 1.35, 1.1, 'push', rear('bmx', { up: 0.55 })),
    move('Tailwhip', 1.45, 1.1, 'spin', (p, u) => {
      rear('bmx', { up: 0.35 })(p, u);
      p.turn = -Math.PI * 2 * Math.min(1, Math.max(0, (u - 0.1) / 0.36));
    }),
    move('Over the Handlebars', 1.35, 0.95, 'crown', dive(0.7)),
  ],
  'Streetball Player': [
    move('Ankle Breaker', 1.25, 0.98, 'swept', sweepKick(1)),
    move('Slam Dunk', 1.4, 0.88, 'crown', leap(smack('volley', { y: 1.6, up: 1, reach: 0.7, big: 1.1 }), 0.6)),
    move('Chest Pass', 1.3, 1.35, 'push', lob('volley', { y: 1.2, arc: 0, spin: 1 })),
  ],
  'Motorcycle Rider': [
    move('Helmet First', 1.2, 0.8, 'crown', bash('helmet', { y: 1.65, from: 1.85, w: 0.13 })),
    move('Kickstart', 1.1, 0.88, 'shin', burst(kick(R, 0.45, 0.85), 'puff', { y: 0.4, far: 0.8 })),
    move('Burnout', 1.5, 1.35, 'launch', rear('motorbike', { crank: 0.3, bars: 1, far: 0.5, up: 0.45, run: 0.2 })),
  ],
  'Car Enthusiast': [
    move('Lug Wrench', 1.15, 1.05, 'head', smack('lugwrench', { y: 1.5, big: 1.3 })),
    move('Hubcap', 1.5, 1.4, 'head', boomerang('hubcap', { rx: 1.57 })),
    move('Wax On, Wax Off', 1.6, 0.74, 'ears', flurry([hook(R), hook(L), hook(R)])),
  ],
};
