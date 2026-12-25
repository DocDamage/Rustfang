// Everything the customers see: serving hatches, counter, awning, menu, sauces and crates. Same format as sides.js.
import { lathe, loft, plate, ring, row } from '../../parts/pieces.js';
import { aim, inside, onBall } from './place.js';
import { band, box, rod, tube } from './stock.js';
import { bulb, rivets } from './trimmings.js';

const UP = Math.PI / 2;

// The hatch surround, 1.6 m long. On the robot the arm comes out of it.
const SURROUND = [
  box('body', [0.12, 0.24, 1.6], [0, 0.48, 0]), box('body', [0.12, 0.16, 1.6], [0, -0.52, 0]),
  row(2, [0, 0, 1.44], box('body', [0.12, 0.84, 0.16], [0, -0.02, 0])),
  // Chrome reveal, rolled shutter and runners.
  row(2, [0, 0, 1.27], box('chrome', [0.15, 0.82, 0.024], [0.0, -0.03, 0], { cut: 0.006 })),
  row(2, [0, 0.82, 0], box('chrome', [0.15, 0.024, 1.28], [0.0, -0.03, 0], { cut: 0.006 })),
  rod('tin', [0.085, 0.085, 1.24, 'z', 14], [-0.1, 0.42, 0]),
  row(4, [0, 0, 0.3], band('iron', 0.094, 0.02, 'z', [-0.1, 0.42, 0], 10)),
  row(4, [0, 0.036, 0], box('tin', [0.02, 0.03, 1.24], [-0.03, 0.3, 0], { cut: 0.006 })),
  box('shade', [0.03, 0.028, 1.56], [0.062, 0.565, 0], { cut: 0.008 }),
  rivets(11, [0, 0, 0.15], [0.066, 0.515, 0]), rivets(11, [0, 0, 0.15], [0.066, -0.56, 0]),
  [0.72, -0.72].map((z) => rivets(4, [0, 0.2, 0], [0.066, -0.03, z])),
  row(2, [0, 0, 1.36], box('iron', [0.06, 1.0, 0.1], [-0.08, 0, 0])),
];

const OPEN_HATCH = [
  SURROUND,
  // Order rail with tickets nobody will ever collect.
  box('chrome', [0.03, 0.03, 1.2], [0.05, 0.36, 0], { cut: 0.008 }),
  [[-0.42, 0.05], [-0.27, -0.09], [0.12, 0.07], [0.35, -0.04]].map(([z, lean]) => (
    box('cream', [0.01, 0.15, 0.085], [0.055, 0.29, z], { turn: [lean, 0, 0], cut: 0 }))),
];

const SHUT_HATCH = [
  SURROUND,
  // One sliding pane shut and grubby, the other shoved open.
  box('tin', [0.05, 0.8, 0.64], [-0.03, -0.03, 0.32]),
  box('trim', [0.02, 0.56, 0.44], [0.0, 0.03, 0.32], { cut: 0.006 }),
  box('glass', [0.02, 0.52, 0.4], [0.008, 0.03, 0.32], { decal: 'glare', cut: 0 }),
  box('chrome', [0.05, 0.16, 0.03], [0.012, -0.28, 0.08]), rivets(4, [0, 0, 0.18], [0.0, 0.34, 0.32]),
  box('tin', [0.04, 0.8, 0.64], [-0.09, -0.03, -0.3]), row(4, [0, 0.18, 0], box('dark', [0.02, 0.05, 0.56],
    [-0.066, -0.03, -0.3])),
];

const COUNTER = [
  box('tin', [0.46, 0.045, 1.56], [0, 0, 0], { cut: 0.012 }), box('chrome', [0.03, 0.09, 1.6], [0.235, -0.01, 0]),
  row(2, [0, 0, 1.56], box('chrome', [0.46, 0.08, 0.025], [0, -0.01, 0])),
  // Folding brackets, a kick strip of checkers and a towel rail.
  row(3, [0, 0, 0.66], plate('iron', [[-0.2, -0.02], [0.17, -0.02], [-0.2, -0.3]], [0.03, 0.006, 'z'])),
  row(3, [0, 0, 0.66], box('steel', [0.03, 0.34, 0.08], [-0.21, -0.17, 0])),
  row(3, [0, 0, 0.66], rod('chrome', [0.016, 0.016, 0.06, 'z', 6], [-0.17, -0.06, 0])),
  row(10, [0, 0, 0.152], box('trim', [0.012, 0.036, 0.076], [0.251, 0.008, 0], { cut: 0 })),
  row(10, [0, 0, 0.152], box('trim', [0.012, 0.036, 0.076], [0.251, -0.028, 0.076], { cut: 0 })).slice(0, 9),
  tube('chrome', [[0.2, -0.07, -0.6], [0.26, -0.1, -0.58], [0.26, -0.1, 0.0], [0.2, -0.07, 0.02]], 0.012, { sides: 6 }),
  box('linen', [0.03, 0.3, 0.24], [0.265, -0.21, -0.3], { taper: [1, 0.86, 0] }),
  box('shade', [0.034, 0.03, 0.245], [0.266, -0.3, -0.3], { cut: 0 }),
  box('dark', [0.4, 0.03, 1.4], [0, -0.034, 0]),
];

const bottle = (color, x, z, high = 0.22, cap = color) => [
  lathe(color, [[0, high], [0.028, high], [0.05, high * 0.78], [0.054, 0.0], [0, 0]], 'y', [x, 0, z], { sides: 12 }),
  lathe(cap, [[0, high + 0.09], [0.008, high + 0.085], [0.026, high]], 'y', [x, 0, z], { sides: 8 }),
  lathe('cream', [[0.0555, high * 0.55], [0.0555, high * 0.2]], 'y', [x, 0, z], { sides: 12 }),
];

// The sauce rack from the counter rides on the robot's belt.
const SAUCES = [
  box('tin', [0.24, 0.02, 0.62]), row(2, [0.24, 0, 0], box('chrome', [0.012, 0.1, 0.62], [0, 0.05, 0], { cut: 0.003 })),
  row(2, [0, 0, 0.62], box('chrome', [0.24, 0.1, 0.012], [0, 0.05, 0], { cut: 0.003 })),
  bottle('mustard', -0.05, -0.24, 0.26), bottle('gravy', 0.05, -0.12, 0.24), bottle('cream', -0.05, 0.0, 0.25),
  bottle('relish', 0.05, 0.12, 0.23), bottle('mustard', -0.05, 0.23, 0.21, 'gravy'),
  // A tip jar with one bolt in it.
  lathe('glass', [[0, 0.02], [0.06, 0.02], [0.062, 0.12], [0.05, 0.15], [0.055, 0.17], [0, 0.17]], 'y',
    [0.05, 0, 0.255],
    { sides: 12 }),
  rod('brass', [0.03, 0.03, 0.02, 'y', 6], [0.05, 0.19, 0.255]),
  tube('chrome', [[0, 0.1, -0.31], [0, 0.36, -0.29], [0, 0.4, 0], [0, 0.36, 0.29], [0, 0.1, 0.31]], 0.012),
];

const STRIPES = 7;
const stripes = (piece) => Array.from({ length: STRIPES }, (_, i) => piece(i % 2 ? 'trim' : 'cream', (i - 3) * 0.114));

/** One leaf of the awning: +X runs down the slope, stripes run with it, bulbs hang along the edge. */
const AWNING = [
  stripes((color, z) => box(color, [0.86, 0.035, 0.112], [0, 0.0, z], { cut: 0.008 })),
  stripes((color, z) => box(color, [0.03, 0.13, 0.112], [0.43, -0.055, z], { cut: 0.008 })),
  stripes((color, z) => rod(color, [0.056, 0.056, 0.03, 'x', 12], [0.43, -0.12, z])),
  box('iron', [0.8, 0.03, 0.72], [0, -0.032, 0], { cut: 0.005 }),
  row(3, [0, 0, 0.36], box('steel', [0.84, 0.05, 0.035], [0, -0.055, 0])),
  rod('chrome', [0.03, 0.03, 0.8, 'z', 10], [-0.43, 0.0, 0]),
  row(2, [0, 0, 0.8], rod('steel', [0.045, 0.045, 0.03, 'z', 10],
    [-0.43, 0, 0])),
  // String of bulbs.
  tube('dark', [[0.465, 0.0, -0.4], [0.475, -0.025, -0.27], [0.465, 0.0, -0.13], [0.475, -0.025, 0], [0.465, 0, 0.13],
    [0.475, -0.025, 0.27], [0.465, 0, 0.4]], 0.009, { sides: 5 }),
  [-0.27, 0, 0.27].map((z) => bulb([0.48, -0.08, z], 0.036)),
  // Struts that prop it open.
  row(2, [0, 0, 0.72], rod('chrome', [0.014, 0.014, 0.7, 'x', 8], [0.05, -0.09, 0])),
  box('gravy', [0.16, 0.006, 0.1], [0.1, 0.02, 0.12], { turn: [0, 0.4, 0], cut: 0 }),
];

const MENU = [
  box('wood', [0.05, 0.92, 0.86], [0, 0, 0]),
  box('slate', [0.03, 0.82, 0.76], [0.022, 0, 0], { decal: 'greasetrapMenu' }),
  row(2, [0, 0, 0.8], box('wood', [0.09, 0.94, 0.07], [0.01, 0, 0])),
  row(2, [0, 0.86, 0], box('wood', [0.09, 0.07, 0.86],
    [0.01, 0, 0])),
  [0.43, -0.43].map((y) => row(2, [0, 0, 0.8], rod('brass', [0.02, 0.02, 0.02, 'x', 6], [0.06, y, 0]))),
  // Lamp over the top, chalk tray below.
  tube('iron', [[-0.01, 0.44, 0], [0.08, 0.56, 0], [0.2, 0.55, 0]], 0.014, { sides: 6 }),
  loft('shade', [[-0.26, [[0.16, 0.5], [0.26, 0.5], [0.23, 0.57], [0.19, 0.57]]],
    [0.26, [[0.16, 0.5], [0.26, 0.5], [0.23, 0.57], [0.19, 0.57]]]]),
  box('lamp', [0.06, 0.02, 0.46], [0.21, 0.497, 0], { glow: true }),
  box('wood', [0.1, 0.02, 0.5], [0.07, -0.47, 0]), rod('cream', [0.012, 0.012, 0.09, 'z', 6], [0.07, -0.452, 0.1]),
  rod('mustard', [0.012, 0.012, 0.07, 'z', 6], [0.09, -0.452, -0.1]), box('dark', [0.04, 0.8, 0.74], [-0.04, 0, 0]),
  row(2, [0, 0, 0.5], box('iron', [0.05, 0.7, 0.05], [-0.07, 0, 0])),
];

/** The steel flap that covers the other hatch at night. +X runs down the slope. */
const FLAP = [
  box('body', [0.62, 0.05, 1.5], [0, 0, 0]), row(2, [0.24, 0, 0], box('shade', [0.05, 0.03, 1.4], [0, 0.03, 0])),
  box('chrome', [0.03, 0.07, 1.52], [0.315, 0, 0], { cut: 0.008 }),
  rod('steel', [0.03, 0.03, 1.5, 'z', 10], [-0.31, 0, 0]),
  row(6, [0, 0, 0.27], rod('steel', [0.016, 0.016, 0.02, 'y', 6], [0.2, 0.03, 0])),
  box('dark', [0.54, 0.03, 1.4], [0, -0.034, 0]), row(5, [0, 0, 0.32], box('iron', [0.56, 0.05, 0.045], [0, -0.05, 0])),
  box('body', [0.34, 0.012, 0.34], [0.0, 0.028, -0.48], { decal: 'greasetrapNotes', cut: 0 }),
  rod('chrome', [0.016, 0.016, 0.5, 'x', 8], [0.02, -0.09, 0.66]),
  row(2, [0, 0, 1.0], box('steel', [0.09, 0.06, 0.1], [0.27, 0.03, 0])),
];

/** A slatted crate about 0.4 m long. */
const crate = (y, z, turn, color) => [
  row(3, [0, 0.085, 0], box('wood', [0.32, 0.07, 0.4], [0, y, z], { turn: [0, turn, 0], cut: 0.008 })),
  box(color, [0.27, 0.05, 0.35], [0, y + 0.13, z], { turn: [0, turn, 0] }),
];

const CRATES = [
  box('tin', [0.42, 0.04, 0.94]), box('chrome', [0.025, 0.12, 0.94], [0.21, 0.05, 0]),
  row(3, [0, 0, 0.4], plate('iron', [[-0.2, -0.02], [0.17, -0.02], [-0.2, -0.24]], [0.03, 0.006, 'z'])),
  crate(0.11, -0.24, 0, 'relish'), crate(0.11, 0.23, 0.08, 'mustard'), crate(0.41, 0.0, -0.16, 'gravy'),
  // Gherkins, onions and something with an antenna.
  [[-0.06, -0.32], [0.05, -0.22], [-0.03, -0.14]].map(([x, z], i) => (
    rod('relish', [0.028, 0.028, 0.16, 'z', 8], [x, 0.265, z], { turn: [0, i * 0.7, 0] }))),
  [[-0.08, 0.14], [0.03, 0.2], [-0.04, 0.32], [0.09, 0.31]].map(([x, z]) => (
    lathe('cream', [[0, 0.07], [0.035, 0.055], [0.055, 0.01], [0.035, -0.03], [0, -0.04]], 'y', [x, 0.28, z],
      { sides: 9 }))),
  [-0.1, 0.0, 0.1].map((z, i) => bottle(['mustard', 'gravy', 'cream'][i], (i % 2) * 0.09 - 0.04, z, 0.2)
    .map((piece) => ({ ...piece, at: [piece.at[0], 0.53, piece.at[2]] }))),
  tube('dark', [[0.12, 0.3, 0.1], [0.17, 0.38, 0.08], [0.16, 0.44, 0.14]], 0.006, { sides: 4 }),
];

// A stained apron: a banner on the truck, worn properly by the robot.
const APRON = [
  loft('linen', [[-0.012, [[-0.36, -0.8], [0.36, -0.8], [0.42, -0.3], [0.38, 0.02], [-0.38, 0.02], [-0.42, -0.3]]],
    [0.012, [[-0.36, -0.8], [0.36, -0.8], [0.42, -0.3], [0.38, 0.02], [-0.38, 0.02], [-0.42, -0.3]]]], [0, 0, 0],
  { decal: 'greasetrapApron' }),
  rod('chrome', [0.02, 0.02, 0.86, 'x', 8], [0, 0.03, 0]), row(5, [0.17, 0, 0], ring('brass', [0.026, 0.007, 'x', 8],
    [0, 0.02, 0])),
  box('shade', [0.7, 0.05, 0.034], [0, -0.775, 0], { cut: 0.006 }), box('trim', [0.74, 0.04, 0.034], [0, -0.02, 0]),
];

/** Kitchen irons on a rail. They swing, and they have all been used. */
const UTENSILS = [
  rod('chrome', [0.016, 0.016, 0.74, 'x', 8]),
  row(5, [0.15, 0, 0], ring('steel', [0.022, 0.006, 'z', 8], [0, -0.03, 0])),
  // Cleaver, ladle, fork, slotted turner, rolling pin.
  plate('chrome', [[-0.09, -0.2], [0.08, -0.2], [0.09, -0.5], [-0.09, -0.52]], [0.018, 0.005, 'z'], [-0.3, 0, 0]),
  rod('wood', [0.02, 0.024, 0.16, 'y', 8], [-0.3, -0.12, 0]),
  rod('seam', [0.014, 0.014, 0.022, 'z', 8], [-0.25, -0.25, 0]),
  rod('steel', [0.011, 0.011, 0.36, 'y', 6], [-0.15, -0.22, 0]),
  lathe('tin', [[0, -0.05], [0.05, -0.035], [0.07, 0.01], [0.06, 0.01], [0.04, -0.02], [0, -0.035]], 'y',
    [-0.15, -0.42, 0.03], { sides: 12 }),
  rod('steel', [0.011, 0.011, 0.3, 'y', 6], [0.0, -0.18, 0]), box('steel', [0.09, 0.02, 0.014], [0, -0.33, 0]),
  row(3, [0.035, 0, 0], rod('chrome', [0.008, 0.002, 0.16, 'y', 5], [0, -0.42, 0])),
  rod('steel', [0.011, 0.011, 0.26, 'y', 6], [0.15, -0.16, 0]), box('tin', [0.12, 0.19, 0.012], [0.15, -0.38, 0]),
  row(3, [0.032, 0, 0], box('seam', [0.012, 0.12, 0.016], [0.15, -0.38, 0], { cut: 0 })),
  rod('wood', [0.042, 0.042, 0.28, 'y', 12], [0.3, -0.27, 0]),
  row(2, [0, 0.36, 0], rod('wood', [0.018, 0.018, 0.09, 'y', 8],
    [0.3, -0.27, 0])),
];

const SLOPE = -0.42;

export const HATCH_PARTS = [
  { name: 'hatchL', shape: OPEN_HATCH, car: { p: [1.1, 1.9, -0.29] },
    bone: 'chest', bot: { p: [1.08, 0.3, 0.02], r: [0, 0, 0.1] }, gear: onBall('x', 90, 0, { radius: 1.2 }),
    delay: 0.04 },
  { name: 'hatchR', shape: SHUT_HATCH, car: { p: [-1.1, 1.9, -0.29], r: [0, Math.PI, 0] },
    bone: 'chest', bot: { p: [-1.08, 0.3, 0.02], r: [0, Math.PI, 0.1] },
    gear: { bone: 'pelvis', p: [-1.2, 0, 0], r: [0, Math.PI, 0] }, delay: 0.04 },
  { name: 'counter', shape: COUNTER, car: { p: [1.38, 1.34, -0.29] },
    bone: 'foreArmL', bot: { p: [-0.2, -0.6, 0.0], r: aim('y', [-1, 0, 0.2], 'z', [0, -1, 0]) },
    gear: inside([0.3, 0.3, -0.5]), delay: 0.12 },
  { name: 'sauces', shape: SAUCES, car: { p: [1.4, 1.37, -0.7] },
    bone: 'pelvis', bot: { p: [1.02, 0.02, 0.47], r: [-0.3, 0, 0] }, gear: inside([0.3, -0.2, 0.3]), delay: 0.16 },
  { name: 'awningFront', shape: AWNING, car: { p: [1.55, 2.27, 0.1], r: [0, 0, SLOPE] },
    bone: 'upperArmL', bot: { p: [0.28, 0.3, 0.0], r: [0, 0, -0.5] }, gear: inside([0.4, 0.7, 0.2]), delay: 0.06 },
  { name: 'awningRear', shape: AWNING, car: { p: [1.55, 2.27, -0.7], r: [0, 0, SLOPE] },
    bone: 'upperArmL', bot: { p: [0.46, 0.02, 0.0], r: [0, 0, -0.95] }, gear: inside([0.4, 0.7, -0.4]), delay: 0.1 },
  { name: 'menu', shape: MENU, car: { p: [-1.24, 1.94, 0.0], r: [0, Math.PI, 0.06] },
    bone: 'upperArmR', bot: { p: [-0.52, 0.02, 0.0], r: aim('x', [-1, 0.55, 0.1], 'y', [0, 1, 0]) },
    gear: inside([-0.5, 0.5, 0.2]), delay: 0.08 },
  { name: 'flap', shape: FLAP, car: { p: [-1.4, 2.42, -0.29], r: [0, Math.PI, 0.1] },
    bone: 'upperArmR', bot: { p: [-0.2, 0.36, 0], r: [0, Math.PI, 0.5] }, gear: inside([-0.4, 0.7, 0]), delay: 0.05 },
  { name: 'crates', shape: CRATES, car: { p: [-1.36, 1.36, -0.66], r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [-1.02, -0.17, 0.52], r: [2.84, 0, Math.PI] }, gear: inside([-0.4, -0.2, 0.3]),
    delay: 0.16 },
  { name: 'apron', shape: APRON, sway: 0.8, loose: true, car: { p: [-1.2, 1.26, 0.02], r: [0, -UP, 0] },
    bone: 'pelvis', bot: { p: [0, -0.22, -1.06], r: [2.84, 0, Math.PI] }, gear: inside([0, 0.2, 0.9]), delay: 0.2 },
  { name: 'utensils', shape: UTENSILS, sway: 1, loose: true, car: { p: [1.66, 1.24, 0.05], r: [0, UP, 0] },
    bone: 'pelvis', bot: { p: [1.22, -0.03, 0.48], r: [-0.3, 1.47, 0] }, gear: inside([0, 0.2, -0.8]), delay: 0.2 },
];
