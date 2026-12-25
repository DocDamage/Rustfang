// What holds the truck up, and later what he hits people with: axles, links and springs. Same format as nose.js.
// Limb parts are modelled lying down: +Z runs away from the body and +Y faces the front.
import { fist, ram } from '../../parts/mechanics.js';
import { band, coils, limb } from '../../parts/fittings.js';
import { box, lathe, loft, orbit, rod, row, scaled, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** A coil-over as thick as a leg. */
const shock = (x, y, from, to, radius) => [
  rod('chrome', [radius * 0.45, radius * 0.45, to - from, 'z', 9], [x, y, (from + to) / 2]),
  coils('spring', radius, from + 0.08, to - 0.12, 7, radius * 0.24, 'z', [x, y, 0], 11),
  rod('iron', [radius * 0.92, radius * 0.92, 0.12, 'z', 11], [x, y, to - 0.06]),
  rod('steel', [radius * 1.2, radius * 1.2, 0.04, 'z', 12], [x, y, from + 0.06]),
];

const UPPER_ARM = [
  limb(0.96, 0.32, 0.36, { ribs: 4 }), shock(-0.24, 0.06, -0.34, 0.4, 0.085),
  box('body', [0.3, 0.07, 0.42], [0, 0.22, 0.12], { taper: [0.82, 0.94, 0] }),
  row(3, [0, 0, 0.11], box('seam', [0.18, 0.012, 0.03], [0, 0.257, 0.12], { cut: 0 })),
  // The stub axle that carries the wheel out on his shoulder.
  rod('iron', [0.13, 0.15, 0.3, 'x', 14], [0.26, -0.04, -0.46]),
];

const FORE_ARM = [
  limb(1.02, 0.38, 0.42, { core: 'dark', ribs: 5 }),
  // Pistons down both sides. They are what does it.
  twin(ram(0.27, 0.1, -0.44, 0.5, 0.075), ram(0.24, -0.16, -0.4, 0.48, 0.055)),
  box('shade', [0.34, 0.08, 0.6], [0, 0.25, -0.02], { taper: [0.82, 0.94, 0] }),
  box('bone', [0.24, 0.012, 0.22], [0, 0.294, 0.0], { cut: 0, decal: 'tombSkull', turn: [0, Math.PI, 0] }),
  lathe('steel', [[0.16, 0.5], [0.26, 0.52], [0.29, 0.46], [0.26, 0.36], [0.16, 0.34]], 'z', [0, 0, 0], { sides: 16 }),
  band('hot', 0.28, 0.05, 'z', [0, 0, 0.44], 16),
  orbit(8, 'z', rod('chrome', [0.02, 0.02, 0.03, 'z', 6], [0, 0.22, 0.525])),
];

const THIGH = [
  limb(0.94, 0.4, 0.42, { ribs: 4 }), twin(shock(0.28, 0.12, -0.4, 0.42, 0.08)),
  box('shade', [0.34, 0.07, 0.56], [0, 0.25, 0.02], { taper: [0.86, 0.95, 0] }),
  row(4, [0, 0, 0.13], box('hot', [0.26, 0.012, 0.04], [0, 0.288, 0.02], { cut: 0, turn: [0, 0.4, 0] })),
];

const CALF = [
  limb(0.94, 0.38, 0.42, { core: 'dark', ribs: 5 }), shock(0, -0.32, -0.36, 0.36, 0.12),
  tube('rubber', [[0.24, -0.14, -0.38], [0.3, -0.12, 0], [0.24, -0.12, 0.4]], 0.03, { sides: 5 }),
];

/** Half a live axle: the pumpkin side faces its twin. Stood on, it is a boot. */
const BOOT = [
  box('shade', [0.56, 0.2, 0.86], [0, 0, 0.1], { taper: [0.84, 0.9, -0.03], cut: 0.05 }),
  box('steel', [0.64, 0.08, 0.96], [0, -0.13, 0.1], { cut: 0.02 }),
  row(6, [0, 0, 0.16], box('rubber', [0.62, 0.05, 0.09], [0, -0.17, 0.1], { cut: 0.01 })),
  // Toecap out of something's jaw.
  loft('bone', [[0.42, [[-0.29, -0.09], [0.29, -0.09], [0.26, 0.1], [-0.26, 0.1]]],
    [0.6, [[-0.27, -0.09], [0.27, -0.09], [0.22, 0.05], [-0.22, 0.05]]],
    [0.68, [[-0.2, -0.08], [0.2, -0.08], [0.17, 0.0], [-0.17, 0.0]]]]),
  row(4, [0.12, 0, 0], box('bone', [0.09, 0.1, 0.08], [0, -0.1, 0.68], { cut: 0.018, taper: [1.1, 1, 0] })),
  rod('iron', [0.16, 0.16, 0.6, 'x', 16], [0, 0.1, -0.12]),
  twin(rod('chrome', [0.08, 0.08, 0.04, 'x', 8], [0.31, 0.1, -0.12]), ram(0.2, 0.17, -0.1, 0.46, 0.045)),
  box('hot', [0.5, 0.1, 0.03], [0, 0.0, -0.33], { cut: 0 }),
];

export const FRAME_PARTS = [
  { name: 'upperArmCore', mirror: true, shape: UPPER_ARM, car: { p: [0.56, 1.36, 0.62], r: [0.12, 0.22, 0] },
    bone: 'upperArm', bot: { p: [0, -0.5, 0], r: [UP, 0, 0] }, delay: 0.06 },
  { name: 'foreArmCore', mirror: true, shape: FORE_ARM, car: { p: [0.5, 1.34, -0.5], r: [0, Math.PI, 0] },
    bone: 'foreArm', bot: { p: [0, -0.52, 0], r: [UP, 0, 0] }, delay: 0.1 },
  { name: 'fist', mirror: true, shape: scaled(1.28, fist('shade')), car: { p: [0.36, 1.86, 0.36], r: [0, 0, 0] },
    bone: 'hand', bot: { p: [0, -0.22, 0] }, delay: 0.12 },
  { name: 'thighCore', mirror: true, shape: THIGH, car: { p: [0.42, 1.14, 1.55], r: [0, UP, 0] },
    bone: 'thigh', bot: { p: [0, -0.46, 0], r: [UP, 0, 0] }, delay: 0.14 },
  { name: 'calfCore', mirror: true, shape: CALF, car: { p: [0.42, 1.14, -1.55], r: [0, UP, 0] },
    bone: 'calf', bot: { p: [0, -0.45, 0], r: [UP, 0, 0] }, delay: 0.18 },
  { name: 'boot', mirror: true, shape: BOOT, car: { p: [0.34, 1.52, -2.3], r: [0, 0, 0] },
    bone: 'foot', bot: { p: [0.02, -0.1, 0.02] }, delay: 0.26 },
];
