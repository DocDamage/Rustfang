// City hall, schools, hospitals, deliveries, trades and shops.
import { L, R } from '../pose.js';
import { move } from './shared.js';
import { backKick, flurry, hook, kick, knee, leap, punch, roundhouse, shoulderThrow, spun, sweepKick,
  uppercut } from './unarmed.js';
import { bash, blare, burst, lasso, lob, punt, ram, slam, smack, spray, stab, swipe } from './weapons.js';

export const INDOOR_FIGHTS = {
  'City Clerk': [
    move('Denied', 0.95, 0.86, 'crown', smack('stamp', { y: 1.65, up: 1, big: 2 })),
    move('In Triplicate', 1.6, 0.9, 'face', stab('stamp', { y: 1.5, times: 3, big: 2 })),
    move('Paper Storm', 1.3, 1.35, 'face', lob('papers', { y: 1.45, count: 3, spin: 2, big: 1 })),
  ],
  'Building Inspector': [
    move('Condemned', 1.1, 0.85, 'crown', bash('clipboard', { y: 1.6, from: 1.8, w: 0.12, rx: 1.4 })),
    move('Structural Test', 1.05, 0.95, 'shin', roundhouse(R, 0.3)),
    move('Failed Inspection', 1.2, 0.9, 'spin', spun(smack('clipboard', { y: 1.45, big: 1.2 }))),
  ],
  'Social Worker': [
    move('Outreach', 1, 0.86, 'body', punch(R, 1.15, 0.78)),
    move('Leaflet Storm', 1.35, 1.35, 'face', lob('leaflet', { y: 1.5, count: 5, spin: 3, big: 1.3 })),
    move('Tough Love', 1.15, 0.5, 'daze', flurry([hook(R, 1.5, true), knee(R)])),
  ],
  'Court Officer': [
    move('Detector Slap', 1.05, 1, 'head', smack('detector', { y: 1.5, big: 1.3 })),
    move('Order! Order!', 1.4, 0.95, 'crown', flurry([smack('detector', { up: 1, y: 1.6 }), smack('detector', { up: 1,
      y: 1.6 })])),
    move('Contempt of Court', 2.1, 0.5, 'thrown', shoulderThrow),
  ],
  'School Teacher': [
    move('Pop Quiz', 1.4, 1.1, 'body', stab('pointer', { y: 1.25, times: 3, big: 1.2 })),
    move('Ruler Rap', 1, 1.1, 'crown', smack('pointer', { y: 1.6, up: 1, big: 1.3 })),
    move('Hit the Books', 1.15, 0.95, 'head', smack('shutbook', { y: 1.5, big: 1.4, reach: 0.6 })),
  ],
  'Librarian': [
    move('Overdue', 1.2, 0.85, 'crown', bash('books', { y: 1.6, from: 1.75, w: 0.13 })),
    move('Hardback Volley', 1.6, 1.35, 'body', lob('shutbook', { y: 1.3, count: 4, spin: 3, big: 1 })),
    move('Silence!', 1.4, 1.5, 'daze', blare('', 'siren', { y: 1.5 })),
  ],
  'Crossing Guard': [
    move('Stop Paddle', 1.05, 1.05, 'head', smack('paddle', { y: 1.5, big: 1.1 })),
    move('Full Stop', 1.1, 1.05, 'crown', smack('paddle', { y: 1.6, up: 1, big: 1.2 })),
    move('Look Both Ways', 1.5, 1, 'spin', flurry([smack('paddle', { y: 1.5 }), smack('paddle', { y: 1.5, dir: -1 })])),
  ],
  'Custodian': [
    move('Mop Up', 1.15, 1.2, 'face', swipe('mop', { y: 1.5, far: 1.2 })),
    move('Wet Floor', 1.25, 1.35, 'swept', punt('bucket', { y: 0.2, far: 1.3 })),
    move('Kick the Bucket', 1.3, 1.35, 'push', burst(punt('bucket', { y: 1.15, rest: 1 }), 'splash', { y: 1.2,
      far: 1.3, big: 1.8 })),
  ],
  'ER Nurse': [
    move('Booster Shot', 1, 0.9, 'body', stab('syringe', { y: 1, big: 2 })),
    move('Triage', 1.5, 0.78, 'head', flurry([punch(L, 1.5), knee(R), hook(L, 1.5)])),
    move('Chart Slap', 1, 0.9, 'head', smack('clipboard', { y: 1.5, dir: -1, big: 1.1 })),
  ],
  'Hospital Doctor': [
    move('Reflex Test', 0.95, 0.95, 'shin', kick(R, 0.4, 0.85)),
    move('Second Opinion', 1.3, 0.8, 'daze', flurry([punch(L, 1.52), punch(R, 1.52)])),
    move('X-Ray Vision', 1.15, 0.9, 'face', bash('film', { y: 1.55, from: 1.3, w: 0.18 })),
  ],
  'Public Health Inspector': [
    move('Contamination', 1.35, 1.35, 'daze', lob('puff', { y: 1.5, count: 3, spin: 1, big: 1.2 })),
    move('Flashlight Jab', 1.05, 0.95, 'face', stab('torch', { y: 1.55, times: 2, big: 1.4 })),
    move('Shut Down', 1.15, 0.86, 'crown', leap(smack('meter', { y: 1.65, up: 1, big: 1.5 }), 0.3)),
  ],
  'Animal Control': [
    move('In the Net', 1.3, 1.15, 'crown', slam('net', { far: 1.05, y: 1.7 })),
    move('Net Swing', 1.15, 1.2, 'spin', swipe('net', { y: 1.4, far: 1.2 })),
    move('Come Here, You', 1.5, 1.35, 'pulled', lasso('loop', 'line')),
  ],
  'Mail Carrier': [
    move('Special Delivery', 1.4, 1.35, 'face', lob('letters', { y: 1.5, count: 4, spin: 3, big: 1.1 })),
    move('Return to Sender', 1.2, 1, 'push', backKick(1.1)),
    move('Satchel Swing', 1.1, 0.95, 'head', smack('sack', { y: 1.45, reach: 0.6, big: 0.6 })),
  ],
  'Food Courier': [
    move('Five Star Kick', 1.15, 0.95, 'chin', leap(roundhouse(R, 1.35), 0.4)),
    move('Order Up', 1.2, 1.35, 'body', lob('paperbag', { y: 1.2, arc: 0.3, big: 1.1 })),
    move('Leave at the Door', 1.1, 1, 'swept', sweepKick(1)),
  ],
  'Fleet Mechanic': [
    move('Loose Spanner', 1.05, 0.9, 'head', smack('spanner', { y: 1.5, big: 2 })),
    move('Spanner in the Works', 1.2, 1.35, 'daze', lob('spanner', { y: 1.5, spin: 6, big: 2 })),
    move('Oil Change', 1.25, 1.1, 'swept', burst(sweepKick(1), 'splash', { y: 0.4, far: 1, big: 1.4 })),
  ],
  'Construction Worker': [
    move('Hammer Time', 1.1, 0.95, 'crown', smack('hammer', { y: 1.6, up: 1, big: 1.5 })),
    move('Plank Turn', 1.4, 1.2, 'spin', spun(swipe('plank', { y: 1.45, far: 1.3 }))),
    move('Nailed It', 1.45, 0.95, 'body', flurry([smack('hammer', { y: 1.2, big: 1.5 }), smack('hammer', { y: 1.5,
      big: 1.5 })])),
  ],
  'Street Vendor': [
    move('Hot Dog Barrage', 1.6, 1.35, 'face', lob('hotdog', { y: 1.5, count: 5, spin: 3, big: 1.4 })),
    move('Tray Bash', 1.1, 0.95, 'push', bash('tray', { y: 1.3, w: 0.24 })),
    move('Extra Mustard', 1.45, 1.4, 'face', spray('hotdog', 'line', { y: 1.5, both: false, big: 1.5 })),
  ],
  'Barista': [
    move('Double Shot', 1.35, 1.35, 'face', lob('cup', { y: 1.5, count: 2, spin: 2, big: 1.2 })),
    move('Steamed', 1.4, 1.35, 'face', lob('puff', { y: 1.5, count: 4, spin: 1, big: 1 })),
    move('Tamp Down', 1, 0.85, 'crown', smack('jug', { y: 1.6, up: 1, big: 1.6 })),
  ],
  'Hotel Door Attendant': [
    move('After You', 1.2, 0.98, 'push', burst(kick(R, 0.9, 0.95), 'puff', { y: 1, far: 1, big: 1 })),
    move('Revolving Door', 1.45, 0.75, 'spin', spun(hook(R, 1.45), 2)),
    move('Check Out', 1, 0.68, 'chin', uppercut(R, 1.75)),
  ],
  'Grocery Clerk': [
    move('Crate Crush', 1.25, 0.9, 'crown', bash('crate', { y: 1.65, from: 1.8, w: 0.24 })),
    move('Orange Volley', 1.6, 1.35, 'head', lob('volley', { y: 1.5, count: 6, spin: 2, big: 0.6 })),
    move('Clean-up, Aisle Two', 1.3, 1.15, 'swept', ram('crate', { y: 0.75, w: 0.24, far: 0.75 })),
  ],
};
