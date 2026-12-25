// What the sidecar carries: seat, cracked screen, its own wheel, struts, bottles, rockets and a duck. Same format as
// hellblock/front.js, placed from the sidecar's own centre line.
import { coil, ram } from '../../parts/mechanics.js';
import { box, lathe, loft, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { band, collar, mudguard } from './shell.js';
import { bladeWheel } from './wheels.js';

const UP = Math.PI / 2;

const SCREEN = [
  box('glass', [0.3, 0.26, 0.02], [0, 0.02, 0], { taper: [0.8, 1, 0], decal: 'sawtoothCrack', cut: 0.004 }),
  // Side panes wrap back a little.
  twin(box('glass', [0.13, 0.24, 0.018], [0.2, 0.01, -0.035],
    { taper: [0.7, 1, 0], turn: [0, 0.6, 0.0], decal: 'glare', cut: 0.004 }),
    box('chrome', [0.014, 0.27, 0.026], [0.137, 0.02, 0.0], { turn: [0, 0, 0.115], cut: 0.004 }),
    tube('chrome', [[0.0, 0.152, 0.0], [0.12, 0.148, 0.0], [0.19, 0.125, -0.03], [0.24, 0.05, -0.07],
      [0.262, -0.1, -0.075]],
      0.011, { sides: 6 }),
    rod('steel', [0.012, 0.012, 0.03, 'z', 6], [0.1, -0.1, 0.01]),
    box('steel', [0.05, 0.05, 0.04], [0.19, -0.13, -0.02])),
  box('stripe', [0.4, 0.034, 0.05], [0, -0.13, -0.005], { cut: 0.008 }),
  // Repaired with tape, badly.
  box('belly', [0.15, 0.03, 0.004], [-0.05, 0.05, 0.012], { turn: [0, 0, 0.5], cut: 0 }),
  box('belly', [0.13, 0.028, 0.004], [-0.06, 0.05, 0.013], { turn: [0, 0, -0.7], cut: 0 }),
];

const SEAT_BACK = [
  box('hide', [0.4, 0.4, 0.09], [0, 0, 0], { taper: [0.84, 1, 0], cut: 0.03 }),
  row(5, [0.074, 0, 0], box('hide', [0.062, 0.34, 0.05], [0, 0, 0.05], { cut: 0.022 })),
  ...[-0.065, 0.065].map((y) => row(4, [0.074, 0, 0], rod('chrome', [0.01, 0.01, 0.014, 'z', 6], [0, y, 0.066]))),
  box('stripe', [0.36, 0.05, 0.11], [0, 0.2, 0], { cut: 0.02 }),
  // Lap belt with a proper buckle.
  box('leather', [0.4, 0.05, 0.012], [0, -0.1, 0.082], { cut: 0, turn: [0.05, 0, 0.12] }),
  box('chrome', [0.08, 0.07, 0.02], [0.03, -0.095, 0.088], { cut: 0.006 }),
  box('seam', [0.04, 0.03, 0.022], [0.03, -0.095, 0.09]),
  box('iron', [0.34, 0.3, 0.03], [0, -0.02, -0.055]),
  twin(rod('steel', [0.018, 0.018, 0.36, 'y', 8], [0.13, -0.02, -0.075])),
];

const CUSHION = [
  box('hide', [0.42, 0.1, 0.44], [0, 0, 0], { cut: 0.03 }),
  row(5, [0.078, 0, 0], box('hide', [0.066, 0.05, 0.4], [0, 0.055, 0], { cut: 0.022 })),
  ...[-0.08, 0.08].map((z) => row(4, [0.078, 0, 0], rod('chrome', [0.01, 0.01, 0.014, 'y', 6], [0, 0.074, z]))),
  box('iron', [0.36, 0.04, 0.38], [0, -0.06, 0]), row(4, [0, 0, 0.1], box('steel', [0.38, 0.03, 0.02], [0, -0.08, 0])),
];

const SIDE_FENDER = [
  mudguard(0.37, 0.2, 18, 164, { skirt: 0.06, steps: 12 }),
  plate('stripe', band(0.41, 0.421, 60, 120, 6), [0.05, 0, 'x']),
  twin(...[40, 75, 110, 145].map((deg) => rod('steel', [0.01, 0.01, 0.02, 'x', 6],
    [0.106, Math.sin((deg * Math.PI) / 180) * 0.345, Math.cos((deg * Math.PI) / 180) * 0.345]))),
  // Stays on the hull side, a marker lamp and a tail reflector.
  ...[45, 90, 135].map((deg) => tube('chrome', [[0.105, Math.sin((deg * Math.PI) / 180) * 0.36,
    Math.cos((deg * Math.PI) / 180) * 0.36],
    [0.13, Math.sin((deg * Math.PI) / 180) * 0.2, Math.cos((deg * Math.PI) / 180) * 0.2], [0.13, 0.03, 0]], 0.01,
    { sides: 6 })),
  lathe('body', [[0, 0.09], [0.02, 0.08], [0.036, 0.02], [0.034, -0.03], [0, -0.04]], 'z', [0, 0.44, 0.08],
    { sides: 12 }),
  lathe('amber', [[0, 0.02], [0.02, 0.015], [0.027, 0], [0, 0]], 'z', [0, 0.44, 0.155], { sides: 10, glow: true }),
  box('chrome', [0.08, 0.05, 0.014], [0, 0.14, -0.375], { turn: [0.3, 0, 0] }),
  box('amber', [0.06, 0.03, 0.014], [0, 0.14, -0.383], { turn: [0.3, 0, 0], glow: true }),
];

/** A tube that ties bike to sidecar, lying along X. A collarbone on the robot. */
const STRUT = [
  rod('dark', [0.034, 0.034, 0.5, 'x', 12]), rod('chrome', [0.024, 0.024, 0.6, 'x', 10]),
  row(2, [0.4, 0, 0], collar('steel', [0.036, 0.012, 'x', 14])),
  twin(rod('steel', [0.07, 0.07, 0.05, 'z', 14], [0.3, 0, 0]), rod('chrome', [0.03, 0.03, 0.07, 'z', 6], [0.3, 0, 0]),
    box('iron', [0.08, 0.1, 0.07], [0.24, 0, 0], { cut: 0.014 }),
    plate('iron', [[0, 0.03], [0.12, 0.03], [0, 0.11]], [0.02, 0.004, 'z'], [0.1, 0, 0])),
  row(4, [0.07, 0, 0], collar('body', [0.035, 0.007, 'x', 10])),
  tube('cable', [[-0.26, 0.04, 0.03], [-0.1, 0.07, 0.04], [0.1, 0.03, 0.05], [0.26, 0.05, 0.03]], 0.01, { sides: 5 }),
];

/** Chassis rail with a sprung mount at one end. */
const RAIL = [
  rod('dark', [0.032, 0.032, 1.0, 'z', 10]), row(5, [0, 0, 0.2], box('iron', [0.07, 0.06, 0.04])),
  coil('spring', [0, 0, 0], 0.046, 0.16, 0.38, 5, 0.01), ram(0.055, 0.02, -0.4, 0.2, 0.024),
  row(5, [0, 0, 0.2], rod('chrome', [0.01, 0.01, 0.08, 'x', 6], [0, 0.02, 0])),
  tube('copper', [[-0.036, 0.02, -0.46], [-0.05, 0.03, 0], [-0.036, 0.02, 0.46]], 0.009, { sides: 5 }),
];

const BOTTLE = [
  lathe('belly', [[0, 0.22], [0.024, 0.22], [0.056, 0.18], [0.068, 0.12], [0.068, -0.18], [0.05, -0.21], [0, -0.21]],
    'z',
    [0, 0, 0], { sides: 16 }),
  ...[0.1, -0.12].flatMap((z) => [ring('steel', [0.07, 0.009, 'z', 16], [0, 0, z]),
    box('iron', [0.06, 0.03, 0.03], [0, -0.075, z])]),
  lathe('stripe', [[0.0695, 0.045], [0.0695, -0.045], [0.066, -0.045], [0.066, 0.045]], 'z', [0, 0, -0.01],
    { sides: 16 }),
  rod('brass', [0.018, 0.024, 0.05, 'z', 8], [0, 0, 0.24]), rod('steel', [0.034, 0.034, 0.014, 'z', 8], [0, 0, 0.27]),
  tube('copper', [[0, 0.02, 0.24], [0.02, 0.06, 0.25], [0.04, 0.075, 0.16], [0.03, 0.078, 0.06]], 0.008, { sides: 5 }),
];

const ROCKET = [
  lathe('iron', [[0.05, 0.12], [0.078, 0.1], [0.08, 0.02], [0.062, -0.05], [0.066, -0.16], [0.03, -0.22], [0, -0.22]],
    'z',
    [0, 0, 0], { sides: 16 }),
  lathe('chrome', [[0.05, 0.12], [0.07, 0.13], [0.086, 0.1], [0.082, 0.07]], 'z', [0, 0, 0], { sides: 16 }),
  lathe('ember', [[0, 0.06], [0.034, 0.05], [0.05, 0.02], [0, 0]], 'z', [0, 0, 0], { glow: true, sides: 12 }),
  orbit(6, 'z', box('steel', [0.014, 0.024, 0.12], [0, 0.072, -0.08], { cut: 0.004 })),
  row(2, [0, 0, 0.1], collar('body', [0.068, 0.009, 'z', 14], [0, 0, -0.1])),
  tube('copper', [[0.03, 0.05, -0.2], [0.07, 0.09, -0.12], [0.03, 0.09, 0.02]], 0.009, { sides: 5 }),
];

const FOG_LAMP = [
  lathe('chrome', [[0, -0.09], [0.05, -0.08], [0.086, -0.02], [0.092, 0.024], [0.076, 0.036], [0.07, 0.01], [0, 0]],
    'z',
    [0, 0, 0], { sides: 18 }),
  lathe('amber', [[0, 0.034], [0.036, 0.03], [0.071, 0.012], [0.071, 0], [0, 0]], 'z', [0, 0, 0],
    { glow: true, sides: 16 }),
  row(3, [0, 0.042, 0], rod('steel', [0.006, 0.006, 0.17, 'x', 6], [0, 0, 0.046])),
  twin(rod('steel', [0.006, 0.006, 0.17, 'y', 6], [0.04, 0, 0.046]),
    box('body', [0.03, 0.15, 0.09], [0.1, 0, -0.02], { cut: 0.012 }),
    rod('chrome', [0.012, 0.012, 0.02, 'x', 6], [0.12, 0, -0.02])),
  box('body', [0.2, 0.04, 0.12], [0, 0.1, 0.0], { taper: [0.8, 0.9, -0.01], cut: 0.014 }),
];

/** Best passenger he ever had. */
const DUCK = [
  loft('belly', [[-0.1, [[-0.012, 0.055], [0.012, 0.055], [0.02, 0.075], [0, 0.085], [-0.02, 0.075]]],
    [-0.05, [[-0.05, 0], [0.05, 0], [0.062, 0.04], [0, 0.07], [-0.062, 0.04]]],
    [0.03, [[-0.055, -0.005], [0.055, -0.005], [0.066, 0.04], [0, 0.076], [-0.066, 0.04]]],
    [0.085, [[-0.02, 0.012], [0.02, 0.012], [0.028, 0.036], [0, 0.056], [-0.028, 0.036]]]]),
  lathe('belly', [[0, 0.052], [0.03, 0.043], [0.05, 0.012], [0.047, -0.02], [0.028, -0.046], [0, -0.05]], 'y',
    [0, 0.112, 0.042],
    { sides: 12 }),
  loft('brass', [[0.08, [[-0.024, 0.09], [0.024, 0.09], [0.02, 0.108], [-0.02, 0.108]]],
    [0.13, [[-0.02, 0.09], [0.02, 0.09], [0.012, 0.099], [-0.012, 0.099]]]]),
  // Flying goggles and a neckerchief.
  twin(lathe('chrome', [[0, 0.016], [0.017, 0.014], [0.021, 0], [0, 0]], 'z', [0.022, 0.124, 0.08], { sides: 10 }),
    rod('seam', [0.013, 0.013, 0.004, 'z', 8], [0.022, 0.124, 0.097])),
  ring('leather', [0.049, 0.006, 'y', 14], [0, 0.126, 0.042]), ring('hide', [0.036, 0.011, 'y', 12], [0, 0.07, 0.036]),
  box('hide', [0.03, 0.05, 0.01], [0.03, 0.05, 0.075], { turn: [0.3, 0, 0.4], cut: 0 }),
  box('iron', [0.09, 0.014, 0.13], [0, -0.01, 0]),
];

export const FITTING_PARTS = [
  { name: 'screen', shape: SCREEN, car: { p: [0, 0.94, 0.17], r: [-0.45, 0, 0] },
    bone: 'chest', bot: { p: [0, 0.8, -0.32], r: [0.4, Math.PI, 0] }, delay: 0.08 },
  { name: 'seatBack', shape: SEAT_BACK, car: { p: [0, 0.68, -0.38], r: [-0.2, 0, 0] },
    bone: 'chest', bot: { p: [0, -0.62, -0.2], r: [0.05, Math.PI, 0] }, delay: 0.12 },
  { name: 'cushion', shape: CUSHION, car: { p: [0, 0.48, -0.12], r: [-0.06, 0, 0] },
    bone: 'pelvis', bot: { p: [0, -0.3, 0.16], r: [UP - 0.12, 0, 0] }, delay: 0.12 },
  { name: 'sideWheel', axle: 'rear', radius: 0.33, shape: bladeWheel(0.33, 0.15, { count: 14, cogs: 10, blocks: 14 }),
    car: { p: [-0.47, 0.33, -0.5] },
    bone: 'foreArmL', bot: { p: [0.0, -0.44, -0.24], r: [0, UP, 0] }, delay: 0.18 },
  { name: 'sideFender', shape: SIDE_FENDER, car: { p: [-0.47, 0.33, -0.5] },
    bone: 'foreArmL', bot: { p: [-0.24, -0.4, 0.0], r: [-UP, 0, -UP] }, delay: 0.16 },
  { name: 'strutFront', shape: STRUT, car: { p: [0.47, 0.42, 0.42] },
    bone: 'chest', bot: { p: [0.44, 0.33, 0.0] }, delay: 0.04 },
  { name: 'strutRear', shape: STRUT, car: { p: [0.47, 0.42, -0.42] },
    bone: 'chest', bot: { p: [-0.46, 0.33, 0.0], r: [0, Math.PI, 0] }, delay: 0.04 },
  { name: 'rail', mirror: true, shape: RAIL, car: { p: [0.24, 0.24, -0.1] },
    bone: 'thigh', bot: { p: [0.02, -0.52, -0.17], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'bottle', mirror: true, shape: BOTTLE, car: { p: [0.12, 0.86, -0.62], r: [0.06, 0.06, 0] },
    bone: 'chest', bot: { p: [0.3, -0.36, -0.26], r: [-UP, 0, 0] }, delay: 0.14 },
  { name: 'jetRocket', mirror: true, burns: 'gear', shape: ROCKET, car: { p: [0.24, 0.5, -1.06], r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [0.33, 0.12, -0.28], r: [2.3, 0, 0] }, delay: 0.18 },
  { name: 'fogLamp', mirror: true, shape: FOG_LAMP, car: { p: [0.12, 0.27, 0.98], r: [-0.04, 0.12, 0] },
    bone: 'calf', bot: { p: [0, 0.0, 0.16] }, delay: 0.2 },
  { name: 'duck', shape: DUCK, car: { p: [0.13, 0.82, 0.36], r: [0.06, 0.2, 0] },
    bone: 'pelvis', bot: { p: [0.36, 0.2, 0.12], r: [0, 0.4, 0] }, delay: 0.2 },
];
