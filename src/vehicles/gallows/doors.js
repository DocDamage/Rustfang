// Doors, windows, mirrors and the running boards. The left door ends up as a shield. Same format as nose.js.
import { box, lathe, loft, plate, rod, row, tube } from '../../parts/pieces.js';
import { band } from '../../parts/fittings.js';
import { sides } from './sides.js';

const UP = Math.PI / 2;

const skinOf = (edge) => [[-0.05, -0.35], [0.035, -0.35], [0.058, -0.22], [0.062, 0], [0.058, 0.2],
  [0.03 + edge, 0.35], [-0.05, 0.35]];

const DOOR = [
  loft('body', [[-0.47, skinOf(0)], [0.47, skinOf(0)]]),
  // Painted sign panel, belt rail, panel gaps.
  box('body', [0.012, 0.46, 0.86], [0.061, -0.02, 0], { decal: 'gallowsDoor' }),
  box('chrome', [0.03, 0.03, 0.92], [0.05, 0.3, 0]), box('shade', [0.02, 0.03, 0.92], [0.05, -0.31, 0]),
  box('seam', [0.014, 0.68, 0.014], [0.046, 0, 0.462], { cut: 0 }),
  box('seam', [0.014, 0.68, 0.014], [0.046, 0, -0.462], { cut: 0 }),
  // Handle, lock and three hinges.
  box('seam', [0.012, 0.055, 0.19], [0.058, 0.235, -0.3], { cut: 0 }),
  box('chrome', [0.04, 0.026, 0.17], [0.078, 0.238, -0.31]), rod('chrome', [0.03, 0.03, 0.03, 'x', 10],
    [0.066, 0.238, -0.23]),
  rod('chrome', [0.016, 0.016, 0.02, 'x', 8], [0.064, 0.165, -0.38]),
  row(2, [0, 0.4, 0], box('steel', [0.05, 0.08, 0.05], [0.04, -0.03, 0.48])),
  // Inside: quilting, window winder, map pocket and door bar, all on show behind the shield.
  box('leather', [0.03, 0.6, 0.84], [-0.06, 0, 0]),
  box('dark', [0.05, 0.2, 0.5], [-0.075, -0.2, 0.1]), box('cream', [0.02, 0.16, 0.2], [-0.085, -0.12, 0.18],
    { turn: [0.2, 0, 0] }),
  rod('chrome', [0.04, 0.04, 0.03, 'x', 12], [-0.09, 0.12, 0.12]),
  box('chrome', [0.02, 0.03, 0.14], [-0.11, 0.09, 0.17], { turn: [0.5, 0, 0] }),
  rod('dark', [0.02, 0.02, 0.05, 'x', 8], [-0.125, 0.06, 0.225]),
  row(3, [0, 0, 0.36], box('steel', [0.04, 0.64, 0.05], [-0.09, 0, -0.02])),
  row(2, [0, 0.52, 0], box('steel', [0.05, 0.05, 0.86], [-0.095, 0, 0])),
];

const EDGE = [[0.47, -0.24], [0.33, 0.24], [-0.44, 0.24], [-0.47, -0.24]];

const DOOR_WINDOW = [
  plate('glass', [[0.42, -0.2], [0.29, 0.2], [-0.4, 0.2], [-0.42, -0.2]], [0.04, 0.008, 'x'], [0, 0, 0],
    { decal: 'glare' }),
  ...EDGE.map((from, i) => {
    const to = EDGE[(i + 1) % 4];
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const lean = Math.atan2(to[1] - from[1], to[0] - from[0]);
    return box('body', [0.09, 0.075, long + 0.07], [0, (from[1] + to[1]) / 2, (from[0] + to[0]) / 2],
      { turn: [-lean, 0, 0], cut: 0.025 });
  }),
  // Quarter light, winder channel and an elbow's worth of worn paint.
  box('chrome', [0.05, 0.42, 0.02], [0.012, 0, 0.16], { cut: 0.005 }),
  ...EDGE.map(([z, y], i) => rod('steel', [0.014, 0.014, 0.03, 'x', 6], [0.045, y * 0.98, z * (i % 2 ? 0.97 : 0.98)])),
  box('rubber', [0.03, 0.03, 0.82], [0.035, -0.2, -0.01]),
  box('dark', [0.03, 0.36, 0.66], [-0.035, 0, -0.06]), row(3, [0, 0, 0.24], box('iron', [0.03, 0.4, 0.035],
    [-0.055, 0, -0.06])),
];

const MIRROR = [
  // A tall truck mirror on tubular arms, with a small round one under it.
  box('chrome', [0.17, 0.32, 0.05], [0.08, 0.06, 0], { cut: 0.02 }),
  box('glass', [0.145, 0.29, 0.012], [0.08, 0.06, -0.027], { cut: 0.004, decal: 'glare' }),
  lathe('chrome', [[0, 0.03], [0.05, 0.02], [0.062, -0.01], [0, -0.012]], 'z', [0.08, -0.18, 0], { sides: 14 }),
  rod('glass', [0.052, 0.052, 0.008, 'z', 14], [0.08, -0.18, -0.014]),
  tube('steel', [[-0.12, 0.26, -0.06], [0.0, 0.28, 0], [0.08, 0.27, 0.012], [0.08, 0.1, 0.03]], 0.013, { sides: 6 }),
  tube('steel', [[-0.12, -0.26, -0.06], [0.0, -0.27, 0], [0.08, -0.26, 0.012], [0.08, -0.1, 0.03]], 0.013),
  tube('steel', [[-0.12, 0.0, -0.04], [0.02, 0.0, 0.03], [0.08, 0.04, 0.035]], 0.01, { sides: 5 }),
  row(2, [0, 0.52, 0], box('steel', [0.03, 0.07, 0.07], [-0.125, 0, -0.06])),
  box('hazard', [0.17, 0.03, 0.055], [0.08, 0.23, 0]),
];

const RUNNING_BOARD = [
  box('iron', [0.32, 0.05, 0.94], [0, 0.05, 0], { skin: 'tread' }),
  box('chrome', [0.03, 0.07, 0.96], [0.165, 0.045, 0]), box('hazard', [0.012, 0.045, 0.9], [0.184, 0.045, 0]),
  row(4, [0, 0, 0.26], rod('steel', [0.014, 0.014, 0.02, 'y', 6], [0.11, 0.08, 0])),
  // Saddle tank slung underneath on two straps.
  lathe('steel', [[0, 0.4], [0.07, 0.395], [0.12, 0.36], [0.13, 0.3], [0.13, -0.3], [0.12, -0.36], [0.07, -0.395],
    [0, -0.4]], 'z', [-0.03, -0.11, 0], { sides: 18 }),
  row(2, [0, 0, 0.42], band('iron', 0.13, 0.05, 'z', [-0.03, -0.11, 0])),
  lathe('chrome', [[0, 0.04], [0.04, 0.035], [0.045, 0], [0, 0]], 'x', [0.09, -0.08, -0.06], { sides: 12 }),
  tube('rubber', [[-0.06, -0.1, 0.4], [-0.08, -0.06, 0.46], [-0.14, 0.0, 0.47]], 0.02),
  row(2, [0, 0, 0.62], box('iron', [0.06, 0.14, 0.05], [-0.12, -0.02, 0])),
];

export const DOOR_PARTS = [
  ...sides({ name: 'door', shape: DOOR, car: { p: [0.86, 0.96, 0.5] }, delay: 0.14,
    left: { bone: 'foreArmL', bot: { p: [0.3, -0.62, 0.06], r: [Math.PI, 0, 0] } },
    right: { bone: 'pelvis', bot: { p: [-0.98, -0.12, 0.04], r: [0, 0, -0.16] } } }),
  ...sides({ name: 'doorWindow', shape: DOOR_WINDOW, car: { p: [0.83, 1.56, 0.48], r: [0, 0, 0.17] }, delay: 0.16,
    left: { bone: 'foreArmL', bot: { p: [0.3, -1.2, 0.06], r: [Math.PI, 0, 0] } },
    right: { bone: 'chest', bot: { p: [-0.8, -0.44, 0.05], r: [UP, 0, -0.12] } } }),
  ...sides({ name: 'mirror', shape: MIRROR, car: { p: [1.0, 1.52, 0.98] }, delay: 0.16,
    left: { bone: 'chest', bot: { p: [0.86, 0.84, -0.2] } },
    right: { bone: 'chest', bot: { p: [-0.9, 0.9, -0.2] } } }),
  { name: 'runningBoard', mirror: true, shape: RUNNING_BOARD, car: { p: [0.89, 0.44, 0.5] },
    bone: 'thigh', bot: { p: [0.24, -0.5, -0.1], r: [UP, 0, 0] }, delay: 0.2 },
];
