// Everything there is to practise. Steps: action names, or plain words in capitals.
import { CAR_MOVES } from '../config/car-moves.js';
import { MEAT } from '../config/crowd.js';
import { KITS } from '../config/kits.js';
import { SUPERS } from '../config/supers.js';
import { ULTIMATES } from '../config/ultimates.js';
import { SIGNATURES } from './signatures.js';

// `id` is the move that ends the combo; what it is called depends on whose it is.
const COMBOS = [
  { id: 'rushEnder', steps: ['light', 'light', 'light', 'light'], note: 'Ends in knockback' },
  { id: 'uppercut', steps: ['light', 'light', 'heavy'], note: 'Sends them up' },
  { id: 'groundSlam', steps: ['light', 'heavy', 'heavy'], note: 'Guard break, then slam' },
  { id: 'haymaker', steps: ['HOLD', 'heavy'], note: 'Charged blow' },
  { id: 'spike', steps: ['AIR', 'light', 'light', 'heavy'], note: 'Smashes them down' },
  { id: 'sweep', steps: ['dash', 'light', 'heavy'], note: 'Lunge, then sweep' },
  { id: 'tearDown', steps: ['WALL', 'heavy'], note: 'Rips them off the wall' },
  { name: 'Burst Through', steps: ['light', 'light', 'transform'], note: 'Finish as a car' },
  { name: 'Skyway Ram', steps: ['light', 'light', 'heavy', 'transform'], note: 'Ram them out of the air' },
  { id: 'hoodSmash', steps: ['RAM', 'transform', 'heavy'], note: 'Scoop, then smash' },
  { id: 'spinKick', steps: ['DRIFT', 'transform'], note: 'Spinning kick' },
  { name: 'Car Drop Slam', steps: ['CAR JUMP', 'transform', 'heavy'], note: 'Falling slam' },
];

/** `book` is the fighter's own (see the books folder). */
export const combosOf = (id, book) => [
  ...COMBOS.map((combo) => ({ ...combo, name: combo.name ?? book.ids.get(combo.id).label })),
  ...SIGNATURES[id].combos.map((combo) => ({ ...combo, note: `Signature. ${combo.note}` })),
];

/** With something, or somebody, in both hands. */
export const GRAB_MOVES = [
  { name: 'Grab', steps: ['grab'], note: 'Lampposts, signs, dumpsters, buses, lumps of wall, torn-off parts' },
  { name: 'Batter Up', steps: ['HOLDING', 'light', 'light'], note: 'Swing it until it breaks' },
  { name: 'Special Delivery', steps: ['HOLDING', 'heavy'], note: 'Throw it. Buses and dumpsters hit hardest' },
  { name: 'Bolt it on', steps: ['HOLDING A PART', 'transform'], note: 'Garage parts, anybody\'s. Yours for the match' },
  { name: 'Patch up', steps: ['ARM OR WHEEL GONE', 'move'], note: 'Go over any loose part. It never quite fits' },
  { name: 'Grapple', steps: ['NEAR A RIVAL', 'grab'], note: 'Drag a robot into a wall or lift a car. Heavy throws.' },
  { name: 'Break free', steps: ['GRABBED', 'transform', 'transform'], note: 'Hammer it to burst out of their hands' },
];

/** Supers and ultimates of one fighter. */
function ownMoves(id) {
  const { notes } = SIGNATURES[id];
  const { car, robot, carUlt, robotUlt } = KITS[id];
  return [
    { name: MEAT[id].name, steps: ['CAR', 'HIT PEOPLE', 'grab'], note: notes.meat, own: true },
    { name: SUPERS[car].name, steps: ['CAR', 'super'], note: notes[car], own: true },
    { name: SUPERS[robot].name, steps: ['ROBOT', 'super'], note: notes[robot], own: true },
    { name: ULTIMATES[carUlt].name, steps: ['CAR', 'FULL RAGE', 'ultimate'], note: notes[carUlt], own: true },
    { name: ULTIMATES[robotUlt].name, steps: ['ROBOT', 'FULL RAGE', 'ultimate'], note: notes[robotUlt], own: true },
  ];
}

const WAYS = { neutral: [], ahead: ['STEER AHEAD'], back: ['STEER BACK'], side: ['STEER ASIDE'], air: ['CAR JUMP'] };

/** What a car does with its attack button. Empty for whoever keeps to ramming. */
export const carMoves = (id) => Object.entries(CAR_MOVES[id] ?? {}).map(([way, { name, note }]) => (
  { name, steps: [...WAYS[way], 'carMove'], note, own: true }));

/** The big moments: supers, chasing, clashing, dying hard, finishing and the Rage meter. */
export const bigMoves = (id) => [
  ...ownMoves(id),
  { name: 'Chase', steps: ['LAUNCH', 'dash'], note: 'Within 0.6 seconds. Dash after them, or flip and drive' },
  { name: 'Through the floor', steps: ['ROOFTOP', 'AIR', 'heavy'], note: 'A heavy spike goes down three floors' },
  { name: 'Falling fight', steps: ['THEY CLIMB', 'light'], note: 'Pulls you both off. Stay on top, or flip away' },
  { name: 'Clash', steps: ['TWO HEAVIES MEET', 'heavy'], note: 'Wait for the signal, then be first' },
  { name: 'Last Gasp', steps: ['BURNING', 'light'], note: 'Once a match. Hit somebody within 3 seconds to live' },
  { name: 'Finisher', steps: ['UNDER 15%', 'finisher'],
    note: SIGNATURES[id].notes.finisher + ' Hold sideways or get behind them for a different finish.' },
];

const GEAR_NOTES = {
  vtol: 'Fire the vertical jets to hover and steer under power',
  rockets: 'Fly on both exhausts while the turbo lasts', skates: 'Skate along walls and rooftops',
  wings: 'The shroud opens: glide, dive and swoop', hook: 'Fires the crane hook and swings you from it',
  hover: 'Blows the vacuum down to hover and bounce', meatball: 'Curl up, leap high, land like a wrecking ball',
};

/** Getting about, dodging and parrying. GEAR stands for the fighter's own signature move. */
export const travelMoves = (traversal) => [
  { name: traversal.label, steps: ['AIR', 'HOLD', 'jump'], note: GEAR_NOTES[traversal.gear], own: true },
  { name: traversal.flips > 1 ? 'Double air flip' : 'Air flip', steps: ['AIR', 'jump'], note: 'Goes where you steer' },
  { name: 'Slide', steps: ['HOLD', 'dash'], note: 'Fits under low gaps' },
  { name: 'Climb and wall run', steps: ['WALL', 'move'], note: 'Run at it, or along it at speed' },
  { name: 'Bar or rope swing', steps: ['BAR', 'jump'], note: 'Leap at one to grab it, jump to fling off' },
  { name: 'Shield', steps: ['shield'], note: 'Blocks for half a second. Raised at the last moment it parries' },
  { name: 'Combo break', steps: ['HIT', 'shield'], note: 'Blasts them off you for 50 turbo' },
  { name: 'Dodge', steps: ['move', 'shield'], note: 'Rolls, cartwheels, handsprings, wall dodges' },
  { name: 'Car sidestep', steps: ['CAR', 'move', 'shield'], note: 'Barrel-rolls over trouble' },
];
