// Nobody else fights like this: three moves for each trade, out of whatever that trade carries. Emergency services,
// public works and transit.
import { L, R } from '../pose.js';
import { move } from './shared.js';
import { axeKick, flurry, headbutt, hook, kick, knee, leap, punch, shoulderThrow, shove, spun,
  sweepKick, uppercut } from './unarmed.js';
import { bash, blare, burst, lob, poke, scoop, slam, smack, spray, stab, stomp, swipe } from './weapons.js';

export const STREET_FIGHTS = {
  'Patrol Officer': [
    move('Torch in the Eyes', 1.1, 1.05, 'face', smack('torch', { y: 1.5, big: 1.5 })),
    move('Shoulder Barge', 1, 0.5, 'push', flurry([shove(1.25), hook(L, 1.3, true)])),
    move('Take Them Down', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'Firefighter': [
    move('Hose Blast', 1.7, 1.5, 'push', spray('nozzle', 'jet', { y: 1.2 })),
    move('Axe Handle', 1.2, 1.1, 'crown', slam('axe', { far: 0.85, y: 1.5 })),
    move('Door Kick', 1.05, 0.98, 'launch', kick(R, 1.05, 0.95)),
  ],
  'Paramedic': [
    move('Kit Swing', 1.05, 0.95, 'head', smack('medkit', { y: 1.5, big: 1 })),
    move('Clear!', 1.2, 0.8, 'launch', burst(shove(1.25), 'pow', { y: 1.25, far: 0.8, big: 1.3 })),
    move('Sedative', 1, 0.9, 'daze', stab('syringe', { y: 1.35, big: 2 })),
  ],
  'Traffic Agent': [
    move('Hard Stop', 0.95, 0.86, 'push', punch(L, 1.4, 0.78)),
    move('Wand Flurry', 1.5, 1, 'head', stab('wand', { y: 1.4, times: 4, big: 1.3 })),
    move('Turn Signal', 1.25, 1, 'spin', spun(smack('wand', { y: 1.45, big: 1.4 }))),
  ],
  'Sanitation': [
    move('Bag Swing', 1.15, 1, 'spin', smack('sack', { y: 1.3, reach: 0.62, big: 0.8 })),
    move('Trash Compactor', 1.2, 0.8, 'crown', bash('sack', { y: 1.5, from: 1.75, z: 0.72 })),
    move('Curbside Pickup', 1.4, 1.35, 'push', lob('sack', { y: 1.2, arc: 0.3, low: true, big: 0.85, spin: 2 })),
  ],
  'Road Crew': [
    move('Jackhammer Quake', 1.5, 1.05, 'swept', stomp('jackhammer', { h: 1.04 })),
    move('Cone Punch', 1, 0.95, 'head', stab('cone', { y: 1.5, big: 1 })),
    move('Coned Off', 1.25, 1.35, 'crown', lob('cone', { y: 1.95, arc: 0.45, spin: 0, big: 1 })),
  ],
  'Parks Gardener': [
    move('Leg Rake', 1.15, 1.25, 'swept', swipe('rake', { y: 0.25, far: 1.4 })),
    move('Stand on the Rake', 1.1, 1.15, 'head', scoop('rake', { far: 1.25 })),
    move('Compost Toss', 1.2, 1.35, 'face', lob('puff', { y: 1.5, count: 3, big: 1, spin: 1 })),
  ],
  'Street Cleaner': [
    move('Clean Sweep', 1.1, 1.25, 'swept', swipe('broom', { y: 0.2, far: 1.35 })),
    move('Bristles First', 1.2, 1.3, 'face', poke('broom', { y: 1.5, times: 2 })),
    move('Whirling Broom', 1.45, 1.2, 'spin', spun(swipe('broom', { y: 1.4 }), 2)),
  ],
  'Power Lineworker': [
    move('High Voltage', 1.3, 1.45, 'launch', burst(poke('hotstick', { y: 1.3, far: 1.05 }), 'pow', { y: 1.3,
      far: 1.4, big: 1.5 })),
    move('Line Drop', 1.25, 1.2, 'crown', slam('hotstick', { far: 1.2, y: 1.6 })),
    move('Climbing Kick', 1.2, 0.9, 'chin', leap(kick(R, 1.35, 0.8), 0.6)),
  ],
  'Water Mains': [
    move('Valve Key Slam', 1.25, 1.1, 'crown', slam('key', { far: 1.05, y: 1.55 })),
    move('Burst Main', 1.6, 1.5, 'launch', spray('nozzle', 'jet', { y: 0.95 })),
    move('Quarter Turn', 1.15, 1.15, 'spin', swipe('key', { y: 1.2, far: 1.15, dir: -1 })),
  ],
  'Sewer Tech': [
    move('Manhole Frisbee', 1.3, 1.35, 'body', lob('cover', { y: 1.2, spin: 5, arc: 0.05, low: true, big: 0.85 })),
    move('Manhole Shield', 1.1, 0.85, 'push', bash('cover', { y: 1.3, rx: 1.4, big: 0.9 })),
    move('Wellington Boot', 1, 0.95, 'body', kick(R, 0.85)),
  ],
  'Gas Fitter': [
    move('Pipe Wrench', 1.05, 1, 'head', smack('wrench', { y: 1.5, big: 1.4 })),
    move('Tighten Up', 1.2, 0.95, 'shin', smack('wrench', { y: 0.55, dir: -1, big: 1.4 })),
    move('Gas Leak', 1.4, 1.35, 'daze', lob('puff', { y: 1.4, count: 4, big: 1.4, spin: 1, arc: 0.3 })),
  ],
  'Bus Driver': [
    move('Doors Closing', 1.05, 0.72, 'ears', flurry([hook(L, 1.5), hook(R, 1.5)])),
    move('Express Service', 1.3, 0.6, 'launch', leap(knee(R), 0.35)),
    move('Mind the Step', 1.05, 0.95, 'swept', sweepKick(1)),
  ],
  'Subway Conductor': [
    move('All Clear', 0.95, 0.86, 'chin', uppercut(L, 1.72)),
    move('Stand Clear', 1, 0.98, 'push', kick(R, 1.0)),
    move('Whistle Stop', 1.4, 1.5, 'ears', blare('', 'siren', { y: 1.5 })),
  ],
  'Track Worker': [
    move('Spike Driver', 1.35, 1.0, 'crown', slam('sledge', { far: 0.9, y: 1.55 })),
    move('Third Rail', 1.35, 1.15, 'launch', scoop('sledge', { far: 1 })),
    move('Sleeper Swing', 1.2, 1.1, 'spin', swipe('sledge', { y: 1.15, far: 1.05 })),
  ],
  'Station Agent': [
    move('Announcement', 1.6, 1.5, 'ears', blare('megaphone', 'siren')),
    move('Megaphone Uppercut', 1.05, 0.9, 'chin', smack('megaphone', { y: 1.4, up: 1, big: 1 })),
    move('Ticket Punch', 0.9, 0.86, 'body', punch(R, 1.15, 0.76)),
  ],
  'College Student': [
    move('Textbook Finish', 1.1, 0.85, 'crown', bash('book', { y: 1.55, from: 1.8, w: 0.13 })),
    move('Backpack Spin', 1.25, 0.7, 'spin', spun(hook(R, 1.3, true))),
    move('All-Nighter', 1.8, 0.78, 'daze', flurry([punch(L), punch(R), punch(L), hook(R), uppercut(L)])),
  ],
  'Office Commuter': [
    move('Hot Coffee', 1.15, 1.35, 'face', lob('cup', { y: 1.5, spin: 2, big: 1.2 })),
    move('Hang Up', 1, 0.8, 'head', smack('phone', { y: 1.5, big: 1.4 })),
    move('Running Late', 1.2, 0.95, 'push', leap(kick(R, 1, 0.9), 0.35)),
  ],
  'Retired Neighbor': [
    move('Release the Pigeons', 1.7, 1.35, 'face', lob('pigeon', { y: 1.5, count: 5, arc: 0.5, spin: 0.4, big: 1.1 })),
    move('In My Day', 1.1, 0.6, 'head', flurry([hook(R, 1.5, true), headbutt])),
    move('Bird Seed', 1.05, 0.9, 'crown', bash('paperbag', { y: 1.6, from: 1.75, w: 0.12 })),
  ],
  'Weekend Shopper': [
    move('Bag Barrage', 1.6, 0.95, 'head', flurry([smack('shopping', { y: 1.5, big: 1 }), smack('shopping', { y: 1.45,
      side: L,
      big: 1 }), smack('shopping', { y: 1.5, up: 1, big: 1 })])),
    move('Two for One', 1.35, 1, 'spin', spun(smack('shopping', { y: 1.35, reach: 0.6, big: 1 }), 2)),
    move('Final Sale', 1.05, 0.86, 'crown', axeKick),
  ],
};
