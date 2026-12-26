// Wings in four pieces: two that fold away behind his back, and two he wears on his arms and cuts with.
import { band } from '../../parts/fittings.js';
import { box, lathe, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { vane } from './shapes.js';

const UP = Math.PI / 2;

const INNER = [[0, 0.62], [0.2, 0.5], [0.7, -0.06], [0.7, -0.62], [0.5, -0.56], [0.3, -0.7], [0, -0.58]];
const WING = [
  vane(INNER, [[0, 0.62], [0.2, 0.5], [0.7, -0.06]], 0.07, 'y'),
  plate('shade', [[0.05, 0.42], [0.18, 0.36], [0.56, -0.06], [0.56, -0.2], [0.05, -0.12]], [0.086, 0.004, 'y']),
  // Flaps, split like feathers and painted so that nobody stands on them.
  ...[0.12, 0.31, 0.51].map((x, i) => plate(i === 1 ? 'shade' : 'body', [[-0.075, 0.1], [0.075, 0.1], [0.06, -0.24],
    [-0.02, -0.3], [-0.075, -0.22]], [0.05, 0.008, 'y'], [x, 0, -0.5])),
  box('warn', [0.6, 0.09, 0.022], [0.33, 0, -0.34], { cut: 0 }),
  box('body', [0.3, 0.088, 0.17], [0.27, 0, 0.1], { cut: 0, decal: 'skyName' }),
  twin(rod('iron', [0.05, 0.05, 0.12, 'z', 10], [0, 0, 0.26])).slice(0, 1),
  row(3, [0, 0, 0.3], rod('steel', [0.06, 0.06, 0.08, 'z', 10], [0.0, 0, 0.0])),
  tube('cable', [[0.02, 0.05, -0.2], [0.18, 0.055, -0.26], [0.5, 0.052, -0.28]], 0.014, { sides: 4 }),
  row(3, [0.17, 0, -0.17], rod('edge', [0.014, 0.014, 0.1, 'y', 6], [0.36, 0, 0.12])),
  box('plasma', [0.03, 0.03, 0.2], [0.7, 0.03, -0.3], { glow: true, cut: 0 }),
];

/** The outer panel. `x` runs out to the cutting edge and the point is at the back. */
const OUTER = [[0, 0.56], [0.2, 0.3], [0.36, -0.2], [0.4, -0.78], [0.3, -1.0], [0.2, -0.62], [0, -0.42]];
const BLADE = [
  plate('body', OUTER, [0.055, 0.016, 'y']),
  plate('edge', [[0.0, 0.6], [0.23, 0.32], [0.4, -0.2], [0.45, -0.8], [0.3, -1.08], [0.37, -0.76], [0.32, -0.2],
    [0.16, 0.28]], [0.022, 0.006, 'y']),
  plate('shade', [[0.03, 0.36], [0.13, 0.22], [0.25, -0.2], [0.27, -0.56], [0.2, -0.5], [0.03, -0.32]],
    [0.074, 0.004, 'y']),
  ...[0.18, 0.0, -0.18].map((z, i) => box('cord', [0.17 + i * 0.03, 0.084, 0.026], [0.08 + i * 0.015, 0, z],
    { cut: 0 })),
  tube('plasma', [[0.18, 0.036, 0.3], [0.33, 0.036, -0.2], [0.37, 0.036, -0.74]], 0.012, { glow: true, sides: 4 }),
  row(2, [0, 0, 0.4], lathe('steel', [[0, 0.06], [0.05, 0.05], [0.07, 0], [0, 0]], 'y', [0.04, 0.02, 0.08],
    { sides: 10 })),
  box('warn', [0.1, 0.066, 0.12], [0.29, 0, -0.86], { cut: 0.01, turn: [0, 0.2, 0] }),
];

/** Micro-fins at the wing roots. They flutter, they hum, and there is room for more of them. */
const ROOT = [
  box('night', [0.1, 0.12, 0.56], [0, 0, 0], { cut: 0.03 }),
  ...[-0.18, 0, 0.18].map((z, i) => plate(i === 1 ? 'warn' : 'sky', [[0, 0], [0.12, -0.02], [0.2, 0.17], [0.13, 0.17],
    [0, 0.08]], [0.018, 0.004, 'z'], [0.02, 0.03, z])),
  row(4, [0, 0, 0.13], rod('edge', [0.016, 0.016, 0.02, 'x', 6], [0.055, -0.02, 0])),
];

/** Four micro-missiles to a box, and a lid that has never been seen shut. */
const RACK = [
  box('body', [0.27, 0.24, 0.5], [0, 0, -0.04], { cut: 0.04 }),
    box('night', [0.23, 0.2, 0.04], [0, 0, 0.215], { cut: 0 }),
  ...[[-0.056, -0.05], [0.056, -0.05], [-0.056, 0.05], [0.056, 0.05]].flatMap(([x, y]) => [
    rod('steel', [0.047, 0.047, 0.06, 'z', 10], [x, y, 0.225]),
    lathe('warn', [[0, 0.09], [0.02, 0.055], [0.034, 0], [0, 0]], 'z', [x, y, 0.23], { sides: 8 })]),
  box('shade', [0.285, 0.05, 0.36], [0, 0.07, -0.05], { cut: 0.01 }), box('warn', [0.28, 0.246, 0.03], [0, 0, 0.12],
    { cut: 0.03 }),
  plate('shade', [[-0.13, 0], [0.13, 0], [0.1, 0.2], [-0.1, 0.2]], [0.03, 0.006, 'z'], [0, 0.13, 0.2],
    { turn: [0.7, 0, 0] }),
  box('iron', [0.08, 0.1, 0.28], [0, 0.15, -0.08], { cut: 0.02 }),
];

/** Lift fan, ducted. On the ground there are four of these where another car has manners. */
export const POD = 0.36;
const LIFT_FAN = [
  lathe('body', [[POD * 0.78, 0.13], [POD * 0.9, 0.15], [POD, 0.08], [POD, -0.06], [POD * 0.9, -0.13],
    [POD * 0.8, -0.11], [POD * 0.78, 0.13]], 'y', [0, 0, 0], { sides: 22 }),
  band('warn', POD, 0.04, 'y', [0, 0.02, 0], 22),
  orbit(9, 'y', box('steel', [POD * 0.66, 0.02, 0.11], [POD * 0.42, 0.02, 0], { turn: [0.5, 0, 0], cut: 0 })),
  lathe('shade', [[0, 0.14], [0.06, 0.12], [0.1, 0.04], [0.1, -0.05], [0, -0.05]], 'y', [0, 0, 0], { sides: 12 }),
  lathe('plasma', [[0, 0], [POD * 0.74, 0], [POD * 0.7, -0.03], [0, -0.03]], 'y', [0, -0.05, 0],
    { glow: true, sides: 18 }),
  orbit(3, 'y', box('iron', [POD * 0.8, 0.03, 0.035], [POD * 0.4, -0.1, 0], { cut: 0 })),
  // The knuckle it hangs from faces the machine.
  box('iron', [0.12, 0.1, 0.14], [-POD - 0.01, 0.03, 0], { cut: 0.02 }),
  rod('chrome', [0.03, 0.03, 0.14, 'x', 8], [-POD - 0.06, 0.03, 0]),
];

export const WING_PARTS = [
  { name: 'wing', flap: true, mirror: true, shape: WING, car: { p: [0.5, 0.88, -0.42], r: [0, 0, -0.1] },
    bone: 'chest', bot: { p: [0.58, 0.38, -0.58], r: [1.29, 0.65, 0.31] },
    gear: { p: [0.3, 0.34, -0.5], r: [0.07, 0.117, 0.236] }, delay: 0.16 },
  { name: 'blade', mirror: true, shape: BLADE, car: { p: [1.17, 0.81, -0.66], r: [0, 0, -0.3] },
    bone: 'upperArm', bot: { p: [0.2, -0.22, -0.12], r: [-UP, -0.1, -UP] }, delay: 0.1 },
  { name: 'wingRoot', mirror: true, shape: ROOT, car: { p: [0.5, 0.96, -0.34], r: [0, 0, -0.1] },
    bone: 'chest', bot: { p: [0.36, 0.24, -0.4], r: [-UP, 0, -0.2] }, delay: 0.12 },
  { name: 'rack', mirror: true, shape: RACK, car: { p: [0.9, 0.62, -0.1] },
    bone: 'chest', bot: { p: [0.5, 0.74, -0.2], r: [-0.12, 0, 0] }, delay: 0.14 },
  { name: 'podFront', mirror: true, axle: 'front', radius: POD, hovers: true, shape: LIFT_FAN,
    car: { p: [0.86, POD, 1.02] },
    bone: 'pelvis', bot: { p: [0.43, 0.02, -0.54], r: [-UP - 0.2, 0, 0.3] }, delay: 0.2 },
  { name: 'podRear', mirror: true, axle: 'rear', radius: POD, hovers: true, shape: LIFT_FAN,
    car: { p: [0.98, POD, -1.2] },
    bone: 'chest', bot: { p: [0.62, 0.3, -0.52], r: [-UP, 0, -0.2] }, delay: 0.24 },
];
