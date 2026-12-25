// Legs, left hand and feet. The bones ride inside the shark; soles and shins ride on the bike as footboards and belly
// pan. Same format as hellblock/limbs.js: limbs lie down, +Z runs away from the body and +Y faces the front.
import { fist, joint, ram } from '../../parts/mechanics.js';
import { box, lathe, loft, orbit, ring, rod, row, scaled, tube, twin } from '../../parts/pieces.js';
import { shell } from './shell.js';

const UP = Math.PI / 2;

const THIGH = [
  // The hip end is buried in the pelvis, so it is a plain pin.
  rod('iron', [0.13, 0.13, 0.2, 'x', 14], [0, 0, -0.48]), joint(0.125, 0.2, 0.52),
  box('steel', [0.15, 0.17, 0.84], [0, 0, 0], { taper: [1, 1, 0], cut: 0.03 }),
  row(5, [0, 0, 0.155], box('iron', [0.18, 0.19, 0.035])),
  ram(0, 0.115, -0.38, 0.46, 0.036), twin(ram(0.055, -0.115, -0.36, 0.44, 0.028)),
  twin(row(4, [0, 0, 0.155], rod('seam', [0.032, 0.032, 0.006, 'x', 7], [0.077, 0, 0]))),
  tube('cable', [[-0.1, 0, -0.42], [-0.135, 0.03, -0.1], [-0.12, -0.03, 0.2], [-0.12, 0, 0.46]], 0.013, { sides: 5 }),
  tube('rubber', [[0.1, 0.03, -0.42], [0.125, 0.05, 0], [0.11, 0.02, 0.46]], 0.016, { sides: 6 }),
];

const CALF = [
  box('dark', [0.14, 0.15, 0.86], [0, 0, 0.02], { cut: 0.03 }),
  row(6, [0, 0, 0.13], box('iron', [0.165, 0.13, 0.03], [0, 0, 0])),
  joint(0.095, 0.2, 0.55), ram(0, -0.1, -0.36, 0.5, 0.032),
  twin(rod('steel', [0.018, 0.018, 0.86, 'z', 8], [0.085, 0.05, 0.02]),
    tube('rubber', [[0.08, -0.05, -0.42], [0.115, -0.03, 0], [0.08, -0.02, 0.48]], 0.013, { sides: 5 })),
  lathe('steel', [[0.07, 0.03], [0.1, 0.03], [0.11, 0], [0.1, -0.03], [0.07, -0.03]], 'z', [0, 0, 0.42], { sides: 14 }),
];

const FORE_ARM = [
  joint(0.11, 0.2, -0.42), box('steel', [0.14, 0.15, 0.66], [0, 0, 0.0], { cut: 0.03 }),
  row(4, [0, 0, 0.14], box('iron', [0.165, 0.17, 0.034])),
  ram(-0.04, 0.1, -0.32, 0.36, 0.028), ram(0.04, 0.1, -0.32, 0.36, 0.028),
  box('body', [0.1, 0.04, 0.46], [0, 0.13, 0.03], { taper: [0.7, 0.9, 0] }),
  row(3, [0, 0, 0.09], box('seam', [0.05, 0.012, 0.03], [0, 0.152, 0.04], { cut: 0 })),
  lathe('steel', [[0.07, 0.4], [0.12, 0.42], [0.13, 0.37], [0.12, 0.3], [0.07, 0.28]], 'z', [0, 0, 0], { sides: 14 }),
  orbit(6, 'z', rod('dark', [0.012, 0.012, 0.03, 'z', 6], [0.095, 0, 0.415])),
  tube('cable', [[-0.08, 0, -0.36], [-0.115, 0.03, 0], [-0.08, 0, 0.34]], 0.012, { sides: 5 }),
];

/** A stiletto of a claw folded along the back of the hand. */
const DAGGERS = [
  box('chrome', [0.06, 0.24, 0.3], [0.02, 0.05, 0], { cut: 0.015 }), row(3, [0, 0, 0.1],
    loft('chrome', [[-0.03, [[-0.02, 0.05], [0.016, 0.05], [0.004, -0.36], [0, -0.36]]],
      [0.03, [[-0.02, 0.05], [0.016, 0.05], [0.004, -0.3], [0, -0.3]]]], [0.04, 0, 0])),
  row(3, [0, 0, 0.1], rod('steel', [0.014, 0.014, 0.02, 'x', 6], [0.054, 0.1, 0])),
  ring('leather', [0.12, 0.016, 'y', 16], [-0.08, 0.16, 0]),
];

const ANKLE = [
  box('dark', [0.17, 0.13, 0.26], [0, 0, 0], { taper: [0.8, 0.8, 0], cut: 0.03 }),
  rod('iron', [0.07, 0.07, 0.22, 'x', 11], [0, 0.03, 0.02]),
  twin(lathe('chrome', [[0, 0.03], [0.04, 0.026], [0.056, 0.008], [0.06, 0], [0, 0]], 'x', [0.11, 0.03, 0.02],
    { sides: 14 }),
    box('steel', [0.03, 0.11, 0.09], [0.09, -0.02, -0.06], { cut: 0.008 }),
    ram(0.05, 0.05, -0.14, 0.14, 0.02)),
  // Rowel spur at the back.
  box('steel', [0.05, 0.04, 0.12], [0, 0.0, -0.17]), rod('chrome', [0.05, 0.05, 0.016, 'x', 12], [0, 0, -0.24]),
  ...Array.from({ length: 8 }, (_, i) => rod('chrome', [0.002, 0.016, 0.05, 'y', 4],
    [0, Math.cos(i * 0.785) * 0.066, -0.24 + Math.sin(i * 0.785) * 0.066], { turn: [i * 0.785, 0, 0] })),
];

const SOLE = [
  box('steel', [0.18, 0.035, 0.54], [0, 0, 0], { cut: 0.01 }),
  row(8, [0, 0, 0.062], box('rubber', [0.15, 0.03, 0.036], [0, 0.026, 0], { cut: 0.006 })),
  row(7, [0, 0, 0.07], box('rubber', [0.17, 0.022, 0.034], [0, -0.022, 0], { cut: 0.005 })),
  twin(box('chrome', [0.014, 0.05, 0.56], [0.093, 0.004, 0], { cut: 0.004 }),
    row(3, [0, 0, 0.2], rod('steel', [0.011, 0.011, 0.02, 'x', 6], [0.1, 0.004, 0]))),
  // Heel-and-toe shifter.
  tube('chrome', [[0.06, 0.05, 0.24], [0.075, 0.09, 0.1], [0.075, 0.09, -0.1], [0.06, 0.06, -0.24]], 0.01,
    { sides: 6 }),
  row(2, [0, 0, 0.48], rod('rubber', [0.018, 0.018, 0.07, 'x', 8], [0.04, 0.056, 0])),
  box('iron', [0.05, 0.05, 0.1], [-0.05, -0.0, -0.1]),
];

const toe = (w, low, high) => [[-w, low], [w, low], [w, low + (high - low) * 0.5], [w * 0.6, high], [-w * 0.6, high],
  [-w, low + (high - low) * 0.5]];

const TOE_CAP = [
  loft('body', [[-0.16, toe(0.1, -0.06, 0.09)], [0.0, toe(0.105, -0.06, 0.06)], [0.13, toe(0.075, -0.06, 0.015)],
    [0.22, toe(0.03, -0.055, -0.025)]]),
  box('stripe', [0.05, 0.01, 0.2], [0, 0.074, -0.06], { cut: 0, turn: [0.2, 0, 0] }),
  twin(row(3, [0, 0, 0.055], box('seam', [0.016, 0.045, 0.02], [0.1, -0.01, -0.05], { cut: 0, turn: [0.3, 0, 0] })),
    // Little teeth along the welt.
    row(5, [-0.008, 0, 0.05], rod('cream', [0.014, 0.002, 0.036, 'y', 4], [0.09, -0.066, 0.03]))),
  box('steel', [0.17, 0.12, 0.03], [0, 0.0, -0.17]), row(2, [0.12, 0, 0], rod('chrome', [0.012, 0.012, 0.02, 'z', 6],
    [0, 0.03, -0.186])),
];

const PAN_LINE = [[0.01, -0.1], [0.13, -0.095], [0.18, -0.04], [0.19, 0.08]];
const narrow = (k, up = 0) => PAN_LINE.map(([x, y]) => [x * k, y + up]);

const BELLY_PAN = [
  shell('body', [[-0.46, narrow(0.7), [0, 0.08]], [-0.2, narrow(1), [0, 0.08]], [0.28, narrow(0.96), [0, 0.08]],
    [0.46, narrow(0.6, 0.05), [0, 0.13]]], 0.02),
  box('body', [0.014, 0.08, 0.46], [0.188, 0.03, 0.03], { decal: 'sawtoothTrim', cut: 0 }),
  row(4, [0, 0, 0.055], box('seam', [0.09, 0.03, 0.02], [0.09, -0.094, -0.2], { cut: 0 })),
  row(3, [0, 0, 0.26], box('iron', [0.12, 0.1, 0.03], [0.08, -0.01, 0.0])),
  row(5, [0, 0, 0.12], rod('steel', [0.01, 0.01, 0.018, 'x', 6], [0.186, 0.066, 0.02])),
  tube('steel', [[0.17, 0.09, -0.32], [0.19, 0.094, -0.1], [0.186, 0.094, 0.28]], 0.01, { sides: 5 }),
];

/** Ride inside the sidecar. */
export const BONE_PARTS = [
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.09, 0.42, 0.17] },
    bone: 'thigh', bot: { p: [0, -0.54, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.09, 0.44, -0.29], r: [0, Math.PI, 0] },
    bone: 'calf', bot: { p: [0, -0.56, 0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.09, 0.53, 0.36] },
    bone: 'foreArm', bot: { p: [0, -0.42, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'fist', shape: scaled(0.62, fist('shade')), car: { p: [0, 0.64, 0.24], r: [UP, 0, 0] },
    bone: 'handL', bot: { p: [0, -0.12, 0] }, delay: 0.2 },
  { name: 'daggers', shape: DAGGERS, car: { p: [0, 0.6, -0.72], r: [UP, 0, UP] },
    bone: 'handL', bot: { p: [0.14, -0.14, 0] }, delay: 0.22 },
  { name: 'ankle', mirror: true, shape: ANKLE, car: { p: [0.12, 0.62, -0.7] },
    bone: 'foot', bot: { p: [0, -0.06, -0.02] }, delay: 0.26 },
];

/** Bolted to the bike. */
export const FOOT_PARTS = [
  { name: 'sole', mirror: true, shape: SOLE, car: { p: [0.4, 0.3, 0.12] },
    bone: 'foot', bot: { p: [0, -0.167, 0.06] }, delay: 0.28 },
  { name: 'toeCap', mirror: true, shape: TOE_CAP, car: { p: [0.4, 0.42, 0.5], r: [-0.3, 0, 0] },
    bone: 'foot', bot: { p: [0, -0.09, 0.2] }, delay: 0.3 },
  { name: 'bellyPan', mirror: true, shape: BELLY_PAN, car: { p: [0, 0.24, 0.06] },
    bone: 'calf', bot: { p: [0.0, -0.52, -0.02], r: [UP, 0, 0.35] }, delay: 0.2 },
];
