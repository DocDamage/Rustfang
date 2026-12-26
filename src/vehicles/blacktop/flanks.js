// The sides: wings over the wheels, gills with a gun behind them, long doors, and two pipes a side that are not only
// for exhaust. Same format as nose.js.
import { wing } from '../../parts/curves.js';
import { band } from '../../parts/fittings.js';
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** Low over the front wheel, with one crease that runs the length of the car. On him it is the flare of a trouser. */
const ARCH = [
  wing({ line: [[-0.62, 0.23, 0.12], [-0.3, 0.27, 0.155], [0.12, 0.27, 0.165], [0.5, 0.2, 0.14], [0.8, 0.1, 0.07]],
    inside: -0.16, hub: [0.1, -0.2], clear: 0.475 }),
  tube('bronze', [[0.128, 0.13, -0.61], [0.166, 0.14, -0.3], [0.178, 0.135, 0.1], [0.152, 0.09, 0.5],
    [0.085, 0.03, 0.78]], 0.011, { sides: 4 }),
  box('amber', [0.02, 0.03, 0.09], [0.135, 0.02, 0.63], { glow: true, cut: 0.004, turn: [0, 0.2, 0] }),
];

/** Wide hips for wide tyres. */
const QUARTER = [
  wing({ line: [[-0.92, 0.18, 0.03], [-0.5, 0.29, 0.13], [-0.02, 0.33, 0.17], [0.4, 0.27, 0.13], [0.7, 0.19, 0.06]],
    inside: -0.22, hub: [0.05, -0.16], clear: 0.56 }),
  tube('bronze', [[0.036, 0.11, -0.9], [0.142, 0.15, -0.5], [0.188, 0.16, -0.02], [0.146, 0.14, 0.4],
    [0.066, 0.13, 0.69]], 0.011, { sides: 4 }),
  // Fuel cap, and the stripe that goes over the top.
  rod('bronze', [0.07, 0.07, 0.02, 'y', 16], [-0.04, 0.325, 0.12]), rod('seam', [0.048, 0.048, 0.024, 'y', 14],
    [-0.04, 0.325, 0.12]),
  orbit(5, 'y', rod('steel', [0.008, 0.008, 0.03, 'y', 5], [0, 0, 0.058])).map((bolt) => ({ ...bolt, spin: undefined,
    at: [-0.04 + Math.sin(bolt.spin[1]) * 0.058, 0.325, 0.12 + Math.cos(bolt.spin[1]) * 0.058] })),
];

/** Behind the front wheel: three gills, and six small barrels that look like a fourth. */
const GILL = [
  plate('body', [[-0.26, -0.36], [0.24, -0.36], [0.24, 0.22], [-0.26, 0.24]], [0.12, 0.02, 'x']),
  row(3, [0, 0.085, 0.02], box('seam', [0.02, 0.05, 0.3], [0.058, 0.06, 0.0], { cut: 0, turn: [0.12, 0, 0] })),
  row(3, [0, 0.085, 0.02], box('shade', [0.036, 0.016, 0.32], [0.066, 0.088, 0.0], { cut: 0.004, turn: [0.12, 0, 0] })),
  // The gun.
  loft('shade', [[-0.24, [[-0.02, -0.29], [0.08, -0.29], [0.1, -0.2], [0.08, -0.11], [-0.02, -0.11]]],
    [0.14, [[-0.02, -0.29], [0.09, -0.29], [0.12, -0.2], [0.09, -0.11], [-0.02, -0.11]]]]),
  ...Array.from({ length: 6 }, (_, i) => rod('steel', [0.015, 0.015, 0.2, 'z', 6],
    [0.055 + Math.sin(i * 1.047) * 0.042, -0.2 + Math.cos(i * 1.047) * 0.042, 0.22])),
  ...[0.16, 0.28].map((z) => rod('bronze', [0.066, 0.066, 0.024, 'z', 14], [0.055, -0.2, z])),
  rod('seam', [0.02, 0.02, 0.012, 'z', 8], [0.055, -0.2, 0.318]),
  box('bronze', [0.02, 0.022, 0.48], [0.06, 0.18, -0.01], { cut: 0.004 }),
  box('iron', [0.05, 0.5, 0.44], [-0.075, -0.06, 0], { cut: 0.01 }),
  row(3, [0, 0, 0.15], box('steel', [0.03, 0.44, 0.03], [-0.105, -0.06, 0], { cut: 0 })),
  row(4, [0, 0, 0.09], rod('brass', [0.011, 0.011, 0.05, 'x', 6], [0.09, -0.2, -0.06])),
];

/** Doors, which he closes quietly. Hung on end they are the plates on his shoulders. */
const DOOR = [
  loft('body', [[-0.56, [[-0.06, -0.26], [0.03, -0.26], [0.055, 0.08], [0.02, 0.2], [-0.06, 0.2]]],
    [-0.1, [[-0.06, -0.26], [0.045, -0.26], [0.075, 0.1], [0.03, 0.21], [-0.06, 0.21]]],
    [0.56, [[-0.06, -0.26], [0.04, -0.26], [0.066, 0.1], [0.026, 0.21], [-0.06, 0.21]]]]),
  // The crease, three laces of red cord, the mark, and his name below in letters you have to come close to read.
  tube('bronze', [[0.064, 0.09, -0.555], [0.082, 0.108, -0.1], [0.074, 0.108, 0.555]], 0.011, { sides: 4 }),
  ...[-0.5, 0.5].map((z) => box('seam', [0.012, 0.42, 0.012], [0.052, -0.05, z], { cut: 0, turn: [0, 0, -0.06] })),
  row(3, [0, 0, 0.055], box('silk', [0.016, 0.26, 0.026], [0.059, -0.08, 0.36], { cut: 0.004, turn: [0, 0, -0.07] })),
  row(3, [0, 0, 0.055], box('bronze', [0.02, 0.026, 0.034], [0.064, 0.05, 0.36], { cut: 0.004 })),
  box('body', [0.012, 0.3, 0.3], [0.06, -0.08, -0.02], { cut: 0, turn: [0, 0, -0.07], decal: 'blackMark' }),
  box('body', [0.01, 0.08, 0.5], [0.05, -0.215, -0.16], { cut: 0, turn: [0, 0, -0.07], decal: 'blackName' }),
  box('seam', [0.014, 0.036, 0.16], [0.056, 0.15, -0.36], { cut: 0, turn: [0, 0, 0.32] }),
  box('bronze', [0.02, 0.014, 0.13], [0.066, 0.152, -0.36], { cut: 0.004 }),
  // Inside: quilting, a strap instead of a handle.
  box('leather', [0.026, 0.36, 1.02], [-0.068, -0.03, 0], { cut: 0.008 }),
  row(4, [0, 0, 0.25], box('dark', [0.016, 0.36, 0.016], [-0.083, -0.03, 0], { cut: 0 })),
  tube('silk', [[-0.085, 0.1, 0.3], [-0.12, 0.06, 0.2], [-0.085, 0.1, 0.1]], 0.012, { sides: 5 }),
  row(2, [0, 0.26, 0], rod('steel', [0.022, 0.022, 0.07, 'y', 8], [-0.03, -0.04, 0.565])),
];

/** Two pipes along the sill under a drilled shield. Pointed the other way, they are the last thing people see. */
const PIPES = [
  ...[0.052, -0.052].map((y) => [
    lathe('iron', [[0.046, 0.62], [0.056, 0.62], [0.052, 0.5], [0.052, -0.5], [0, -0.54], [0, 0.4], [0.04, 0.42],
      [0.046, 0.62]], 'z', [0, y, 0], { sides: 14 }),
    lathe('bronze', [[0.047, 0.63], [0.064, 0.625], [0.067, 0.5], [0.056, 0.46]], 'z', [0, y, 0], { sides: 16 }),
    rod('seam', [0.04, 0.04, 0.01, 'z', 12], [0, y, 0.46])]),
  loft('shade', [[-0.4, [[0.02, -0.12], [0.07, -0.1], [0.085, 0], [0.07, 0.1], [0.02, 0.12]]],
    [0.4, [[0.02, -0.12], [0.07, -0.1], [0.085, 0], [0.07, 0.1], [0.02, 0.12]]]]),
  ...[0.055, 0, -0.055].map((y, i) => row(9, [0, 0, 0.082], rod('seam', [0.018, 0.018, 0.01, 'x', 7],
    [0.082 - Math.abs(y) * 0.12, y, i % 2 ? 0.02 : -0.02]))),
  ...[-0.36, 0.0, 0.36].map((z) => box('bronze', [0.05, 0.27, 0.03], [0.036, 0, z], { cut: 0.01 })),
  box('iron', [0.06, 0.2, 0.9], [-0.05, 0, -0.05], { cut: 0.015 }),
  // Breech, bolt and trigger rod.
  box('steel', [0.13, 0.23, 0.17], [0, 0, -0.55], { cut: 0.03 }), rod('bronze', [0.03, 0.03, 0.17, 'x', 10],
    [0, 0, -0.56]),
  tube('cable', [[-0.03, 0.12, -0.5], [-0.06, 0.13, -0.1], [-0.02, 0.12, 0.3]], 0.011, { sides: 4 }),
];

/** Four slats over the breech that open for heat, or for show. */
const SHUTTER = [
  box('shade', [0.05, 0.24, 0.26], [0, 0, 0], { cut: 0.012 }),
  row(4, [0, 0.052, 0], box('bronze', [0.022, 0.034, 0.22], [0.034, 0, 0], { cut: 0.004, turn: [0, 0, 0.55] })),
  row(2, [0, 0, 0.24], box('body', [0.066, 0.25, 0.022], [0.006, 0, 0], { cut: 0.006 })),
  rod('chrome', [0.01, 0.01, 0.22, 'y', 6], [0.052, 0, 0.09]),
  row(2, [0, 0.2, 0], rod('steel', [0.013, 0.013, 0.02, 'x', 6], [0.036, 0, -0.105])),
];

/** Bullet mirrors, on stalks, for looking at people who are behind him, where they belong. */
const MIRROR = [
  tube('shade', [[-0.08, -0.08, 0.02], [-0.03, -0.02, 0.01], [0, 0, 0]], 0.012, { sides: 5 }),
  lathe('body', [[0.03, -0.07], [0.055, -0.07], [0.058, -0.02], [0.044, 0.05], [0, 0.1]].reverse(), 'z', [0, 0, 0],
    { sides: 12 }),
  band('bronze', 0.055, 0.02, 'z', [0, 0, -0.06], 12), rod('glass', [0.048, 0.048, 0.012, 'z', 12], [0, 0, -0.066]),
];

export const FLANK_PARTS = [
  { name: 'arch', mirror: true, shape: ARCH, car: { p: [0.8, 0.62, 1.5] },
    bone: 'calf', bot: { p: [0.17, -0.44, 0.08], r: [UP - 0.06, 0, 0.12] }, delay: 0.18 },
  { name: 'quarter', mirror: true, shape: QUARTER, car: { p: [0.86, 0.64, -1.4] },
    bone: 'thigh', bot: { p: [0.26, -0.52, 0.02], r: [UP, Math.PI, 0.14] }, delay: 0.2 },
  { name: 'gill', mirror: true, shape: GILL, car: { p: [0.88, 0.62, 0.64] },
    bone: 'chest', bot: { p: [0.5, -0.32, 0.0], r: [0.1, 0.12, -0.16] }, delay: 0.14 },
  { name: 'door', mirror: true, shape: DOOR, car: { p: [0.9, 0.62, -0.16] },
    bone: 'upperArm', bot: { p: [0.24, -0.26, 0], r: [UP, 0, 0.16] }, delay: 0.1 },
  { name: 'pipes', mirror: true, shape: PIPES, car: { p: [0.96, 0.27, -0.1], r: [0, Math.PI, Math.PI] },
    bone: 'foreArm', bot: { p: [0.17, -0.46, 0.0], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'shutter', mirror: true, shape: SHUTTER, car: { p: [0.95, 0.27, 0.64] },
    bone: 'foreArm', bot: { p: [0.27, 0.05, 0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'mirror', mirror: true, shape: MIRROR, car: { p: [0.94, 0.92, 0.42] },
    bone: 'chest', bot: { p: [0.4, 0.7, -0.1], r: [0, 0, 0.3] }, delay: 0.2 },
];
