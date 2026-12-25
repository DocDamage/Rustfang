// The truck's flanks. Panels are modelled facing +X, with +Y up and +Z toward the nose, each about its own middle.
// Same format as Hellblock's: a place on the vehicle, one on the robot, and one on the shell of the meatball.
import { arc, lathe, loft, plate, row } from '../../parts/pieces.js';
import { aim, onBall } from './place.js';
import { band, box, rod, tube } from './stock.js';
import { checks, hinge, liner, rivets } from './trimmings.js';

const UP = Math.PI / 2;
const slab = (z, y) => [[-z / 2, -y / 2], [z / 2, -y / 2], [z / 2, y / 2], [-z / 2, y / 2]];

// Behind the hatch: the big painted sign. It wraps the robot's forearm.
const SIGN_WALL = [
  plate('body', slab(1.36, 1.2), [0.1, 0.022, 'x']),
  liner(1.08, 1.26),
  box('body', [0.018, 0.74, 1.24], [0.054, 0.02, 0], { decal: 'greasetrapLogo', cut: 0 }),
  // Pressed ribs above and below the lettering.
  row(2, [0, 0.055, 0], box('shade', [0.03, 0.028, 1.28], [0.052, 0.475, 0], { cut: 0.008 })),
  row(2, [0, 0.055, 0], box('shade', [0.03, 0.028, 1.28], [0.052, -0.425, 0], { cut: 0.008 })),
  box('chrome', [0.035, 0.03, 1.36], [0.052, -0.575, 0], { cut: 0.008 }),
  rivets(9, [0, 0, 0.15], [0.056, 0.555, 0]), rivets(9, [0, 0, 0.15], [0.056, -0.51, 0]),
  [0.64, -0.64].map((z) => rivets(5, [0, 0.2, 0], [0.056, 0, z])),
  // A marker lamp.
  box('chrome', [0.03, 0.07, 0.15], [0.056, 0.42, -0.55]),
  box('amber', [0.024, 0.044, 0.11], [0.07, 0.42, -0.55], { glow: true }),
];

// Beside the driver, with a quarter window.
const CAB_SIDE = [
  plate('body', [[-0.52, -0.6], [0.6, -0.6], [0.6, -0.5], [0.44, 0.6], [-0.52, 0.6]], [0.1, 0.022, 'x']),
  liner(1.0, 0.92),
  plate('trim', [[-0.42, 0.0], [0.42, 0.0], [0.33, 0.5], [-0.42, 0.5]], [0.06, 0.012, 'x'], [0.032, 0, 0]),
  plate('glass', [[-0.38, 0.04], [0.37, 0.04], [0.295, 0.46], [-0.38, 0.46]], [0.05, 0.008, 'x'], [0.044, 0, 0],
    { decal: 'glare' }),
  box('chrome', [0.04, 0.42, 0.024], [0.056, 0.25, 0.1], { cut: 0.006 }),
  box('chrome', [0.05, 0.03, 0.88], [0.056, 0.0, 0.0], { cut: 0.008 }),
  // The inspector's verdict in a tin frame, and a wall of stickers.
  box('tin', [0.024, 0.45, 0.36], [0.056, -0.29, -0.28]),
  box('body', [0.012, 0.41, 0.32], [0.068, -0.29, -0.28], { decal: 'greasetrapGrade', cut: 0 }),
  box('body', [0.012, 0.36, 0.36], [0.056, -0.28, 0.14], { decal: 'greasetrapNotes', cut: 0 }),
  box('shade', [0.03, 0.03, 1.0], [0.052, -0.05, 0.02], { cut: 0.008 }),
  rivets(6, [0, 0, 0.17], [0.056, 0.555, -0.05]), rivets(5, [0, 0.22, 0], [0.056, 0, -0.485]),
  rivets(4, [0, 0.13, 0], [0.056, -0.32, 0.5]),
  box('chrome', [0.03, 0.07, 0.15], [0.056, -0.46, 0.47]),
  box('amber', [0.024, 0.044, 0.11], [0.07, -0.46, 0.47], { glow: true }),
];

// The driver's sliding door, on rollers. Each becomes half of the robot's back.
const DOOR = [
  plate('body', slab(0.9, 1.86), [0.09, 0.022, 'x']),
  box('dark', [0.05, 1.7, 0.8], [-0.055, 0, 0]), row(5, [0, 0.34, 0], box('iron', [0.05, 0.05, 0.76], [-0.085, 0, 0])),
  // Tall window with a sliding pane.
  box('trim', [0.04, 0.86, 0.72], [0.034, 0.4, 0]),
  row(2, [0.012, 0, 0.32], box('glass', [0.03, 0.78, 0.33], [0.045, 0.4, 0], { decal: 'glare' })),
  box('chrome', [0.04, 0.8, 0.026], [0.06, 0.4, 0], { cut: 0.006 }),
  row(2, [0, 0.86, 0], box('chrome', [0.045, 0.024, 0.74], [0.05, 0.4, 0], { cut: 0.006 })),
  checks(0.9, 0.05, -0.31),
  // Kick plate, grab rail, latch and vents.
  box('tin', [0.024, 0.34, 0.82], [0.05, -0.72, 0], { skin: 'tread' }),
  rivets(6, [0, 0, 0.15], [0.066, -0.58, 0]), rivets(6, [0, 0, 0.15], [0.066, -0.86, 0]),
  tube('chrome', [[0.04, -0.1, -0.38], [0.11, -0.08, -0.38], [0.11, 0.34, -0.38], [0.04, 0.36, -0.38]], 0.018),
  box('steel', [0.03, 0.1, 0.13], [0.056, -0.15, -0.3]),
  rod('chrome', [0.03, 0.03, 0.05, 'x', 10], [0.08, -0.15, -0.28]),
  box('seam', [0.012, 0.12, 0.3], [0.046, -0.48, 0.18], { cut: 0 }),
  row(4, [0, 0.03, 0], box('shade', [0.03, 0.016, 0.3], [0.054, -0.48, 0.18], { turn: [0, 0, -0.5], cut: 0.004 })),
  // Hanger rollers at the top.
  row(2, [0, 0, 0.6], box('steel', [0.03, 0.1, 0.07], [0.05, 0.9, 0])),
  row(2, [0, 0, 0.6], lathe('iron', [[0, 0.03], [0.045, 0.03], [0.035, 0], [0.045, -0.02], [0, -0.02]], 'x',
    [0.075, 0.93, 0], { sides: 12 })),
];

// Below the serving hatch: a locker for things best left alone.
const LOCKER = [
  plate('body', slab(1.4, 0.7), [0.1, 0.022, 'x']),
  liner(0.6, 1.3),
  checks(1.4, 0.052, 0.245),
  box('seam', [0.012, 0.4, 0.92], [0.05, -0.08, -0.18], { cut: 0 }),
  box('shade', [0.03, 0.37, 0.44], [0.056, -0.08, -0.41]), box('shade', [0.03, 0.37, 0.44], [0.056, -0.08, 0.05]),
  hinge([0.076, 0.03, -0.53]), hinge([0.076, -0.19, -0.53]),
  row(2, [0, 0, 0.12], box('chrome', [0.04, 0.12, 0.03], [0.08, -0.08, -0.18])),
  // Vent grille with bent slats on the right.
  box('trim', [0.02, 0.36, 0.3], [0.054, -0.08, 0.49]),
  row(6, [0, 0.055, 0], box('tin', [0.04, 0.02, 0.28], [0.066, -0.08, 0.49], { turn: [0, 0, -0.6], cut: 0.005 })),
  row(2, [0, 0, 0.27], box('steel', [0.03, 0.36, 0.022], [0.068, -0.08, 0.49], { cut: 0.005 })),
  box('dark', [0.13, 0.08, 1.4], [0, -0.33, 0]), rivets(10, [0, 0, 0.145], [0.068, -0.33, 0]),
  tube('grease', [[0.08, -0.23, -0.12], [0.086, -0.29, -0.115], [0.084, -0.37, -0.12]], 0.013, { sides: 5 }),
];

/** The panel round a wheel: `at` is the wheel's middle and `long` the panel's length. */
const archPanel = (long, at, radius) => [
  plate('body', [[-long / 2, 0.37], [-long / 2, -0.37], [at[0] - radius, -0.37],
    ...arc(at[0], at[1], radius, 172, 8, 12), [at[0] + radius, -0.37], [long / 2, -0.37], [long / 2, 0.37]],
  [0.1, 0.022, 'x']),
  checks(long, 0.052, 0.265),
  // A fat rolled lip over the wheel and the dark well behind it.
  tube('shade', arc(at[0], at[1], radius, 176, 4, 5).map(([z, y]) => [0.07, y, z]), 0.05, { sides: 6 }),
  plate('dark', [[-long / 2 + 0.03, 0.34], ...arc(at[0], at[1], radius + 0.05, 178, 2, 10), [long / 2 - 0.03, 0.34]],
    [0.06, 0.01, 'x'], [-0.065, 0, 0]),
  row(5, [0, 0, long * 0.2], box('iron', [0.05, 0.1, 0.05], [-0.09, 0.27, 0])),
];

const REAR_ARCH = [
  archPanel(1.56, [0.17, -0.45], 0.62),
  rivets(3, [0, 0.16, 0], [0.056, -0.06, -0.72]), rivets(2, [0, 0.16, 0], [0.056, -0.2, 0.745]),
  // Fuel filler, always sticky.
  lathe('chrome', [[0, 0.05], [0.06, 0.045], [0.075, 0.02], [0.085, 0], [0, 0]], 'x', [0.05, -0.12, -0.6]),
  row(2, [0, 0.05, 0], rod('steel', [0.01, 0.01, 0.02, 'x', 5], [0.1, -0.12, -0.6])),
  tube('grease', [[0.056, -0.18, -0.6], [0.062, -0.26, -0.59], [0.058, -0.34, -0.6]], 0.014, { sides: 5 }),
];

const FRONT_ARCH = [
  archPanel(1.3, [-0.07, -0.45], 0.6),
  // The corner of the nose rolls round to meet the face.
  loft('body', [[0.6, [[-0.05, -0.37], [0.05, -0.37], [0.05, 0.37], [-0.05, 0.37]]],
    [0.7, [[-0.1, -0.35], [0.0, -0.35], [0.0, 0.36], [-0.1, 0.36]]],
    [0.75, [[-0.2, -0.33], [-0.1, -0.33], [-0.1, 0.34], [-0.2, 0.34]]]]),
  rivets(3, [0, 0.16, 0], [0.056, -0.06, 0.6]), rivets(3, [0, 0.16, 0], [0.056, -0.06, -0.615]),
  box('rubber', [0.04, 0.05, 0.3], [0.06, -0.35, 0.56]),
];

// Rounded corner post with its stack of tail lamps.
const CORNER = [
  loft('body', [[-0.1, [[-0.1, -0.94], [0.0, -0.94], [0.0, 0.94], [-0.1, 0.94]]],
    [-0.05, [[-0.1, -0.94], [0.04, -0.94], [0.04, 0.94], [-0.1, 0.94]]],
    [0.09, [[-0.1, -0.94], [0.06, -0.94], [0.06, 0.94], [-0.1, 0.94]]]]),
  box('chrome', [0.13, 0.62, 0.03], [-0.04, -0.38, -0.1]),
  row(3, [0, 0.2, 0], lathe('steel', [[0.055, 0.01], [0.075, 0.03], [0.062, 0.05], [0.055, 0.03]], 'z',
    [-0.04, -0.38, -0.115], { sides: 14, turn: [Math.PI, 0, 0] })),
  ...['amber', 'cream', 'amber'].map((color, i) => lathe(color, [[0, 0.045], [0.035, 0.035], [0.056, 0], [0, 0]], 'z',
    [-0.04, -0.58 + i * 0.2, -0.12], { sides: 12, turn: [Math.PI, 0, 0], glow: color === 'amber' })),
  box('tin', [0.024, 0.5, 0.1], [0.056, -0.68, 0], { skin: 'tread' }),
  rivets(7, [0, 0.2, 0], [0.062, 0.24, 0.04]), checks(0.16, 0.052, -0.35),
  box('dark', [0.06, 1.7, 0.12], [-0.12, 0, 0.02]),
  band('chrome', 0.05, 0.03, 'x', [0.07, 0.2, -0.02], 8),
];

// Big trucker's mirror on a tube frame. The robot hears with them.
const MIRROR = [
  tube('chrome', [[-0.2, 0.26, 0], [0.02, 0.27, 0], [0.05, 0.24, 0], [0.05, -0.24, 0], [0.02, -0.27, 0],
    [-0.2, -0.26, 0]], 0.016),
  box('body', [0.24, 0.4, 0.07], [0.07, 0.03, 0.02], { cut: 0.03 }),
  box('glass', [0.2, 0.36, 0.012], [0.07, 0.03, -0.018]),
  lathe('chrome', [[0, -0.05], [0.09, -0.04], [0.1, 0], [0, 0.03]], 'z', [0.06, -0.25, 0], { sides: 14 }),
  row(2, [0, 0.3, 0], rod('steel', [0.014, 0.014, 0.03, 'z', 6], [0.07, 0.03, 0.06])),
  box('shade', [0.16, 0.04, 0.02], [0.07, 0.14, 0.06]),
  row(2, [0, 0.52, 0], box('iron', [0.05, 0.08, 0.06], [-0.2, 0, 0])),
];

const DOWN = [0, -1, 0];

export const SIDE_PARTS = [
  { name: 'signWall', mirror: true, shape: SIGN_WALL, car: { p: [1.1, 1.9, -1.77] },
    bone: 'foreArm', bot: { p: [0.44, -0.62, 0.02], r: aim('z', DOWN, 'x', [1, 0, 0.12]) },
    gear: onBall('x', 21, 315), delay: 0.1 },
  { name: 'cabSide', mirror: true, shape: CAB_SIDE, car: { p: [1.1, 1.9, 1.94] },
    bone: 'upperArm', bot: { p: [0.36, -0.6, 0.02], r: aim('y', [0, 1, 0], 'x', [1, 0, 0.1]) },
    gear: onBall('x', 21, 45, { turn: 90 }), delay: 0.06 },
  { name: 'door', mirror: true, shape: DOOR, car: { p: [1.12, 1.54, 0.96] },
    bone: 'chest', bot: { p: [0.5, -0.12, -0.72], r: aim('x', [0.25, 0, -1], 'y', [0, 1, 0]) },
    gear: onBall('x', 62, 90, { turn: 90 }), delay: 0.14 },
  { name: 'locker', mirror: true, shape: LOCKER, car: { p: [1.1, 0.95, -0.2] },
    bone: 'foreArm', bot: { p: [0.02, -0.56, 0.42], r: aim('x', [0.1, 0, 1], 'z', DOWN) },
    gear: onBall('x', 62, 270, { turn: 90 }), delay: 0.12 },
  { name: 'rearArch', mirror: true, shape: REAR_ARCH, car: { p: [1.1, 0.93, -1.67] },
    bone: 'calf', bot: { p: [0.68, 0.07, -0.37], r: [-0.35, 0, 0] },
    gear: onBall('x', 62, 210, { turn: 90 }), delay: 0.2 },
  { name: 'frontArch', mirror: true, shape: FRONT_ARCH, car: { p: [1.1, 0.93, 2.07] },
    bone: 'thigh', bot: { p: [0.25, -0.5, 0.17], r: [2.08, -0.41, 0.7] },
    gear: onBall('x', 62, 330, { turn: 90 }), delay: 0.18 },
  { name: 'corner', mirror: true, shape: CORNER, car: { p: [1.09, 1.56, -2.55] },
    bone: 'chest', bot: { p: [1.0, -0.2, -0.62], r: [0, 0, 0] },
    gear: onBall('x', 44, 0, { radius: 1.36 }), delay: 0.22 },
  { name: 'mirror', mirror: true, shape: MIRROR, car: { p: [1.36, 1.86, 2.2] },
    bone: 'head', bot: { p: [0.5, 0.3, -0.05], r: [0, 0, 0.12] },
    gear: { bone: 'pelvis', p: [0.6, 0.5, 0.6], r: [0, 0, UP] }, delay: 0.08 },
];
