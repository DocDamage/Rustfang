// Engines he stands on, a landing gear he struts on, and long thin limbs folded up inside the hull.
// Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front.
import { band, coils, limb } from '../../parts/fittings.js';
import { fist, joint, ram } from '../../parts/mechanics.js';
import { box, lathe, loft, orbit, plate, rod, row, scaled, tube, twin } from '../../parts/pieces.js';
import { keel, slab, vane } from './shapes.js';

const UP = Math.PI / 2;

const UPPER_ARM = [limb(0.86, 0.15, 0.19, { core: 'steel', ribs: 4 }),
  box('shade', [0.15, 0.04, 0.44], [0, 0.115, 0.06], { taper: [0.7, 0.9, 0], cut: 0.01 })];

const FORE_ARM = [
  limb(0.9, 0.16, 0.19, { core: 'dark', ribs: 4 }),
  // Splinted sleeve, laced underneath.
  ...[-0.07, 0, 0.07].map((x) => box(x ? 'body' : 'shade', [0.062, 0.03, 0.6], [x, 0.125 - Math.abs(x) * 0.4, 0],
    { cut: 0.008, turn: [0, 0, -x * 4] })),
  row(3, [0, 0, 0.18], box('cord', [0.235, 0.022, 0.03], [0, 0.128, 0], { cut: 0 })),
  band('warn', 0.115, 0.07, 'z', [0, 0, 0.37], 12),
];

const THIGH = [limb(1.0, 0.18, 0.23, { ribs: 5 }), twin(tube('sky', [[0.07, 0.12, -0.42], [0.12, 0.1, 0],
  [0.07, 0.1, 0.44]], 0.02, { sides: 5 }))];

const CALF = [
  joint(0.13, 0.22, -0.52), box('dark', [0.16, 0.2, 0.92], [0, 0, 0], { cut: 0.04, taper: [0.9, 1, 0] }),
  row(5, [0, 0, 0.16], box('iron', [0.19, 0.22, 0.04], [0, 0, 0.05], { cut: 0.01 })),
    twin(ram(0.07, 0.12, -0.4, 0.46, 0.03)),
];

/** The intake trunk: a square mouth in the air, a cuisse on the ground. */
const TRUNK = [
  loft('body', [[-0.4, keel(0.17, -0.06, 0.04, 0.12)], [0.1, keel(0.2, -0.07, 0.04, 0.15)],
    [0.42, keel(0.17, -0.06, 0.03, 0.12)]]),
  box('seam', [0.22, 0.13, 0.03], [0, 0.035, 0.42], { cut: 0 }),
  row(3, [0.06, 0, 0], box('night', [0.012, 0.13, 0.05], [0, 0.035, 0.42], { cut: 0 })),
  box('warn', [0.25, 0.02, 0.05], [0, 0.11, 0.37], { cut: 0 }),
  ...[-0.24, -0.02].map((z) => box('cord', [0.24, 0.02, 0.028], [0, 0.152 + z * 0.02, z], { cut: 0 })),
  plate('shade', [[-0.09, 0.26], [0.09, 0.26], [0.12, -0.1], [0, -0.3], [-0.12, -0.1]], [0.02, 0.004, 'y'],
    [0, 0.158, 0.02]),
];

/** One of two engines. Stood on its tail it is the lower half of a leg. */
const NACELLE = [
  lathe('body', [[0.2, 0.62], [0.255, 0.6], [0.285, 0.4], [0.3, 0.1], [0.285, -0.3], [0.235, -0.62], [0.2, -0.62],
    [0.2, 0.62]], 'z', [0, 0, 0], { sides: 10 }),
  band('shade', 0.297, 0.2, 'z', [0, 0, 0.12], 10), band('warn', 0.292, 0.035, 'z', [0, 0, 0.27], 10),
  band('night', 0.262, 0.1, 'z', [0, 0, -0.44], 10),
  // Compressor face.
  lathe('night', [[0, 0.02], [0.2, 0.02], [0.2, 0], [0, 0]], 'z', [0, 0, 0.5], { sides: 12 }),
  orbit(8, 'z', box('steel', [0.02, 0.17, 0.04], [0, 0.11, 0.54], { turn: [0, 0.6, 0], cut: 0 })),
  lathe('edge', [[0, 0.1], [0.04, 0.05], [0.055, 0], [0, 0]], 'z', [0, 0, 0.52], { sides: 10 }),
  // A shin plate with a ridge you could shave on.
  loft('body', [[-0.56, [[-0.1, 0.2], [0.1, 0.2], [0, 0.3]]], [0.1, [[-0.14, 0.24], [0.14, 0.24], [0, 0.39]]],
    [0.64, [[-0.1, 0.22], [0.1, 0.22], [0, 0.34]]]]),
  twin(row(5, [0, 0, 0.09], box('seam', [0.02, 0.1, 0.04], [0.27, 0.08, -0.12], { turn: [0.4, 0, 0.3], cut: 0 })),
    box('plasma', [0.014, 0.022, 0.5], [0.286, -0.08, 0.02], { glow: true, cut: 0 }),
    tube('rubber', [[0.18, -0.24, 0.4], [0.24, -0.26, 0], [0.16, -0.2, -0.5]], 0.026, { sides: 5 })),
];

const NOZZLE = [
  lathe('steel', [[0.17, 0.3], [0.2, 0.3], [0.25, 0.12], [0.24, -0.06], [0.2, -0.06], [0.2, 0.12], [0.17, 0.3]], 'z',
    [0, 0, 0], { sides: 12 }),
  orbit(8, 'z', box('night', [0.13, 0.022, 0.26], [0, 0.232, 0.15], { turn: [0.24, 0, 0], cut: 0.006 })),
  band('copper', 0.25, 0.04, 'z', [0, 0, 0.02], 12),
  lathe('plasma', [[0, 0.02], [0.15, 0.02], [0.19, 0], [0, 0]], 'z', [0, 0, 0.02], { glow: true, sides: 12 }),
  orbit(4, 'z', box('iron', [0.03, 0.17, 0.03], [0, 0.1, 0.06], { cut: 0 })),
];

/** A trimming thruster. On his elbow it is the reason people remember the punch. */
const BOOSTER = [
  lathe('night', [[0.05, 0.2], [0.075, 0.2], [0.09, 0.06], [0.08, -0.14], [0.05, -0.2], [0, -0.2], [0, 0], [0.05, 0.2]],
    'z', [0, 0, 0], { sides: 12 }),
  band('sky', 0.09, 0.04, 'z', [0, 0, 0.04], 12), band('steel', 0.078, 0.03, 'z', [0, 0, 0.17], 12),
  lathe('plasma', [[0, 0.02], [0.05, 0], [0, 0]], 'z', [0, 0, 0.1], { glow: true, sides: 8 }),
  box('iron', [0.05, 0.08, 0.2], [0, -0.08, -0.04], { cut: 0.012 }),
];

/** Landing skid: a boot on one tall tooth, as worn by those who live up mountains and look down on people. */
const GETA = [
  loft('body', [[-0.24, slab(0.09, -0.03, 0.12)], [0.06, slab(0.12, -0.03, 0.13)], [0.3, slab(0.1, -0.03, 0.03)],
    [0.42, slab(0.05, -0.03, -0.01)]]),
  box('night', [0.25, 0.04, 0.66], [0, -0.045, 0.06], { cut: 0.012 }),
  // The tooth, and a heel spur to stop him falling off it.
  box('shade', [0.22, 0.16, 0.12], [0, -0.13, 0.04], { taper: [0.8, 0.7, 0], cut: 0.012 }),
  box('rubber', [0.23, 0.035, 0.15], [0, -0.21, 0.04], { cut: 0.008 }),
  plate('warn', [[-0.2, 0.03], [-0.34, -0.02], [-0.42, -0.19], [-0.37, -0.19], [-0.24, -0.06]], [0.05, 0.01, 'x']),
  plate('edge', [[0.3, 0.0], [0.5, -0.02], [0.56, -0.12], [0.4, -0.07], [0.3, -0.06]], [0.03, 0.008, 'x'],
    [0.055, 0, 0]),
  plate('edge', [[0.3, 0.0], [0.5, -0.02], [0.56, -0.12], [0.4, -0.07], [0.3, -0.06]], [0.03, 0.008, 'x'],
    [-0.055, 0, 0]),
  row(3, [0, 0, 0.11], box('cord', [0.23, 0.02, 0.03], [0, 0.13, -0.08], { cut: 0 })),
  rod('iron', [0.08, 0.08, 0.24, 'x', 12], [0, 0.1, -0.1]), twin(rod('sky', [0.045, 0.045, 0.02, 'x', 8],
    [0.125, 0.1, -0.1])),
];

const KNEE = [
  loft('warn', [[-0.14, slab(0.05, 0, 0.05)], [0.0, slab(0.1, 0, 0.09)], [0.16, slab(0.03, 0, 0.03)]]),
  vane([[-0.1, 0.05], [0.04, 0.2], [0.1, 0.05]], [[-0.1, 0.05], [0.04, 0.2]], 0.024, 'x'),
];

const CANNON = [
  box('shade', [0.14, 0.15, 0.46], [0, 0, -0.12], { cut: 0.03 }), box('body', [0.15, 0.05, 0.3], [0, 0.07, -0.12],
    { cut: 0.012 }),
  coils('plasma', 0.052, 0.12, 0.4, 5, 0.012, 'z', [0, 0, 0], 10),
  rod('night', [0.042, 0.05, 0.5, 'z', 10], [0, 0, 0.32]),
  twin(box('steel', [0.022, 0.07, 0.46], [0.062, 0, 0.32], { cut: 0.006, taper: [1, 0.9, 0] })),
  lathe('steel', [[0.03, 0.05], [0.06, 0.05], [0.07, 0], [0.05, -0.05], [0.03, -0.05], [0.03, 0.05]], 'z',
    [0, 0, 0.58], { sides: 10 }),
  rod('plasma', [0.03, 0.03, 0.02, 'z', 8], [0, 0, 0.6], { glow: true }),
];

export const LIMB_PARTS = [
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.26, 0.74, -0.3] },
    bone: 'upperArm', bot: { p: [0, -0.46, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.2, 0.7, 0.86] },
    bone: 'foreArm', bot: { p: [0, -0.47, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'fist', mirror: true, shape: scaled(0.7, fist('body')), car: { p: [0.17, 0.74, 0.36], r: [UP, 0, 0] },
    bone: 'hand', bot: { p: [0, -0.14, 0] }, delay: 0.14 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.18, 0.72, -1.1] },
    bone: 'thigh', bot: { p: [0, -0.55, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.5, 0.82, -1.3] },
    bone: 'calf', bot: { p: [0, -0.52, 0], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'trunk', mirror: true, shape: TRUNK, car: { p: [0.56, 0.76, -0.1] },
    bone: 'thigh', bot: { p: [0.02, -0.5, 0.12], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'nacelle', mirror: true, shape: NACELLE, car: { p: [0.5, 0.84, -1.28] },
    bone: 'calf', bot: { p: [0, -0.5, -0.05], r: [-UP, 0, Math.PI] }, delay: 0.18 },
  { name: 'jetMain', mirror: true, burns: 'gear', shape: NOZZLE, car: { p: [0.5, 0.84, -1.94], r: [0, Math.PI, 0] },
    bone: 'calf', bot: { p: [0, -0.94, -0.2], r: [UP + 0.5, 0, 0] }, delay: 0.2 },
  { name: 'jet', mirror: true, shape: BOOSTER, car: { p: [0.76, 0.66, -1.66], r: [0, Math.PI, 0] },
    bone: 'foreArm', bot: { p: [0, -0.02, -0.12], r: [-UP, 0, 0] }, delay: 0.2 },
  { name: 'geta', mirror: true, shape: GETA, car: { p: [0.42, 0.46, -1.02] },
    bone: 'foot', bot: { p: [0, -0.08, 0.02] }, delay: 0.24 },
  { name: 'knee', mirror: true, shape: KNEE, car: { p: [0.5, 1.12, -0.86], r: [0.1, Math.PI, 0] },
    bone: 'calf', bot: { p: [0, 0.02, 0.16], r: [UP, 0, 0] }, delay: 0.2 },
  { name: 'cannon', mirror: true, shape: CANNON, car: { p: [0.56, 0.6, 0.62] },
    bone: 'foreArm', bot: { p: [0.2, -0.42, 0.02], r: [UP, UP, 0] }, delay: 0.12 },
];
