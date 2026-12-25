// The bike's body: tank, saddle, fender, frame tubes and swing arms. Same format as hellblock/front.js, placed from
// the bike's own centre line.
import { letters } from '../../parts/letters.js';
import { coil, joint } from '../../parts/mechanics.js';
import { box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { collar, mudguard } from './shell.js';

const UP = Math.PI / 2;

// Half a teardrop. Widest near the front, so standing on end it makes a V-shaped breastplate.
const drop = (w, low, high) => [[0, low], [w * 0.62, low], [w * 0.94, low + (high - low) * 0.3],
  [w, low + (high - low) * 0.55], [w * 0.86, high - (high - low) * 0.18], [w * 0.5, high - 0.008], [0, high]];

const TANK = [
  loft('body', [[-0.43, drop(0.06, -0.06, 0.0)], [-0.3, drop(0.13, -0.1, 0.06)], [-0.1, drop(0.21, -0.12, 0.115)],
    [0.12, drop(0.27, -0.125, 0.14)], [0.28, drop(0.265, -0.12, 0.135)], [0.38, drop(0.2, -0.1, 0.115)],
    [0.42, drop(0.12, -0.07, 0.085)]]),
  // Number, trim, knee cut-out and pinstripe.
  rod('body', [0.098, 0.098, 0.012, 'y', 24], [0.142, 0.129, 0.12],
    { decal: 'sawtoothNumber', turn: [0.02, 0, -0.26] }),
  box('stripe', [0.012, 0.03, 0.44], [0.262, 0.0, 0.16], { cut: 0, turn: [0, -0.02, 0] }),
  tube('shade', [[0.13, 0.03, -0.31], [0.215, 0.05, -0.1], [0.272, 0.062, 0.12], [0.262, 0.05, 0.3],
    [0.2, 0.03, 0.385]],
    0.012, { sides: 5 }),
  box('hide', [0.03, 0.12, 0.2], [0.185, -0.02, -0.16], { turn: [0, 0.36, 0], cut: 0.012 }),
  row(3, [0, 0, 0.055], box('dark', [0.034, 0.1, 0.01], [0.19, -0.02, -0.16], { turn: [0, 0.36, 0], cut: 0 })),
  // Bolts along the seam, petcock, fuel line and the bracket underneath.
  row(4, [0, 0, 0.15], rod('steel', [0.01, 0.01, 0.016, 'y', 6], [0.05, 0.135, 0.12])),
  box('dark', [0.16, 0.05, 0.56], [0.09, -0.12, 0.02]),
  rod('brass', [0.016, 0.016, 0.07, 'y', 8], [0.12, -0.17, -0.12]),
  box('brass', [0.05, 0.014, 0.014], [0.14, -0.19, -0.12]),
  tube('cable', [[0.12, -0.2, -0.12], [0.14, -0.25, -0.08], [0.1, -0.29, 0.0]], 0.01, { sides: 5 }),
];

const TANK_CONSOLE = [
  loft('stripe', [[-0.36, [[-0.045, 0], [0.045, 0], [0.03, 0.022], [-0.03, 0.022]]],
    [0.05, [[-0.075, 0], [0.075, 0], [0.056, 0.03], [-0.056, 0.03]]],
    [0.34, [[-0.055, 0], [0.055, 0], [0.04, 0.024], [-0.04, 0.024]]]]),
  // Twin filler caps, a small dial and a line of switches.
  ...[0.22, 0.04].flatMap((z) => [
    lathe('chrome', [[0, 0.06], [0.03, 0.058], [0.044, 0.046], [0.05, 0.02], [0.056, 0], [0, 0]], 'y', [0, 0.02, z]),
    box('steel', [0.07, 0.014, 0.016], [0, 0.084, z]), ring('steel', [0.05, 0.005, 'y', 14], [0, 0.044, z])]),
  rod('cream', [0.036, 0.036, 0.02, 'y', 16], [0, 0.036, -0.1]),
  ring('chrome', [0.037, 0.007, 'y', 16], [0, 0.046, -0.1]),
  box('stripe', [0.006, 0.004, 0.03], [0.006, 0.05, -0.092], { turn: [0, 0.6, 0], cut: 0 }),
  row(3, [0, 0, 0.045], box('chrome', [0.014, 0.03, 0.014], [0, 0.034, -0.21], { turn: [0.4, 0, 0], cut: 0.003 })),
  twin(row(5, [0, 0, 0.14], rod('steel', [0.008, 0.008, 0.012, 'y', 6], [0.05, 0.02, 0.0]))),
  box('dark', [0.13, 0.24, 0.56], [0, -0.12, -0.02]),
  row(5, [0, 0, 0.1], box('iron', [0.15, 0.2, 0.03], [0, -0.13, -0.02])),
];

const SADDLE = [
  loft('hide', [[-0.24, [[-0.16, 0.05], [0.16, 0.05], [0.17, 0.13], [0.1, 0.17], [-0.1, 0.17], [-0.17, 0.13]]],
    [-0.12, [[-0.17, -0.03], [0.17, -0.03], [0.175, 0.03], [0.1, 0.05], [-0.1, 0.05], [-0.175, 0.03]]],
    [0.1, [[-0.13, -0.035], [0.13, -0.035], [0.135, 0.02], [0.08, 0.038], [-0.08, 0.038], [-0.135, 0.02]]],
    [0.26, [[-0.05, -0.03], [0.05, -0.03], [0.05, 0.02], [0.03, 0.034], [-0.03, 0.034], [-0.05, 0.02]]]]),
  tube('stripe', [[0.17, 0.12, -0.24], [0.178, 0.02, -0.12], [0.14, 0.0, 0.1], [0.055, 0.0, 0.25], [-0.055, 0.0, 0.25],
    [-0.14, 0.0, 0.1], [-0.178, 0.02, -0.12], [-0.17, 0.12, -0.24]], 0.012, { sides: 5 }),
  box('stripe', [0.3, 0.09, 0.018], [0, 0.11, -0.255], { cut: 0.006 }),
  letters('body', 'OUCH', 0.05, [0, 0.11, 0]).map((dot) => (
    { ...dot, at: [-dot.at[0], dot.at[1], -0.266], size: [dot.size[0], dot.size[1], 0.012] })),
  row(5, [0.05, 0, 0], rod('chrome', [0.008, 0.008, 0.01, 'y', 6], [0, 0.056, -0.11])),
  twin(coil('spring', [0.1, 0.05], 0.034, 0.0, 0.11, 3, 0.01)).map((loop) => (
    { ...loop, turn: [UP + 0.18, 0, 0], at: [loop.at[0], -0.04 - loop.at[2], -0.14] })),
  twin(rod('iron', [0.012, 0.012, 0.14, 'y', 6], [0.1, -0.1, -0.14])),
  box('steel', [0.26, 0.03, 0.34], [0, -0.055, 0.02], { taper: [0.8, 1, 0.02] }),
];

// Long drag fender over the back wheel. On the robot it is the shell between the blades.
const REAR_FENDER = [
  mudguard(0.5, 0.36, 24, 158, { skirt: 0.1, steps: 14 }),
  // His name, painted along the crown where the chasing camera can read it.
  box('body', [0.17, 0.02, 0.15], [0, 0.544, 0], { decal: 'sawtoothNumber', cut: 0 }),
  twin(tube('chrome', [[0.185, 0.44, 0.2], [0.2, 0.28, 0.12], [0.2, 0.06, 0.0]], 0.012, { sides: 6 }),
    tube('chrome', [[0.185, 0.34, -0.34], [0.2, 0.2, -0.2], [0.2, 0.05, -0.02]], 0.012, { sides: 6 }),
    ...[45, 65, 115, 135].map((deg) => rod('steel', [0.012, 0.012, 0.02, 'x', 6],
      [0.186, Math.sin((deg * Math.PI) / 180) * 0.46, Math.cos((deg * Math.PI) / 180) * 0.46]))),
  // Vertebrae under the skin.
  ...[40, 60, 80, 100, 120, 140].map((deg) => box('iron', [0.2, 0.05, 0.07],
    [0, Math.sin((deg * Math.PI) / 180) * 0.475, Math.cos((deg * Math.PI) / 180) * 0.475],
    { turn: [UP - (deg * Math.PI) / 180, 0, 0] })),
  // Two mouths of louvres either side of the number.
  ...[56, 64, 72, 112, 120, 128].map((deg) => box('stripe', [0.15, 0.014, 0.032],
    [0, Math.sin((deg * Math.PI) / 180) * 0.548, Math.cos((deg * Math.PI) / 180) * 0.548],
    { turn: [UP - (deg * Math.PI) / 180, 0, 0], cut: 0.003 })),
];

const TAIL_LAMP = [
  loft('body', [[-0.05, [[-0.07, -0.05], [0.07, -0.05], [0.06, 0.05], [-0.06, 0.05]]],
    [0.12, [[-0.11, -0.05], [0.11, -0.05], [0.09, 0.1], [-0.09, 0.1]]]]),
  lathe('amber', [[0, 0.03], [0.036, 0.024], [0.048, 0], [0, 0]], 'z', [0, 0.005, -0.05],
    { glow: true, sides: 14, turn: [0, Math.PI, 0] }),
  ring('chrome', [0.05, 0.009, 'z', 16], [0, 0.005, -0.055]),
  // Plate below, bitten at one corner.
  plate('cream', [[-0.17, -0.07], [0.17, -0.07], [0.17, 0.02], [0.145, 0.03], [0.14, 0.055], [0.11, 0.07],
    [-0.17, 0.07]],
    [0.014, 0.003, 'z'], [0, -0.15, -0.06]),
  letters('stripe', 'CHOMP', 0.075, [0, -0.15, 0]).map((dot) => (
    { ...dot, at: [-dot.at[0], dot.at[1], -0.069], size: [dot.size[0], dot.size[1], 0.012] })),
  twin(rod('steel', [0.01, 0.01, 0.02, 'z', 6], [0.15, -0.2, -0.066]),
    box('iron', [0.02, 0.18, 0.03], [0.07, -0.09, -0.035]),
    lathe('amber', [[0, 0.04], [0.02, 0.03], [0.028, 0], [0, 0]], 'x', [0.14, 0.01, 0.02], { sides: 10, glow: true }),
    rod('chrome', [0.012, 0.012, 0.07, 'x', 8], [0.11, 0.01, 0.02])),
];

const BACKBONE = [
  rod('dark', [0.06, 0.05, 1.0, 'z', 12]), row(6, [0, 0, 0.15], collar('steel', [0.062, 0.012, 'z', 12])),
  row(6, [0, 0, 0.15], rod('iron', [0.125, 0.125, 0.07, 'z', 12], [0, 0, 0.02])),
  row(6, [0, 0, 0.15], box('chrome', [0.05, 0.08, 0.05], [0, -0.14, 0.02], { taper: [1, 0.6, 0] })),
  twin(tube('rubber', [[0.08, 0.06, -0.46], [0.13, 0.1, -0.1], [0.1, 0.08, 0.46]], 0.018),
    tube('cable', [[0.06, 0.1, -0.44], [0.08, 0.15, 0.05], [0.05, 0.1, 0.46]], 0.011, { sides: 5 }),
    box('steel', [0.02, 0.14, 0.16], [0.05, -0.02, 0.42])),
];

/** Frame downtube: a long brace on the bike, a flank strut on the robot. */
const DOWNTUBE = [
  rod('dark', [0.032, 0.032, 0.72, 'z', 10]), row(2, [0, 0, 0.6], collar('steel', [0.034, 0.012, 'z', 12])),
  rod('iron', [0.05, 0.05, 0.3, 'z', 12], [0.075, 0, -0.1]),
  rod('chrome', [0.026, 0.026, 0.34, 'z', 10], [0.075, 0, 0.18]),
  row(2, [0, 0, 0.56], box('iron', [0.1, 0.05, 0.05], [0.04, 0, 0.04])),
  tube('cable', [[0.03, 0.04, -0.34], [0.05, 0.07, 0], [0.02, 0.04, 0.34]], 0.01, { sides: 5 }),
  row(4, [0, 0, 0.15], collar('stripe', [0.036, 0.006, 'z', 10], [0, 0, 0.03])),
];

/** Lower cradle rail with engine mounts. Wraps the robot's ribs. */
const CRADLE = [
  tube('dark', [[-0.05, 0.3, 0.44], [0, 0.1, 0.42], [0.01, 0.0, 0.3], [0.01, 0, -0.26], [-0.01, 0.08, -0.4],
    [-0.03, 0.26, -0.44]], 0.036, { sides: 8 }),
  ...[0.3, 0.1, -0.1, -0.28].flatMap((z) => [box('steel', [0.05, 0.11, 0.05], [-0.02, 0.05, z]),
    rod('chrome', [0.016, 0.016, 0.03, 'x', 6], [0.02, 0.06, z])]),
  plate('iron', [[-0.36, 0.0], [-0.4, 0.2], [-0.3, 0.14], [-0.2, 0.0]], [0.022, 0.004, 'x'], [0, 0, 0]),
  plate('iron', [[0.36, 0.0], [0.41, 0.2], [0.3, 0.14], [0.2, 0.0]], [0.022, 0.004, 'x'], [0, 0, 0]),
  tube('rubber', [[0.045, 0.08, -0.36], [0.05, 0.04, 0.0], [0.045, 0.1, 0.38]], 0.014, { sides: 6 }),
];

const SWING_ARM = [
  joint(0.105, 0.17, -0.37), joint(0.09, 0.19, 0.4),
  box('steel', [0.1, 0.13, 0.62], [0, 0, 0.0], { taper: [0.86, 1, 0], cut: 0.018 }),
  row(4, [0, 0, 0.13], box('iron', [0.12, 0.15, 0.03], [0, 0, 0])),
  row(3, [0, 0, 0.14], rod('seam', [0.028, 0.028, 0.108, 'x', 10], [0, -0.005, 0])),
  box('body', [0.09, 0.03, 0.44], [0, 0.082, 0.0], { taper: [0.7, 0.92, 0] }),
  // Chain adjuster and brake line.
  rod('chrome', [0.012, 0.012, 0.16, 'z', 6], [0.0, -0.09, 0.36]), box('chrome', [0.05, 0.05, 0.02], [0, -0.09, 0.44]),
  rod('iron', [0.034, 0.034, 0.34, 'z', 10], [0, -0.1, -0.1]),
  rod('chrome', [0.019, 0.019, 0.26, 'z', 8], [0, -0.1, 0.16]),
  tube('rubber', [[-0.07, 0.03, -0.34], [-0.1, 0.05, 0], [-0.08, 0, 0.36]], 0.013, { sides: 6 }),
];

const SHOCK = [
  rod('chrome', [0.018, 0.018, 0.44, 'z', 10]), coil('spring', [0, 0, 0], 0.052, -0.14, 0.16, 6, 0.012),
  rod('iron', [0.034, 0.034, 0.2, 'z', 12], [0, 0, -0.1]), rod('steel', [0.062, 0.062, 0.02, 'z', 14], [0, 0, -0.15]),
  rod('steel', [0.062, 0.062, 0.02, 'z', 14], [0, 0, 0.17]),
  rod('shade', [0.026, 0.026, 0.14, 'z', 10], [0.06, 0.02, -0.12]),
  tube('rubber', [[0.06, 0.02, -0.19], [0.03, 0.03, -0.23], [0, 0, -0.2]], 0.008, { sides: 5 }),
  ...[-0.24, 0.24].map((z) => rod('iron', [0.034, 0.034, 0.05, 'x', 12], [0, 0, z])),
  ...[-0.24, 0.24].map((z) => rod('chrome', [0.016, 0.016, 0.066, 'x', 6], [0, 0, z])),
];

export const BIKE_PARTS = [
  { name: 'tank', mirror: true, shape: TANK, car: { p: [0.0, 1.11, 0.14] },
    bone: 'chest', bot: { p: [-0.07, 0.04, 0.2], r: [-UP + 0.06, 0.14, Math.PI] }, delay: 0.02 },
  { name: 'tankConsole', shape: TANK_CONSOLE, car: { p: [0, 1.245, 0.18] },
    bone: 'chest', bot: { p: [0, 0.03, 0.3], r: [-UP, 0, Math.PI] }, delay: 0.03 },
  { name: 'saddle', shape: SADDLE, car: { p: [0, 0.8, -0.5] },
    bone: 'pelvis', bot: { p: [0, -0.1, -0.22], r: [-UP + 0.3, 0, 0] }, delay: 0.12 },
  { name: 'rearFender', shape: REAR_FENDER, car: { p: [0, 0.44, -1.26] },
    bone: 'chest', bot: { p: [0, -0.02, 0.18], r: [-UP, 0, 0] }, delay: 0.1 },
  { name: 'tailLamp', shape: TAIL_LAMP, car: { p: [0, 0.74, -1.74] },
    bone: 'pelvis', bot: { p: [0, 0.2, -0.3], r: [0.15, 0, 0] }, delay: 0.2 },
  { name: 'backbone', shape: BACKBONE, car: { p: [0, 0.95, 0.12], r: [0.1, 0, 0] },
    bone: 'chest', bot: { p: [0, -0.5, -0.1], r: [UP, 0, 0] }, delay: 0.05 },
  { name: 'downtube', mirror: true, shape: DOWNTUBE, car: { p: [0.1, 0.62, 0.56], r: [1.12, 0, 0] },
    bone: 'chest', bot: { p: [0.2, -0.62, -0.05], r: [UP, 0, 0.3] }, delay: 0.1 },
  { name: 'cradle', mirror: true, shape: CRADLE, car: { p: [0.15, 0.27, 0.02] },
    bone: 'chest', bot: { p: [0.33, -0.02, -0.12], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'swingArm', mirror: true, shape: SWING_ARM, car: { p: [0.215, 0.45, -0.88], r: [0, Math.PI, 0] },
    bone: 'upperArm', bot: { p: [0, -0.42, 0], r: [UP, 0, 0] }, delay: 0.08 },
  { name: 'shock', mirror: true, shape: SHOCK, car: { p: [0.23, 0.66, -0.88], r: [0.86, 0, 0] },
    bone: 'thigh', bot: { p: [0.02, -0.5, -0.14], r: [UP, 0, 0] }, delay: 0.16 },
];
