// Clubs, kitchens, shops, hotels, and everybody on the move.
import { BODY, L, R } from '../pose.js';
import { move } from './shared.js';
import { blast, boomerang, deathDrop, dive, flip, holding, rear, roll, swarm, swing, whip } from './stunts.js';
import { axeKick, backKick, backfist, flurry, headbutt, hook, kick, leap, punch, roundhouse, shoulderThrow, spun,
  uppercut } from './unarmed.js';
import { bash, blare, burst, lob, ram, slam, smack, stab, stomp, swipe } from './weapons.js';

export const NIGHT_FIGHTS = {
  'Stage Dancer': [
    move('High Kick Finale', 1.1, 0.96, 'head', roundhouse(L, 1.4)),
    move('Fan Dance', 1.4, 1.05, 'spin', spun(smack('plume', { y: 1.45, big: 0.9, reach: 0.6 }))),
    move('Curtain Call', 1.4, 0.9, 'chin', flip()),
  ],
  'Bartender': [
    move('Shaken, Not Stirred', 1.5, 0.95, 'head', stab('shaker', { y: 1.5, times: 3, big: 1.6 })),
    move('On the Rocks', 1.4, 1.35, 'face', lob('glass', { y: 1.5, count: 3, big: 1.2 })),
    move('Last Call', 1.1, 1.05, 'crown', smack('bottle', { y: 1.6, up: 1, big: 1.5 })),
  ],
  'Club DJ': [
    move('Scratch', 1.5, 0.76, 'face', flurry([hook(L), hook(R), hook(L, 1.52, true)])),
    move('Vinyl Frisbee', 1.5, 1.4, 'head', boomerang('record')),
    move('Bass Drop', 1.4, 1.3, 'launch', stomp('decks', { h: 0.95, w: 0.45, big: 0.9 })),
  ],
  'Bouncer': [
    move('Not on the List', 1, 0.92, 'push', punch(R, 1.35, 0.82)),
    move('Thrown Out', 2.1, 0.5, 'thrown', shoulderThrow),
    move('Velvet Rope', 1.3, 1.15, 'swept', ram('velvet', { y: 1, w: 0.42, far: 0.72, up: 0.3 })),
  ],
  'Cocktail Server': [
    move('Tray Service', 1.15, 0.9, 'face', bash('salver', { y: 1.5, from: 1.3, w: 0.2, rx: 1.4 })),
    move('Bottoms Up', 1.1, 0.66, 'chin', holding(uppercut(R), 'glass', { big: 1.4 })),
    move('Table Turn', 1.35, 0.96, 'spin', roundhouse(R, 1.25, 1)),
  ],
  'Lounge Singer': [
    move('High Note', 1.5, 1.5, 'ears', blare('mic', 'note', { rx: -0.4 })),
    move('Mic Stand Swing', 1.2, 1.2, 'head', swipe('micstand', { y: 1.45, far: 1.15 })),
    move('Encore', 1.7, 0.86, 'crown', flurry([punch(L), punch(R), smack('mic', { y: 1.6, up: 1, big: 1.6 })])),
  ],
  'Rock Guitarist': [
    move('Power Chord', 1.4, 1.4, 'ears', holding(blare('', 'note', { y: 1.3, h: 1.1 }), 'guitar', { side: BODY,
      rz: -1.1, x: -0.1, y: 1.05, z: 0.32 })),
    move('Guitar Smash', 1.3, 1.1, 'crown', slam('guitar', { far: 0.95, y: 1.6 })),
    move('Stage Dive', 1.35, 1, 'push', dive(0.5)),
  ],
  'Drag Artist': [
    move('Fan Clap', 1.3, 0.92, 'ears', flurry([smack('fan', { y: 1.5 }), smack('fan', { y: 1.5, side: L })])),
    move('Death Drop', 1.4, 0.95, 'chin', deathDrop),
    move('The Shade', 1.15, 0.95, 'daze', burst(stab('fan', { y: 1.5, big: 1.1 }), 'sparks', { y: 1.5, far: 1 })),
  ],
  'Tattoo Artist': [
    move('Needlework', 1.6, 0.92, 'body', stab('needle', { y: 1.2, times: 5, big: 1.6 })),
    move('Fresh Ink', 1.1, 0.86, 'face', burst(punch(R, 1.5), 'splash', { y: 1.5, far: 0.8, big: 0.8 })),
    move('Cover-Up', 1.2, 0.85, 'face', bash('sketchpad', { y: 1.5, from: 1.25, w: 0.14, big: 1.2 })),
  ],
  'Hair Stylist': [
    move('Snip Snip', 1.5, 0.92, 'face', stab('scissors', { y: 1.5, times: 4, big: 1.8 })),
    move('Blowout', 1.5, 1.4, 'push', blast('dryer', 'mist', { y: 1.4, big: 0.8, size: 1.2 })),
    move('Buzz Cut', 1.1, 0.92, 'crown', smack('dryer', { y: 1.65, up: 1, big: 1.5 })),
  ],
  'Runway Model': [
    move('Catwalk Kick', 1.05, 0.98, 'body', kick(L, 1.15, 0.95)),
    move('Strike a Pose', 1.5, 0.78, 'spin', flurry([hook(L, 1.5, true), backfist])),
    move('Stiletto Drop', 1.2, 0.86, 'crown', leap(axeKick, 0.3)),
  ],
  'Fashion Designer': [
    move('Measured Response', 1.3, 1.3, 'head', whip('tape', { y: 1.5 })),
    move('Pins and Needles', 1.5, 1.35, 'body', lob('needle', { y: 1.2, count: 5, spin: 0, big: 0.7 })),
    move('Cut on the Bias', 1.25, 0.95, 'spin', spun(smack('scissors', { y: 1.45, dir: -1, big: 2 }))),
  ],
  'Fine Dining Chef': [
    move('Frying Pan', 1.1, 1.05, 'head', smack('pan', { y: 1.5, big: 1.2 })),
    move('Flambé', 1.5, 1.4, 'face', blast('pan', 'flame', { y: 1.5, big: 0.6, rx: 1.2 })),
    move('Sauté', 1.1, 0.72, 'launch', holding(uppercut(R, 1.55), 'pan', { rx: 0.8 })),
  ],
  'Baker': [
    move('Rolling Pin', 1.15, 1, 'crown', smack('rollingpin', { y: 1.6, up: 1, big: 1.2 })),
    move('Stale Baguette', 1.25, 1.1, 'spin', spun(smack('loaf', { y: 1.45, big: 1.2 }))),
    move('Flour Bomb', 1.4, 1.35, 'face', burst(lob('sack', { big: 0.4 }), 'puff', { big: 2.4 })),
  ],
  'Florist': [
    move('Thorns', 1.4, 1.02, 'body', stab('flower', { y: 1.2, times: 3, big: 2 })),
    move('Bouquet Toss', 1.35, 1.35, 'face', lob('bouquet', { spin: 2, big: 1.4 })),
    move('Petal Storm', 1.6, 1.3, 'daze', swarm('flower', { count: 7 })),
  ],
  'Fishmonger': [
    move('Wet Fish', 1.1, 1.05, 'head', smack('fish', { y: 1.5, big: 1.3 })),
    move('Catch of the Day', 1.5, 1.35, 'crown', lob('fish', { y: 1.65, arc: 0.6, spin: 2, big: 1.3 })),
    move('Fish Slapping Dance', 1.6, 1.02, 'face', flurry([smack('fish', { y: 1.5 }), smack('fish', { y: 1.5,
      side: L }), smack('fish', { y: 1.5 })])),
  ],
  'Hotel Housekeeper': [
    move('Pillow Fight', 1.5, 0.95, 'head', flurry([smack('pillow', { y: 1.5 }), smack('pillow', { y: 1.5,
      dir: -1 })])),
    move('Turndown Service', 2.1, 0.5, 'thrown', shoulderThrow),
    move('Feather Duster', 1.5, 1, 'face', stab('duster', { y: 1.5, times: 4 })),
  ],
  'Concierge': [
    move('Ring for Service', 1.4, 1.4, 'ears', blare('bell', 'siren', { rx: 0, big: 1.6, h: 1.35 })),
    move('Directions', 1.2, 0.78, 'spin', spun(punch(L, 1.45, 0.8))),
    move('Checkout Time', 1.35, 1.2, 'push', ram('podium', { y: 1.02, w: 0.3, far: 0.72, up: 0.25 })),
  ],
  'Casino Dealer': [
    move('Deal You In', 1.6, 1.35, 'face', lob('card', { count: 6, spin: 5, big: 1.5 })),
    move('House Always Wins', 1.5, 0.76, 'spin', flurry([hook(R), hook(L), backfist])),
    move('All In', 1.4, 1.35, 'body', lob('chips', { y: 1.15, count: 4, low: true, big: 1.3 })),
  ],
  'Cab Driver': [
    move('Road Rage', 1.7, 0.7, 'daze', flurry([punch(L), punch(L), punch(R), headbutt])),
    move('Meter Running', 1.8, 0.88, 'shin', flurry([roundhouse(R, 0.32), roundhouse(L, 0.32)])),
    move('Door Swing', 1.2, 0.98, 'push', backKick(1)),
  ],
  'Airline Pilot': [
    move('Final Approach', 1.4, 1, 'push', dive(0.6)),
    move('Carry-On', 1.25, 1.1, 'head', swing('rollcase', { y: 1.4, big: 0.75 })),
    move('Turbulence', 1.6, 0.96, 'spin', roundhouse(L, 1.2, 2, 0.45)),
  ],
  'Flight Attendant': [
    move('Emergency Exits', 1.3, 0.74, 'ears', flurry([hook(L), hook(R)])),
    move('Brace Position', 1.1, 0.62, 'body', headbutt),
    move('Fasten Your Seatbelt', 1.2, 0.95, 'pulled', bash('belt', { y: 1.35, from: 1.6, w: 0.24, big: 1.1 })),
  ],
  'Baggage Handler': [
    move('Lost Luggage', 1.4, 1.35, 'push', lob('suitcase', { y: 1.35, low: true, spin: 2, big: 0.9 })),
    move('Overhead Bin', 1.3, 0.9, 'crown', bash('suitcase', { y: 1.8, from: 1.88, w: 0.2 })),
    move('Excess Weight', 1.3, 1.05, 'spin', spun(swing('suitcase', { y: 1.35 }))),
  ],
  'Long Haul Trucker': [
    move('Tire Thumper', 1.15, 1.1, 'crown', smack('bat', { y: 1.6, up: 1, big: 1.2 })),
    move('Air Horn', 1.5, 1.5, 'ears', blare('', 'siren', { h: 1.8 })),
    move('Eighteen Wheels', 1.35, 1.3, 'swept', roll('tyre')),
  ],
  'Bike Messenger': [
    move('Track Stand', 1.35, 1.1, 'launch', rear('bike', { crank: 0.2, bars: 1.03, far: 0.42 })),
    move('U-Lock', 1.05, 0.95, 'head', smack('ulock', { y: 1.5, big: 1.4 })),
    move('Signed For', 1.15, 0.98, 'body', kick(L, 1.1, 0.95, 0.25)),
  ],
  'Private Chauffeur': [
    move('Your Car Awaits', 2.1, 0.5, 'thrown', shoulderThrow),
    move('White Gloves', 1.4, 0.74, 'head', flurry([hook(R, 1.5), hook(L, 1.5)])),
    move('Name Sign', 1.15, 0.95, 'crown', smack('namecard', { y: 1.6, up: 1, big: 1.1 })),
  ],
};
