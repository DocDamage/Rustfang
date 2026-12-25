// Arms and legs. They ride inside the truck as chassis and lifting gear. Same format as sides.js.
// Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front.
import { lathe, orbit, row, twin } from '../../parts/pieces.js';
import { inside } from './place.js';
import { band, bellows, box, piston, pivot, rod, tube } from './stock.js';
import { circle } from './trimmings.js';

const UP = Math.PI / 2;

const UPPER_ARM = [
  pivot(0.32, 0.6, -0.57), pivot(0.24, 0.56, 0.57),
  box('iron', [0.44, 0.44, 0.88], [0, 0, 0], { cut: 0.07 }),
  row(5, [0, 0, 0.17], box('steel', [0.5, 0.5, 0.055], [0, 0, 0], { cut: 0.02 })),
  twin(piston(0.17, 0.3, -0.47, 0.5, 0.075), piston(0.13, -0.3, -0.47, 0.48, 0.08)),
  // Biceps: a fat bellows like a kitchen duct.
  bellows('tin', [0.13, 0.18], [-0.3, 0.3], 7, 'z', [0, 0.32, 0], 14),
  tube('cable', [[-0.26, 0.1, -0.5], [-0.34, 0.14, -0.1], [-0.3, 0.05, 0.3], [-0.27, 0, 0.6]], 0.026, { sides: 5 }),
  tube('rubber', [[-0.26, -0.1, -0.5], [-0.35, -0.06, 0.0], [-0.27, -0.1, 0.6]], 0.034, { sides: 6 }),
  circle(8, 'x', 0.22, [0, 0, -0.57], rod('chrome', [0.022, 0.022, 0.66, 'x', 5])),
];

const FORE_ARM = [
  box('dark', [0.6, 0.56, 1.0], [0, 0, 0.0], { cut: 0.08 }),
  row(6, [0, 0, 0.16], box('iron', [0.66, 0.62, 0.055], [0, 0, 0], { cut: 0.02 })),
  // Inside of the arm: a griddle, still warm.
  box('steel', [0.05, 0.42, 0.86], [-0.33, 0, 0.02]), row(8, [0, 0, 0.1], box('iron', [0.03, 0.38, 0.045],
    [-0.365, 0, 0.02])),
  tube('grease', [[-0.36, 0.14, 0.35], [-0.375, 0.05, 0.47], [-0.36, -0.02, 0.5]], 0.018, { sides: 5 }),
  twin(piston(0.2, 0.34, -0.5, 0.5, 0.06), piston(0.18, -0.34, -0.5, 0.5, 0.07)),
  pivot(0.24, 0.74, -0.62),
  // Wrist: a heavy collar the pot turns in.
  lathe('steel', [[0.2, 0.5], [0.34, 0.52], [0.37, 0.56], [0.37, 0.64], [0.33, 0.67], [0.2, 0.67]], 'z', [0, 0, 0],
    { sides: 16 }),
  orbit(10, 'z', rod('chrome', [0.024, 0.024, 0.04, 'x', 5], [0.37, 0, 0.6])),
  band('body', 0.37, 0.05, 'z', [0, 0, 0.49], 18),
];

const THIGH = [
  pivot(0.27, 0.5, -0.36), pivot(0.21, 0.5, 0.4),
  box('steel', [0.4, 0.38, 0.56], [0, 0, 0], { cut: 0.06 }), row(3, [0, 0, 0.17], box('iron', [0.45, 0.43, 0.05])),
  twin(piston(0.14, 0.25, -0.3, 0.36, 0.06), piston(0.13, -0.24, -0.28, 0.34, 0.055)),
  tube('cable', [[-0.22, 0, -0.32], [-0.3, 0.05, 0.0], [-0.24, 0, 0.36]], 0.024),
  twin(row(3, [0, 0, 0.17], rod('chrome', [0.018, 0.018, 0.02, 'x', 6], [0.23, 0, 0]))),
];

const CALF = [
  box('dark', [0.36, 0.36, 0.56], [0, 0, 0.0], { cut: 0.05 }), row(4, [0, 0, 0.13], box('iron', [0.41, 0.34, 0.045])),
  // Truck springs down the back of the leg.
  bellows('spring', [0.07, 0.135], [-0.26, 0.2], 6, 'z', [0, -0.26, 0], 14),
  rod('iron', [0.1, 0.1, 0.12, 'z', 12], [0, -0.26, 0.26]),
  rod('steel', [0.13, 0.13, 0.03, 'z', 14], [0, -0.26, -0.28]),
  pivot(0.17, 0.48, 0.38), twin(piston(0.15, 0.2, -0.26, 0.34, 0.044)),
  tube('rubber', [[-0.19, -0.1, -0.3], [-0.26, -0.06, 0], [-0.2, -0.02, 0.34]], 0.026),
];

const HEEL = [
  box('dark', [0.46, 0.22, 0.44], [0, 0, 0], { taper: [0.82, 0.8, 0.02], cut: 0.04 }),
  box('steel', [0.52, 0.09, 0.48], [0, -0.1, 0]),
  row(4, [0, 0, 0.115], box('rubber', [0.48, 0.05, 0.07], [0, -0.155, 0])),
  rod('iron', [0.14, 0.14, 0.5, 'x', 16], [0, 0.13, 0.12]),
  twin(lathe('chrome', [[0, 0.04], [0.07, 0.035], [0.12, 0.01], [0.12, 0], [0, 0]], 'x', [0.25, 0.13, 0.12],
    { sides: 14 })),
  box('body', [0.44, 0.2, 0.07], [0, 0.03, -0.22], { turn: [0.2, 0, 0] }),
  row(3, [0.13, 0, 0], rod('chrome', [0.016, 0.016, 0.02, 'z', 6], [0, 0.05, -0.26])),
  twin(tube('iron', [[0.2, 0.05, -0.1], [0.24, 0.16, -0.02], [0.18, 0.24, 0.04]], 0.026)),
];

export const LIMB_PARTS = [
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.5, 1.05, 0.55] },
    bone: 'upperArm', bot: { p: [0, -0.57, 0], r: [UP, 0, 0] }, gear: inside([0.5, 0.3, 0], [0, 0, 0]), delay: 0.06 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.5, 1.05, -0.8] },
    bone: 'foreArm', bot: { p: [0, -0.62, 0], r: [UP, 0, 0] }, gear: inside([0.5, -0.4, 0], [0, 0, 0]), delay: 0.1 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.4, 0.9, -1.8] },
    bone: 'thigh', bot: { p: [0, -0.4, 0], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.36, 1.4, -2.0] },
    bone: 'calf', bot: { p: [0, -0.36, 0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'heel', mirror: true, shape: HEEL, car: { p: [0.36, 0.62, -2.3] },
    bone: 'foot', bot: { p: [0, -0.12, -0.24] }, delay: 0.26 },
];
