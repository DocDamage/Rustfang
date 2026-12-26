// Slim, plated limbs that travel folded under the floor. Modelled lying down: +Z runs away from the body and +Y faces
// the front.
import { band, coils } from '../../parts/fittings.js';
import { fist, joint, ram } from '../../parts/mechanics.js';
import { box, loft, plate, rod, row, scaled, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** A plate folded along its middle, `w` wide, standing `high` off the limb. */
const fold = (w, low, high) => [[-w, low], [w, low], [w * 0.86, low + (high - low) * 0.6], [0, high],
  [-w * 0.86, low + (high - low) * 0.6]];

const UPPER_ARM = [
  joint(0.12, 0.2, 0.42), rod('iron', [0.13, 0.13, 0.24, 'x', 14], [0, 0, -0.4]),
  box('steel', [0.15, 0.17, 0.66], [0, 0, 0], { cut: 0.03 }),
  loft('shade', [[-0.3, fold(0.1, 0.05, 0.13)], [0.05, fold(0.12, 0.05, 0.16)], [0.28, fold(0.09, 0.05, 0.12)]]),
  row(4, [0, 0, 0.13], box('iron', [0.18, 0.19, 0.03], [0, -0.01, 0], { cut: 0.008 })),
  twin(ram(0.065, -0.1, -0.32, 0.34, 0.03), rod('bronze', [0.05, 0.05, 0.03, 'x', 8], [0.12, 0, -0.4])),
  tube('cable', [[-0.09, 0.04, -0.36], [-0.14, 0.03, 0], [-0.1, 0, 0.38]], 0.014, { sides: 5 }),
];

/** Under the pipes: a plain bracer, laced on the inside. */
const FORE_ARM = [
  joint(0.115, 0.2, -0.44), box('steel', [0.16, 0.17, 0.7], [0, 0, 0], { taper: [0.92, 1, 0], cut: 0.03 }),
  loft('body', [[-0.32, fold(0.09, 0.05, 0.13)], [0.02, fold(0.12, 0.05, 0.17)], [0.33, fold(0.1, 0.05, 0.13)]]),
  box('bronze', [0.02, 0.02, 0.5], [0, 0.165, 0], { cut: 0.004 }),
  row(4, [0, 0, 0.12], box('silk', [0.2, 0.05, 0.03], [-0.02, -0.075, 0.02], { cut: 0.006 })),
  twin(ram(0.05, -0.1, -0.34, 0.36, 0.026)), band('bronze', 0.1, 0.06, 'z', [0, 0, 0.4], 12),
];

const THIGH = [
  rod('iron', [0.15, 0.15, 0.24, 'x', 14], [0, 0, -0.48]), joint(0.135, 0.22, 0.52),
  box('steel', [0.2, 0.21, 0.82], [0, 0, 0], { cut: 0.04 }),
  row(5, [0, 0, 0.15], box('iron', [0.23, 0.23, 0.035], [0, 0, 0], { cut: 0.008 })),
  twin(ram(0.08, -0.13, -0.38, 0.42, 0.036),
    tube('rubber', [[0.08, 0.1, -0.44], [0.13, 0.12, 0], [0.09, 0.09, 0.44]], 0.02, { sides: 5 })),
];

const CALF = [
  joint(0.115, 0.22, 0.54),
  loft('steel', [[-0.5, fold(0.1, -0.12, 0.09)], [-0.12, fold(0.12, -0.14, 0.09)], [0.48, fold(0.08, -0.08, 0.06)]]),
  row(5, [0, 0, 0.17], box('iron', [0.23, 0.2, 0.035], [0, -0.03, 0], { cut: 0.008 })),
  coils('spring', 0.05, -0.28, 0.14, 7, 0.013, 'z', [0, -0.17, 0], 10), rod('chrome', [0.022, 0.022, 0.8, 'z', 8],
    [0, -0.17, 0]),
  twin(tube('cable', [[0.08, -0.06, -0.44], [0.13, -0.04, 0], [0.08, -0.04, 0.44]], 0.013, { sides: 5 })),
];

/** The floor of the car, pressed into pleats. Two panels of it make the front of a pair of wide trousers. */
const PLEATS = [
  loft('shade', [[-0.46, fold(0.19, -0.03, 0.05)], [0.0, fold(0.23, -0.02, 0.07)], [0.46, fold(0.28, 0.0, 0.08)]]),
  ...[-0.17, -0.1, -0.035, 0.035, 0.1, 0.17].map((x) => (
    tube('dark', [[x * 0.95, 0.058 - Math.abs(x) * 0.12, -0.45], [x * 1.15, 0.078 - Math.abs(x) * 0.12, 0],
      [x * 1.42, 0.092 - Math.abs(x) * 0.14, 0.45]], 0.014, { sides: 4 }))),
  tube('bronze', [[-0.28, 0.0, 0.46], [-0.24, 0.05, 0.465], [0, 0.082, 0.467], [0.24, 0.05, 0.465],
    [0.28, 0.0, 0.46]], 0.012, { sides: 4 }),
  row(2, [0, 0, 0.6], rod('steel', [0.014, 0.014, 0.02, 'y', 6], [0, 0.07, 0])),
];

const KNEE = [
  loft('body', [[-0.13, fold(0.1, 0, 0.06)], [0.02, fold(0.14, 0, 0.13)], [0.19, fold(0.05, 0, 0.05)]]),
  rod('bronze', [0.035, 0.035, 0.03, 'y', 8], [0, 0.12, 0.02]),
];

/** Split-toed, flat, and set down quietly. */
const FOOT = [
  box('steel', [0.2, 0.15, 0.26], [0, 0.03, -0.12], { taper: [0.8, 0.8, 0], cut: 0.03 }),
  rod('iron', [0.08, 0.08, 0.25, 'x', 12], [0, 0.09, -0.1]),
  ...[[0.065, 0.075, 0.42], [-0.06, 0.055, 0.38]].map(([x, w, far]) => loft('shade', [
    [-0.04, [[x - w, -0.09], [x + w, -0.09], [x + w * 0.9, 0.06], [x - w * 0.9, 0.06]]],
    [0.2, [[x - w, -0.09], [x + w, -0.09], [x + w * 0.9, 0.01], [x - w * 0.9, 0.01]]],
    [far, [[x - w * 0.7, -0.09], [x + w * 0.7, -0.09], [x + w * 0.6, -0.05], [x - w * 0.6, -0.05]]]])),
  box('silk', [0.24, 0.035, 0.05], [0, 0.045, 0.07], { cut: 0.008, turn: [0.24, 0, 0] }),
  box('rubber', [0.25, 0.035, 0.6], [0, -0.105, 0.05], { cut: 0.008 }),
  row(6, [0, 0, 0.09], box('dark', [0.255, 0.02, 0.03], [0, -0.115, 0.05], { cut: 0 })),
  plate('bronze', [[-0.25, -0.09], [-0.25, 0.06], [-0.2, 0.1], [-0.16, -0.09]], [0.16, 0.01, 'x']),
];

export const LIMB_PARTS = [
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.42, 0.44, 1.42] },
    bone: 'upperArm', bot: { p: [0, -0.44, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.42, 0.42, 0.52] },
    bone: 'foreArm', bot: { p: [0, -0.47, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'fist', mirror: true, shape: scaled(0.72, fist('shade')), car: { p: [0.2, 0.5, 1.6], r: [UP, 0, 0] },
    bone: 'hand', bot: { p: [0, -0.14, 0] }, delay: 0.12 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.36, 0.36, -0.5] },
    bone: 'thigh', bot: { p: [0, -0.52, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.34, 0.5, -1.45] },
    bone: 'calf', bot: { p: [0, -0.55, 0], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'pleats', mirror: true, shape: PLEATS, car: { p: [0.34, 0.2, 0.2], r: [Math.PI, 0, 0] },
    bone: 'thigh', bot: { p: [0.02, -0.46, 0.15], r: [UP - 0.05, 0, 0] }, delay: 0.14 },
  { name: 'knee', mirror: true, shape: KNEE, car: { p: [0.5, 0.36, 1.0] },
    bone: 'calf', bot: { p: [0, 0.04, 0.15], r: [UP, 0, 0] }, delay: 0.2 },
  { name: 'foot', mirror: true, shape: FOOT, car: { p: [0.4, 0.32, -1.98], r: [0, Math.PI, 0] },
    bone: 'foot', bot: { p: [0, -0.1, 0.02] }, delay: 0.26 },
];
