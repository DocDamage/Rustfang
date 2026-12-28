// Artists, animals and hobbies, and then everybody who serves: the forces, the agencies and the courts.
import { BODY, L, R } from '../pose.js';
import { move } from './shared.js';
import { blast, boomerang, dive, flip, holding, sic, swarm, swing, vault, whip } from './stunts.js';
import { axeKick, backKick, backfist, flurry, headbutt, hook, kick, knee, leap, punch, roundhouse, shove,
  shoulderThrow, spun, sweepKick, uppercut } from './unarmed.js';
import { bash, blare, burst, lasso, lob, poke, smack, stab, swipe } from './weapons.js';

export const SCENE_FIGHTS = {
  'Goth Clubber': [
    move('Cobweb Kick', 1.15, 0.96, 'head', roundhouse(L, 1.35)),
    move('Black Rose', 1.35, 1.02, 'body', stab('blackrose', { y: 1.2, times: 2, big: 1.8 })),
    move('Bat Swarm', 1.7, 1.3, 'daze', swarm('nightbat', { count: 7, big: 1.1 })),
  ],
  'Festival Fan': [
    move('Hula Hoop', 1.45, 1.1, 'pulled', lasso('hoop', 'line', { y: 1.3, far: 1.15 })),
    move('Mosh Pit', 1.4, 0.7, 'push', flurry([hook(R, 1.3, true), hook(L, 1.3, true), shove(1.25)])),
    move('Crowd Surf', 1.4, 1, 'crown', dive(0.7)),
  ],
  'Mural Painter': [
    move('Fresh Coat', 1.5, 1.4, 'face', blast('spraycan', 'paint', { y: 1.5, big: 1.2, h: 1.4 })),
    move('Paint Roller', 1.2, 1.2, 'face', swipe('roller', { y: 1.5, far: 1.2 })),
    move('Tagged', 1.05, 0.86, 'body', burst(punch(L, 1.15), 'splash', { y: 1.15, far: 0.9, big: 0.8 })),
  ],
  'Street Magician': [
    move('Pick a Card', 1.6, 1.35, 'face', lob('cards', { count: 4, spin: 4, big: 1.3 })),
    move('Abracadabra', 1.4, 1.05, 'daze', burst(stab('magicwand', { y: 1.45, big: 1.6 }), 'flash', { y: 1.5, far: 1.1,
      big: 1.5 })),
    move('Out of the Hat', 1.45, 1.2, 'face', holding(sic('rabbit', { y: 1.4, big: 1.4 }), 'tophat', { side: L })),
  ],
  'Dog Show Handler': [
    move('Best in Show', 1.45, 1.25, 'push', sic('poodle')),
    move('Show Lead', 1.3, 1.3, 'shin', whip('lead', { y: 0.45 })),
    move('Victory Lap', 1.4, 0.96, 'spin', roundhouse(R, 1.1, 1)),
  ],
  'Urban Angler': [
    move('Cast Off', 1.4, 1.35, 'pulled', whip('line', { y: 1.45 })),
    move('Rod Whip', 1.15, 1.2, 'head', smack('fishingrod', { y: 1.5, big: 0.55 })),
    move('The One That Got Away', 1.5, 1.35, 'crown', lob('fish', { y: 1.65, arc: 0.7, spin: 1, big: 1.1 })),
  ],
  'Vintage Collector': [
    move('Swing Dance', 2.1, 0.5, 'thrown', shoulderThrow),
    move('Antique Vase', 1.3, 0.85, 'crown', bash('vase', { y: 1.6, from: 1.85, w: 0.14 })),
    move('Golden Oldie', 1.5, 1.4, 'ears', holding(blare('', 'note', { y: 1.3, h: 1.2 }), 'gramophone', { side: BODY,
      z: 0.62, big: 0.85 })),
  ],
  'Backpacker': [
    move('Base Camp', 1.4, 1, 'push', vault('trekpole')),
    move('Trail Markers', 1.6, 1.15, 'body', poke('trekpole', { y: 1.2, far: 1.1, times: 3 })),
    move('Hitchhiker', 1.3, 0.66, 'chin', flurry([punch(R, 1.1), uppercut(L)])),
  ],
  'Chess Regular': [
    move('Checkmate', 1.25, 0.85, 'crown', bash('chessboard', { y: 1.65, from: 1.9, w: 0.2, rx: 1.4 })),
    move('Knight Fork', 1.4, 0.76, 'head', flurry([knee(R), hook(L)])),
    move('En Passant', 1.5, 1.35, 'body', lob('chessman', { y: 1.2, count: 5, big: 1.5 })),
  ],
  'Dog Groomer': [
    move('Brush Out', 1.5, 0.94, 'head', flurry([smack('brush', { big: 1.6 }), smack('brush', { dir: -1, big: 1.6 })])),
    move('No More Tears', 1.5, 1.35, 'face', burst(lob('bubbles', { count: 3, big: 1 }), 'splash', { big: 0.8 })),
    move('Groomed to Bite', 1.35, 1.15, 'shin', sic('poodle', { y: 0.12 })),
  ],
};

export const DUTY_FIGHTS = {
  'Army Soldier': [
    move('Drop and Give Me Twenty', 1.35, 0.98, 'swept', sweepKick(2)),
    move('Boot Camp', 1.1, 1, 'push', kick(R, 1.05, 0.95, 0.15)),
    move('Hurry Up and Wait', 1.7, 0.7, 'chin', flurry([punch(L), punch(L), punch(R, 1.2), uppercut(R)])),
  ],
  'Marine': [
    move('Oorah', 1.4, 1.5, 'ears', blare('', 'siren')),
    move('First to Fight', 1.05, 0.86, 'head', leap(punch(R, 1.45, 0.8), 0.25)),
    move('Always Faithful', 1.6, 0.66, 'chin', flurry([punch(L, 1.1), knee(R), uppercut(R)])),
  ],
  'Navy Sailor': [
    move('Anchors Aweigh', 1.25, 0.66, 'launch', leap(uppercut(L, 1.75), 0.4)),
    move('Hornpipe', 1.6, 0.88, 'shin', flurry([roundhouse(R, 0.35), roundhouse(L, 0.35), kick(R, 0.4, 0.85)])),
    move('Bosun Calling', 1.45, 1.5, 'ears', blare('whistle', 'note', { h: 1.5, rx: 0, big: 1.4 })),
  ],
  'Air Force': [
    move('Air Superiority', 1.55, 1.4, 'crown', boomerang('drone', { y: 1.75, big: 0.8 })),
    move('Mach One', 1.6, 0.78, 'head', flurry([punch(L), punch(R), punch(L), punch(R)])),
    move('Aim High', 1.2, 0.86, 'chin', leap(kick(R, 1.35, 0.82), 0.3)),
  ],
  'Coast Guard': [
    move('Searchlight', 1.35, 1, 'daze', burst(bash('lamp', { y: 1.42, from: 1.2, w: 0.17 }), 'flash', { y: 1.5, far: 1,
      big: 1.7 })),
    move('Rough Seas', 1.5, 0.78, 'push', flurry([shove(1.15), shove(1.4)])),
    move('Always Ready', 1.3, 1, 'body', backKick(1.1, 0.3)),
  ],
  'Space Force': [
    move('Liftoff', 1.4, 0.66, 'launch', leap(uppercut(R, 1.75), 0.7)),
    move('Zero Gravity', 1.5, 0.92, 'chin', flip(-1, 1.05)),
    move('One Small Step', 1.05, 0.9, 'shin', kick(L, 0.4, 0.85)),
  ],
  'Army Officer': [
    move('About Face', 1.15, 0.78, 'spin', backfist),
    move('Dressing Down', 1.6, 0.74, 'face', flurry([hook(R), hook(L), hook(R)])),
    move('That Is an Order', 1.05, 0.92, 'push', punch(R, 1.32, 0.84)),
  ],
  'Fighter Pilot': [
    move('Dogfight', 1.7, 0.7, 'head', flurry([punch(L, 1.2), punch(R), hook(L), hook(R, 1.52, true)])),
    move('Afterburner', 1.35, 1, 'push', burst(backKick(1.2, 0.35), 'sparks', { y: 1.2, far: 1, big: 1.8 })),
    move('Ejection Seat', 1.3, 0.55, 'launch', leap(knee(R), 0.8)),
  ],
  'Combat Medic': [
    move('Field Hospital', 1.15, 1.05, 'head', swing('medkit', { y: 1.45 })),
    move('Pressure Bandage', 1.35, 1.3, 'pulled', whip('tape', { y: 1.4 })),
    move('Vital Signs', 1.5, 0.76, 'body', flurry([punch(L, 1.15), punch(R, 1.15), punch(L, 1.15)])),
  ],
  'Military Police': [
    move('Nightstick', 1.1, 1.05, 'head', smack('baton', { y: 1.5, big: 1.2 })),
    move('Checkpoint', 1.35, 1, 'body', stab('baton', { y: 1.15, times: 2 })),
    move('Zero Tolerance', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'Flight Deck Crew': [
    move('Marshalling', 1.5, 1, 'crown', flurry([smack('wand', { side: L }), smack('wand', { y: 1.6, up: 1 })])),
    move('Arresting Wire', 1.35, 1.3, 'swept', whip('cord', { y: 0.35 })),
    move('Cleared for Takeoff', 1.25, 0.9, 'launch', leap(kick(R, 1.2, 0.88), 0.55)),
  ],
  'Honor Guard': [
    move('Show the Colors', 1.35, 1.15, 'face', swipe('colors', { y: 1.4, far: 1.15 })),
    move('Present Arms', 1.35, 0.66, 'chin', flurry([uppercut(L), uppercut(R)])),
    move('Eyes Right', 0.95, 0.7, 'head', hook(R, 1.55)),
  ],
  'FBI Agent': [
    move('Federal Badge', 1.05, 0.88, 'face', stab('badge', { y: 1.5, big: 2 })),
    move('Undercover', 1.25, 0.98, 'swept', sweepKick(1)),
    move('Most Wanted', 1.5, 0.66, 'chin', flurry([punch(L), punch(R), uppercut(L)])),
  ],
  'CIA Officer': [
    move('Classified', 1.2, 0.85, 'face', bash('newspaper', { y: 1.5, from: 1.3, w: 0.26 })),
    move('Plausible Deniability', 1.25, 1, 'body', backKick(1.1)),
    move('Dead Drop', 1.25, 0.86, 'crown', leap(axeKick, 0.2)),
  ],
  'SWAT Officer': [
    move('Riot Shield', 1.2, 0.86, 'push', bash('riotshield', { y: 1.15, from: 1.05, w: 0.18 })),
    move('Open Up!', 1.15, 1, 'body', kick(R, 0.95, 0.95)),
    move('Flash Bang', 1.45, 1.35, 'daze', burst(lob('water', { big: 0.8 }), 'flash', { y: 1.5, big: 2.2 })),
  ],
  'Federal Marshal': [
    move('Cuffed', 1.45, 1.2, 'pulled', lasso('cuffs', 'line', { y: 1.2, far: 1.2 })),
    move('Wanted Poster', 1.15, 0.85, 'face', bash('poster', { y: 1.5, from: 1.3, w: 0.14 })),
    move('End of the Trail', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'Trial Judge': [
    move('Sustained', 1.1, 0.98, 'crown', smack('gavel', { y: 1.65, up: 1, big: 1.8 })),
    move('Overruled', 1.25, 0.98, 'spin', spun(smack('gavel', { y: 1.45, big: 1.8 }))),
    move('Consecutive Sentences', 1.7, 0.98, 'crown', flurry([1, 2, 3].map(() => smack('gavel', { y: 1.65, up: 1,
      big: 1.8 })))),
  ],
  'Prosecutor': [
    move('Exhibit A', 1.15, 0.95, 'face', swing('exhibit', { y: 1.45, big: 1.5 })),
    move('Cross-Examination', 1.6, 0.8, 'head', flurry([punch(R), punch(L), punch(R), punch(L)])),
    move('I Rest My Case', 1.2, 1, 'crown', swing('briefcase', { y: 1.65, up: 1 })),
  ],
  'Defense Lawyer': [
    move('Objection!', 1, 0.9, 'push', punch(R, 1.45, 0.86)),
    move('Reasonable Doubt', 1.35, 0.62, 'daze', flurry([hook(L), headbutt])),
    move('Motion to Dismiss', 1.1, 0.98, 'push', kick(L, 1, 0.95)),
  ],
  'Public Defender': [
    move('Case Load', 1.35, 0.85, 'crown', bash('files', { y: 1.6, from: 1.85, w: 0.16 })),
    move('Paper Trail', 1.6, 1.35, 'face', lob('folder', { count: 5, spin: 2 })),
    move('Overworked', 1.8, 0.72, 'daze', flurry([punch(L, 1.2), punch(R, 1.2), hook(L), hook(R), uppercut(L)])),
  ],
};
