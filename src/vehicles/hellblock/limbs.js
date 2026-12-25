// Arms and legs. They ride inside the car as frame rails and suspension. Same format as front.js.
// Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front.
import { fist, FINGERS, joint, ram } from '../../parts/mechanics.js';
import { box, lathe, orbit, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const UPPER_ARM = [
  joint(0.2, 0.34, -0.44), joint(0.16, 0.36, 0.46),
  box('steel', [0.24, 0.22, 0.7], [0, 0, 0], { taper: [0.9, 1, 0] }),
  row(4, [0, 0, 0.15], box('iron', [0.28, 0.26, 0.05])),
  twin(ram(0.09, 0.17, -0.36, 0.4, 0.05)), ram(0, -0.17, -0.34, 0.4, 0.065),
  tube('cable', [[-0.15, -0.06, -0.38], [-0.2, -0.02, -0.1], [-0.17, 0.05, 0.2], [-0.15, 0, 0.42]], 0.018),
  tube('rubber', [[-0.15, 0.04, -0.38], [-0.19, 0.08, -0.05], [-0.16, 0.0, 0.42]], 0.024),
];

const FORE_ARM = [
  box('dark', [0.28, 0.3, 0.74], [0, 0, 0.02], { cut: 0.05 }),
  box('body', [0.26, 0.07, 0.56], [0, 0.18, 0.06], { taper: [0.75, 0.94, 0] }),
  box('stripe', [0.08, 0.012, 0.5], [0, 0.219, 0.06], { cut: 0 }),
  row(3, [0, 0, 0.12], box('seam', [0.16, 0.012, 0.03], [0, 0.217, 0.2], { cut: 0 })),
  box('steel', [0.05, 0.2, 0.6], [-0.16, 0, 0]), row(5, [0, 0, 0.11], box('iron', [0.03, 0.22, 0.04], [-0.185, 0, 0])),
  ram(-0.1, -0.17, -0.34, 0.36, 0.045),
  // Wrist cuff.
  lathe('steel', [[0.12, 0.42], [0.2, 0.44], [0.22, 0.38], [0.2, 0.3], [0.12, 0.28]], 'z', [0, 0, 0], { sides: 14 }),
  ring('chrome', [0.21, 0.018, 'z', 18], [0, 0, 0.4]),
  orbit(7, 'z', rod('dark', [0.018, 0.018, 0.03, 'z', 6], [0.16, 0, 0.44])),
];

const KNUCKLES = [
  box('chrome', [0.3, 0.07, 0.5], [0.04, 0, 0], { cut: 0.025 }),
  box('chrome', [0.07, 0.2, 0.48], [0.24, 0.12, 0], { cut: 0.02 }),
  ...FINGERS.flatMap((z) => [
    lathe('chrome', [[0, 0.09], [0.022, 0.075], [0.05, 0.02], [0.055, 0], [0, 0]], 'y', [0.08, -0.03, z],
      { turn: [Math.PI, 0, 0], sides: 8 }),
    lathe('chrome', [[0, 0.05], [0.02, 0.04], [0.045, 0], [0, 0]], 'x', [0.27, 0.06, z], { sides: 8 }),
  ]),
];

const THIGH = [
  joint(0.23, 0.32, -0.48), joint(0.18, 0.4, 0.5),
  box('steel', [0.28, 0.28, 0.78], [0, 0, 0], { cut: 0.05 }),
  row(4, [0, 0, 0.17], box('iron', [0.32, 0.31, 0.05])),
  twin(ram(0.1, 0.19, -0.38, 0.44, 0.055)), twin(ram(0.09, -0.18, -0.36, 0.42, 0.05)),
  tube('cable', [[-0.17, 0, -0.4], [-0.23, 0.04, -0.1], [-0.2, -0.04, 0.2], [-0.2, 0, 0.44]], 0.02),
];

const COIL = Array.from({ length: 9 }, (_, i) => ring('spring', [0.085, 0.018, 'z', 14], [0, -0.2, -0.26 + i * 0.06],
  { turn: [0.18, 0, 0] }));

const CALF = [
  box('dark', [0.26, 0.28, 0.82], [0, 0, 0], { cut: 0.05 }),
  row(5, [0, 0, 0.13], box('iron', [0.3, 0.24, 0.04])),
  // Coil-over shock down the back of the leg.
  rod('chrome', [0.035, 0.035, 0.8, 'z', 10], [0, -0.2, 0]), COIL,
  rod('iron', [0.075, 0.075, 0.2, 'z', 12], [0, -0.2, 0.32]),
  rod('steel', [0.09, 0.09, 0.03, 'z', 14], [0, -0.2, -0.3]),
  joint(0.13, 0.3, 0.5),
  tube('rubber', [[-0.14, -0.08, -0.4], [-0.2, -0.05, 0], [-0.15, -0.02, 0.44]], 0.022),
  twin(ram(0.12, 0.14, -0.3, 0.44, 0.036)),
];

const HEEL = [
  box('dark', [0.38, 0.2, 0.36], [0, 0, 0], { taper: [0.8, 0.8, 0.02], cut: 0.04 }),
  box('steel', [0.44, 0.07, 0.42], [0, -0.09, 0.02]),
  row(4, [0, 0, 0.1], box('rubber', [0.4, 0.04, 0.05], [0, -0.115, 0.02])),
  rod('iron', [0.1, 0.1, 0.44, 'x', 14], [0, 0.1, 0.2]),
  twin(rod('chrome', [0.06, 0.06, 0.03, 'x', 8], [0.23, 0.1, 0.2])),
  box('shade', [0.3, 0.16, 0.05], [0, 0.03, -0.19], { turn: [0.2, 0, 0] }),
];

export const LIMB_PARTS = [
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.44, 0.5, 1.5] },
    bone: 'upperArm', bot: { p: [0, -0.46, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.42, 0.52, 0.5] },
    bone: 'foreArm', bot: { p: [0, -0.46, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'fist', mirror: true, shape: fist(), car: { p: [0.42, 0.6, 1.95] },
    bone: 'hand', bot: { p: [0, -0.18, 0] }, delay: 0.12 },
  { name: 'knuckles', mirror: true, shape: KNUCKLES, car: { p: [0.4, 0.44, 1.98] },
    bone: 'hand', bot: { p: [0, -0.55, 0] }, delay: 0.13 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.4, 0.5, -0.7] },
    bone: 'thigh', bot: { p: [0, -0.5, 0], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.36, 0.55, -1.6] },
    bone: 'calf', bot: { p: [0, -0.5, 0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'heel', mirror: true, shape: HEEL, car: { p: [0.36, 0.5, -2.0] },
    bone: 'foot', bot: { p: [0, -0.12, -0.22] }, delay: 0.26 },
];
