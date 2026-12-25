// The skeleton the bodywork hangs on. It rides under the car as frame rails, axle, engine and floor.
// Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front. Same format as nose.js.
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { bone, knuckle, piston, pistons, spring } from './bones.js';
import { CLAW, GRASP, otherSide } from './hands.js';

const UP = Math.PI / 2;

const collars = (r, ...places) => places.map((z) => rod('steel', [r, r, 0.05, 'z', 12], [0, 0, z]));

const UPPER_ARM = [
  knuckle(0.13, 0.24, [0, 0, -0.5]), knuckle(0.11, 0.24, [0, 0, 0.53]), bone(0.9, 0.062),
  collars(0.078, -0.24, 0.1, 0.26),
  piston(0, 0.115, -0.4, 0.42, 0.036), piston(0, -0.11, -0.42, 0.38, 0.042),
  tube('cable', [[-0.07, 0.03, -0.42], [-0.13, 0.05, -0.05], [-0.08, 0.02, 0.44]], 0.014, { sides: 5 }),
  tube('rubber', [[0.07, -0.04, -0.42], [0.12, 0.0, 0.0], [0.08, 0.03, 0.44]], 0.018, { sides: 5 }),
];

const FORE_ARM = [
  // Radius and ulna, crossed by clamps.
  bone(1.0, 0.045, [0.065, 0, 0.0]), bone(1.02, 0.05, [-0.06, 0.0, 0.0]),
  ...[-0.26, 0.06, 0.34].map((z) => box('steel', [0.24, 0.12, 0.05], [0, 0, z], { cut: 0.014 })),
  piston(0, -0.09, -0.4, 0.4, 0.034), piston(0, 0.085, -0.38, 0.36, 0.026),
  lathe('chrome', [[0.06, 0.5], [0.11, 0.5], [0.125, 0.46], [0.1, 0.38], [0.06, 0.38]], 'z', [0, 0, 0], { sides: 14 }),
  orbit(7, 'z', rod('black', [0.012, 0.012, 0.03, 'z', 6], [0.085, 0, 0.5])),
  tube('cable', [[0.1, 0.05, -0.44], [0.15, 0.06, 0], [0.09, 0.04, 0.44]], 0.014, { sides: 5 }),
];

const THIGH = [
  knuckle(0.15, 0.26, [0, 0, -0.6]), knuckle(0.125, 0.26, [0, 0, 0.63]), bone(1.1, 0.075),
  collars(0.092, -0.3, 0.05, 0.36),
  pistons(0.085, -0.07, -0.48, 0.5, 0.036), piston(0, 0.12, -0.46, 0.46, 0.036),
  tube('cable', [[-0.1, 0.0, -0.5], [-0.17, 0.03, 0], [-0.11, 0, 0.52]], 0.015, { sides: 5 }),
  tube('rubber', [[0.1, 0.04, -0.5], [0.15, 0.08, 0.05], [0.1, 0.02, 0.52]], 0.018, { sides: 5 }),
];

const CALF = [
  bone(1.12, 0.062, [-0.03, 0.03, 0]), bone(1.02, 0.036, [0.095, -0.01, 0.03]),
  ...[-0.3, 0.02, 0.36].map((z) => box('steel', [0.25, 0.13, 0.05], [0.02, 0.0, z], { cut: 0.014 })),
  // Coil-over shock down the back.
  rod('chrome', [0.024, 0.024, 0.92, 'z', 8], [0, -0.15, 0]),
  spring([0, -0.15], 0.062, -0.34, 0.14, 5, 0.016),
  rod('iron', [0.052, 0.052, 0.22, 'z', 10], [0, -0.15, 0.3]),
  rod('steel', [0.07, 0.07, 0.03, 'z', 12], [0, -0.15, -0.38]),
  box('steel', [0.07, 0.17, 0.05], [0, -0.09, 0.46], { cut: 0.012 }),
  box('steel', [0.07, 0.17, 0.05], [0, -0.09, -0.46],
    { cut: 0.012 }),
  knuckle(0.09, 0.24, [0, 0, 0.62]),
];

const toe = (x, yaw, long) => [
  rod('steel', [0.045, 0.045, 0.09, 'x', 10], [x, 0.0, 0.16]),
  box('body', [0.075, 0.075, long], [x + Math.sin(yaw) * long * 0.5, -0.03, 0.18 + long * 0.5], { turn: [0.12, yaw, 0],
    cut: 0.018 }),
  lathe('chrome', [[0, 0.2], [0.016, 0.12], [0.034, 0.02], [0.03, -0.03], [0, -0.03]], 'z',
    [x + Math.sin(yaw) * long, -0.075, 0.2 + long], { turn: [0.14, yaw, 0], sides: 7 }),
];

const FOOT = [
  box('iron', [0.2, 0.15, 0.32], [0, 0, 0.02], { taper: [0.7, 0.7, 0], cut: 0.03 }),
  rod('iron', [0.075, 0.075, 0.24, 'x', 12], [0, 0.08, 0]),
  twin(rod('chrome', [0.045, 0.045, 0.03, 'x', 8], [0.13, 0.08, 0])),
  toe(-0.075, -0.16, 0.24), toe(0.02, 0.02, 0.3), toe(0.105, 0.2, 0.22),
  box('body', [0.1, 0.1, 0.26], [0, -0.02, -0.22], { taper: [0.7, 0.9, 0], cut: 0.025 }),
  lathe('chrome', [[0, -0.2], [0.02, -0.1], [0.036, 0], [0, 0]], 'z', [0, -0.05, -0.32], { sides: 7 }),
  box('rubber', [0.16, 0.03, 0.44], [0, -0.09, 0.0]),
];

const PELVIS = [
  // Differential case behind, crossed hip bar, and two flared hip bones.
  box('steel', [0.42, 0.2, 0.26], [0, 0, 0], { cut: 0.04 }),
  lathe('iron', [[0, 0.1], [0.08, 0.09], [0.14, 0.03], [0.15, -0.06], [0, -0.06]], 'z', [0, 0, -0.14],
    { turn: [Math.PI, 0, 0] }),
  orbit(8, 'z', rod('steel', [0.012, 0.012, 0.03, 'z', 6], [0.12, 0, -0.18])),
  twin(lathe('chrome', [[0, 0.09], [0.08, 0.09], [0.14, 0.05], [0.14, -0.08], [0, -0.08]], 'x', [0.24, -0.05, 0]),
    loft('body', [[-0.09, [[0.1, 0.02], [0.3, 0.1], [0.37, 0.26], [0.29, 0.29], [0.12, 0.13]]],
      [0.03, [[0.1, -0.04], [0.33, 0.06], [0.42, 0.25], [0.33, 0.29], [0.1, 0.1]]],
      [0.1, [[0.08, -0.08], [0.24, 0.0], [0.33, 0.18], [0.26, 0.2], [0.08, 0.04]]]]),
    tube('rubber', [[0.08, 0.1, -0.12], [0.2, 0.16, -0.16], [0.3, 0.02, -0.14]], 0.022, { sides: 5 })),
  plate('body', [[-0.12, 0.08], [0.12, 0.08], [0.08, -0.12], [0.03, -0.24], [-0.03, -0.24], [-0.08, -0.12]],
    [0.07, 0.018, 'z'], [0, -0.06, 0.15]),
  row(3, [0, -0.07, 0], box('seam', [0.09, 0.014, 0.012], [0, -0.09, 0.188], { cut: 0 })),
];

// The coffin deck's rollers stack up as vertebrae.
const SPINE = [
  rod('iron', [0.055, 0.055, 1.22, 'z', 10]),
  row(8, [0, 0, 0.15], lathe('body', [[0, 0.055], [0.085, 0.05], [0.115, 0.03], [0.085, 0], [0.115, -0.03],
    [0.085, -0.05], [0, -0.055]], 'z', [0, 0.0, 0], { sides: 8 })),
  row(8, [0, 0, 0.15], box('body', [0.045, 0.15, 0.05], [0, -0.15, 0], { taper: [1, 1.4, 0.03], cut: 0.01 })),
  row(8, [0, 0, 0.15], rod('chrome', [0.03, 0.03, 0.4, 'x', 8], [0, 0.0, 0])),
  twin(box('iron', [0.03, 0.06, 1.2], [0.21, 0, 0]),
    row(4, [0, 0, 0.3], rod('steel', [0.02, 0.02, 0.05, 'x', 6], [0.22, 0, 0])),
    piston(0.13, 0.1, -0.5, 0.52, 0.03),
    tube('cable', [[0.08, 0.13, -0.6], [0.17, 0.17, -0.1], [0.07, 0.13, 0.6]], 0.014, { sides: 5 })),
];

// A long side-valve eight: cold as the grave, never known to start first time.
const ENGINE = [
  box('iron', [0.26, 0.34, 0.98], [0, 0, 0], { cut: 0.035 }),
  box('steel', [0.2, 0.12, 0.9], [0, -0.21, 0], { taper: [1.4, 1.05, 0] }),
  box('brass', [0.2, 0.06, 0.94], [0, 0.2, 0], { cut: 0.018 }),
  row(8, [0, 0, 0.11], lathe('cream', [[0, 0.09], [0.013, 0.08], [0.02, 0.02], [0.028, 0], [0, 0]], 'y',
    [0.0, 0.225, 0], { sides: 6 })),
  ...[-0.33, -0.11, 0.11, 0.33].map((z) => tube('cable', [[0, 0.31, z], [0.1, 0.32, z], [0.15, 0.18, z * 0.8]], 0.009,
    { sides: 4 })),
  // Manifold down one flank, magneto and carburettor on the other.
  ...[-0.38, -0.13, 0.13, 0.38].map((z) => tube('copper', [[0.13, 0.08, z], [0.2, 0.07, z], [0.21, -0.05, z * 0.9],
    [0.2, -0.12, z * 0.7]], 0.028, { sides: 4 })),
  rod('copper', [0.04, 0.04, 0.8, 'z', 10], [0.2, -0.14, 0]),
  lathe('brass', [[0, 0.1], [0.05, 0.1], [0.06, 0.03], [0.045, -0.08], [0, -0.08]], 'y', [-0.2, 0.0, 0.1],
    { sides: 10 }),
  rod('iron', [0.055, 0.055, 0.2, 'z', 10], [-0.19, -0.06, -0.24]),
  box('black', [0.1, 0.14, 0.1], [-0.18, 0.05, -0.24]),
  tube('rubber', [[-0.2, 0.1, 0.1], [-0.18, 0.24, 0.2], [-0.08, 0.24, 0.34]], 0.025, { sides: 6 }),
  row(6, [0, 0, 0.16], box('steel', [0.275, 0.3, 0.02], [0, 0, 0], { cut: 0.004 })),
  // Fan and belt.
  lathe('chrome', [[0, 0.04], [0.07, 0.04], [0.075, 0.02], [0.06, 0.01], [0.075, 0], [0, 0]], 'z', [0, 0.02, 0.5]),
  orbit(4, 'z', box('brass', [0.075, 0.17, 0.012], [0, 0.12, 0.54],
    { turn: [0, 0.45, 0], taper: [1.3, 1, 0], cut: 0.003 })),
];

// Front axle on the car, collar bones on the robot.
const AXLE = [
  tube('iron', [[-0.6, 0.07, 0], [-0.45, 0.02, 0], [0, -0.03, 0], [0.45, 0.02, 0], [0.6, 0.07, 0]], 0.045,
    { sides: 8 }),
  box('steel', [0.5, 0.05, 0.12], [0, -0.03, 0], { cut: 0.012 }),
  twin(knuckle(0.09, 0.14, [0.63, 0.06, 0]),
    ...[0, 1, 2].map((i) => tube('steel', [[0.36, 0.1 - i * 0.03, -0.36 + i * 0.08], [0.36, 0.0 - i * 0.03, 0],
      [0.36, 0.1 - i * 0.03, 0.36 - i * 0.08]], 0.02, { sides: 4 })),
    box('iron', [0.11, 0.13, 0.11], [0.36, 0.0, 0]),
    rod('chrome', [0.022, 0.022, 0.42, 'x', 8], [0.24, 0.05, 0.09], { turn: [0, 0.2, 0] })),
];

export const LIMB_PARTS = [
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.3, 0.46, 1.5] },
    bone: 'upperArm', bot: { p: [0, -0.53, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.46, 0.46, 0.4] },
    bone: 'foreArm', bot: { p: [0, -0.56, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'handL', shape: CLAW, car: { p: [0.3, 0.6, 0.95], r: [UP, 0, 0] },
    bone: 'handL', bot: { p: [0, 0, 0] }, delay: 0.14 },
  { name: 'handR', shape: otherSide(GRASP), car: { p: [-0.3, 0.6, 0.95], r: [UP, 0, 0] },
    bone: 'handR', bot: { p: [0, 0, 0] }, delay: 0.14 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.44, 0.46, -0.75] },
    bone: 'thigh', bot: { p: [0, -0.63, 0], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.4, 0.5, -1.95] },
    bone: 'calf', bot: { p: [0, -0.65, 0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'foot', mirror: true, shape: FOOT, car: { p: [0.22, 0.56, -2.3] },
    bone: 'foot', bot: { p: [0, -0.12, 0] }, delay: 0.24 },
  { name: 'pelvis', shape: PELVIS, car: { p: [0, 0.42, -1.5] },
    bone: 'pelvis', bot: { p: [0, 0, 0] }, delay: 0.06 },
  { name: 'spine', shape: SPINE, car: { p: [0, 0.79, -1.72] },
    bone: 'chest', bot: { p: [0, -0.68, -0.12], r: [UP, 0, 0] }, delay: 0.04 },
  { name: 'engine', shape: ENGINE, car: { p: [0, 0.78, 1.36] },
    bone: 'chest', bot: { p: [0, 0.0, -0.1], r: [UP, 0, 0] }, delay: 0.02 },
  { name: 'axle', shape: AXLE, car: { p: [0, 0.36, 1.72] },
    bone: 'chest', bot: { p: [0, 0.36, 0.04] }, delay: 0.06 },
];
