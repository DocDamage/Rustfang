// Tools of a petty trade: tow sling, chains, cones, wheel clamp, tanks and mud flaps. Same format as nose.js.
import { box, lathe, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { band, chain } from '../../parts/fittings.js';
import { sides } from './sides.js';

/** Rubber belts on a bar, for lifting somebody's pride and joy by its bumper. Hangs from its bar. */
const SLING = [
  rod('steel', [0.04, 0.04, 1.0, 'x', 12]), twin(band('iron', 0.04, 0.05, 'x', [0.46, 0, 0], 10),
    lathe('chrome', [[0, 0.03], [0.05, 0.02], [0.05, 0], [0, 0]], 'x', [0.5, 0, 0])),
  row(4, [0.21, 0, 0], box('rubber', [0.16, 0.5, 0.03], [0, -0.25, -0.02], { cut: 0.008 })),
  row(4, [0.21, 0, 0], box('hazard', [0.162, 0.08, 0.034], [0, -0.4, -0.02], { cut: 0 })),
  row(4, [0.21, 0, 0], box('steel', [0.17, 0.05, 0.05], [0, -0.05, -0.02])),
  row(4, [0.21, 0, 0], rod('chrome', [0.014, 0.014, 0.06, 'z', 6], [0.05, -0.05, -0.02])),
  row(4, [0.21, 0, 0], rod('chrome', [0.014, 0.014, 0.06, 'z', 6], [-0.05, -0.05, -0.02])),
  box('steel', [0.9, 0.06, 0.06], [0, -0.52, -0.02]),
  twin(chain(4, 0.47, -0.05, 0.03),
    tube('steel', [[0.47, -0.27, 0.03], [0.47, -0.34, 0.05], [0.47, -0.36, 0.0], [0.47, -0.32, -0.03]], 0.018)),
];

const CHAINS = [
  box('iron', [0.05, 0.05, 0.36], [0, 0, 0]),
  row(2, [0, 0, 0.26], rod('steel', [0.03, 0.03, 0.03, 'x', 8], [0.03, 0, 0])),
  chain(6, 0.035, -0.05, -0.13), chain(4, 0.035, -0.05, 0.0), chain(7, 0.035, -0.05, 0.13),
  // Grab hooks on the ends.
  ...[[-0.13, -0.42], [0.13, -0.47]].map(([z, y]) => tube('yellow', [[0.035, y, z], [0.035, y - 0.06, z - 0.02],
    [0.035, y - 0.11, z + 0.02], [0.035, y - 0.07, z + 0.06]], 0.018, { sides: 7 })),
];

/** Two traffic cones, stolen from the council. */
const CONES = [0, 0.09].map((lift) => [
  box('dark', [0.32, 0.03, 0.32], [0, 0.016 + lift * 1.1, 0], { taper: [0.94, 0.94, 0] }),
  lathe('yellow', [[0, 0.44], [0.026, 0.44], [0.12, 0.02], [0, 0.02]], 'y', [0, lift, 0], { sides: 16 }),
  lathe('cream', [[0.064, 0.29], [0.093, 0.17], [0.08, 0.17], [0.05, 0.29]], 'y', [0, lift, 0], { sides: 16 }),
  lathe('stripe', [[0.107, 0.1], [0.116, 0.065], [0.1, 0.065], [0.09, 0.1]], 'y', [0, lift, 0], { sides: 16 }),
]);

/** A yellow wheel clamp. On the left fist it is a knuckleduster. */
const CLAMP = [
  plate('yellow', [[-0.24, 0.1], [-0.2, 0.2], [0.2, 0.2], [0.24, 0.1], [0.24, -0.1], [0.15, -0.1], [0.14, 0.08],
    [-0.14, 0.08], [-0.15, -0.1], [-0.24, -0.1]], [0.12, 0.025, 'x']),
  rod('yellow', [0.16, 0.16, 0.04, 'x', 22], [0.085, 0.02, 0]), rod('stripe', [0.12, 0.12, 0.045, 'x', 22],
    [0.088, 0.02, 0]),
  rod('cream', [0.1, 0.1, 0.05, 'x', 20], [0.09, 0.02, 0]),
  box('stripe', [0.012, 0.03, 0.13], [0.118, 0.02, 0], { cut: 0 }),
  // Padlock, jaws and studs across the leading edge.
  box('steel', [0.07, 0.1, 0.09], [0.06, -0.12, 0.0]), ring('chrome', [0.032, 0.01, 'x', 12], [0.06, -0.065, 0]),
  row(2, [0, 0, 0.4], box('steel', [0.16, 0.06, 0.08], [0, -0.12, 0])),
  row(4, [0, 0, 0.105], lathe('chrome', [[0, 0.1], [0.022, 0.085], [0.045, 0.03], [0.05, 0], [0, 0]], 'y',
    [0, 0.19, 0], { sides: 8 })),
  row(2, [0, 0, 0.42], rod('chrome', [0.02, 0.02, 0.15, 'x', 8], [0, 0.03, 0])),
];

const AIR_TANK = [
  lathe('shade', [[0, 0.38], [0.08, 0.37], [0.13, 0.31], [0.14, 0.26], [0.14, -0.26], [0.13, -0.31], [0.08, -0.37],
    [0, -0.38]], 'z', [0, 0, 0], { sides: 18 }),
  row(2, [0, 0, 0.36], band('steel', 0.14, 0.04)),
  row(2, [0, 0, 0.36], box('iron', [0.12, 0.05, 0.06], [0, 0.15, 0])),
  rod('brass', [0.03, 0.03, 0.08, 'z', 8], [0, 0.03, 0.41]),
  rod('chrome', [0.04, 0.04, 0.02, 'z', 12], [0, 0.03, 0.46]),
  lathe('chrome', [[0, 0.03], [0.05, 0.025], [0.055, 0], [0, 0]], 'x', [0.13, 0, 0.0], { sides: 14 }),
  rod('cream', [0.042, 0.042, 0.035, 'x', 14], [0.143, 0, 0.0]),
  tube('copper', [[0, 0.04, 0.4], [0.08, 0.12, 0.36], [0.12, 0.13, 0.1], [0.1, 0.13, -0.3]], 0.013, { sides: 6 }),
  box('cream', [0.02, 0.1, 0.14], [0.135, 0.0, -0.15], { decal: 'warning', cut: 0 }),
];

const MUD_FLAP = [
  box('steel', [0.46, 0.05, 0.05]), row(4, [0.11, 0, 0], rod('chrome', [0.014, 0.014, 0.06, 'z', 6])),
  box('rubber', [0.44, 0.4, 0.03], [0, -0.22, 0], { cut: 0.008 }),
  box('stripe', [0.4, 0.2, 0.034], [0, -0.17, 0], { cut: 0, decal: 'gallowsSlogan' }),
  box('chrome', [0.42, 0.04, 0.045], [0, -0.4, 0]),
];

export const CARGO_PARTS = [
  { name: 'sling', shape: SLING, car: { p: [0, 0.98, -2.68] }, sway: 0.8, loose: true,
    bone: 'pelvis', bot: { p: [0, -0.06, -0.58] }, delay: 0.28 },
  { name: 'chains', mirror: true, shape: CHAINS, car: { p: [0.965, 1.1, -2.32] }, sway: 0.7, loose: true,
    bone: 'chest', bot: { p: [0.78, -0.34, 0.16] }, delay: 0.2 },
  { name: 'cones', mirror: true, shape: CONES, car: { p: [0.8, 1.41, -1.1] },
    bone: 'calf', bot: { p: [0, 0.02, 0.2], r: [Math.PI / 2, 0, 0] }, delay: 0.24 },
  { name: 'clamp', shape: CLAMP, car: { p: [0.3, 1.16, -1.35], r: [0, 0.4, Math.PI / 2] },
    bone: 'handL', bot: { p: [0.02, -0.45, 0], r: [Math.PI, 0, 0] }, delay: 0.12 },
  // Side by side like a diver's, out of the way of the wheel on the other half of his back.
  ...sides({ name: 'airTank', shape: AIR_TANK, car: { p: [0.36, 0.5, -0.62] }, delay: 0.18,
    left: { bone: 'chest', bot: { p: [0.47, -0.42, -0.72], r: [Math.PI / 2, 0, 0] } },
    right: { bone: 'chest', bot: { p: [0.15, -0.42, -0.78], r: [Math.PI / 2, 0, 0] } } }),
  { name: 'mudFlap', mirror: true, shape: MUD_FLAP, car: { p: [0.82, 0.72, -2.32] }, sway: 0.8, loose: true,
    bone: 'pelvis', bot: { p: [0.5, -0.12, -0.46], r: [0, 0, 0] }, delay: 0.24 },
];
