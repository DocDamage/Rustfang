// Wheels, side pipes and the jets they turn into. Same format as front.js. Axles run along X.
import { box, lathe, orbit, ring, rod, row, scaled, tube } from '../../parts/pieces.js';
import { magWheel } from '../../parts/wheels.js';

const UP = Math.PI / 2;

const SIDE_PIPE = [
  rod('chrome', [0.075, 0.075, 1.36, 'z', 14]),
  // Slotted heat shield, clamps and hangers.
  row(9, [0, 0, 0.1], box('seam', [0.02, 0.05, 0.055], [0.068, 0.01, 0.06], { cut: 0 })),
  row(4, [0, 0, 0.36], ring('steel', [0.08, 0.012, 'z', 14], [0, 0, 0.06])),
  row(3, [0, 0, 0.4], box('iron', [0.05, 0.1, 0.05], [-0.05, 0.06, 0])),
  lathe('chrome', [[0.075, -0.6], [0.1, -0.68], [0.1, -0.72], [0.085, -0.72], [0.07, -0.6]], 'z', [0, 0, 0]),
  lathe('seam', [[0, -0.66], [0.085, -0.66], [0.085, -0.64], [0, -0.64]], 'z', [0, 0, 0]),
];

const UPPER_PIPE = [
  rod('copper', [0.06, 0.06, 1.0, 'z', 12], [0, 0, -0.08]),
  tube('copper', [[0, 0, 0.42], [0, 0.02, 0.52], [-0.06, 0.06, 0.6], [-0.12, 0.1, 0.62]], 0.06, { sides: 12 }),
  lathe('steel', [[0.06, -0.3], [0.092, -0.24], [0.092, 0.14], [0.06, 0.2]], 'z', [0, 0, -0.04]),
  row(6, [0, 0, 0.055], ring('iron', [0.092, 0.008, 'z', 12], [0, 0, -0.09])),
  row(2, [0, 0, 0.8], ring('steel', [0.064, 0.014, 'z', 12], [0, 0, -0.08])),
];

const JET = [
  lathe('iron', [[0.09, 0.15], [0.16, 0.13], [0.165, 0.02], [0.12, -0.1], [0.1, -0.16], [0.06, -0.16],
    [0.09, -0.02]], 'z'),
  // Overlapping petals round the nozzle and a hot core.
  orbit(9, 'z', box('steel', [0.085, 0.02, 0.17], [0, 0.155, 0.08], { turn: [0.16, 0, 0], cut: 0.006 })),
  lathe('ember', [[0, 0.06], [0.06, 0.04], [0.085, 0.0], [0, -0.02]], 'z', [0, 0, 0], { glow: true }),
  ring('copper', [0.13, 0.014, 'z', 14], [0, 0, -0.08]),
  orbit(3, 'z', tube('copper', [[0, 0.13, -0.08], [0, 0.17, -0.02], [0, 0.165, 0.05]], 0.01, { sides: 5 })),
];

// Rocket bells: twin tailpipes under the bumper, and the business end of the nitro bottles on his back.
const BELL = scaled(0.8,
  lathe('iron', [[0.12, 0.2], [0.21, 0.2], [0.215, 0.16], [0.17, 0.02], [0.1, -0.1], [0.075, -0.16], [0.05, -0.16],
    [0.06, -0.08], [0.13, 0.04], [0.18, 0.18]], 'z', [0, 0, 0], { sides: 20 }),
  ...[0.13, 0.05].map((z, i) => ring('copper', [0.2 - i * 0.035, 0.013, 'z', 20], [0, 0, z])),
  orbit(10, 'z', box('steel', [0.022, 0.02, 0.24], [0, 0.165, 0.05], { turn: [-0.42, 0, 0], cut: 0.005 })),
  lathe('ember', [[0, 0.02], [0.07, 0.01], [0.1, -0.04], [0, -0.08]], 'z', [0, 0, 0], { glow: true }),
  lathe('steel', [[0, 0.03], [0.11, 0.03], [0.11, -0.03], [0, -0.03]], 'z', [0, 0, -0.17], { sides: 12 }),
  orbit(6, 'z', rod('chrome', [0.014, 0.014, 0.05, 'z', 6], [0.085, 0, -0.14])),
  tube('copper', [[0.09, 0, -0.18], [0.2, 0.02, -0.12], [0.21, 0.03, 0.02], [0.2, 0.02, 0.09]], 0.014, { sides: 6 }));

export const RUNNING_PARTS = [
  { name: 'frontWheel', mirror: true, axle: 'front', radius: 0.43, shape: magWheel(0.43, 0.3),
    car: { p: [0.84, 0.43, 1.45] },
    bone: 'chest', bot: { p: [0.98, 0.5, -0.52], r: [0, -0.5, 0] }, delay: 0.12 },
  { name: 'rearWheel', mirror: true, axle: 'rear', radius: 0.47, shape: magWheel(0.47, 0.38),
    car: { p: [0.83, 0.47, -1.45] },
    bone: 'calf', bot: { p: [0.32, -0.7, -0.12] }, delay: 0.24 },
  // Side pipes swing round to become the forearm jets.
  { name: 'pipe', mirror: true, shape: SIDE_PIPE, car: { p: [1.03, 0.34, -0.1] },
    bone: 'foreArm', bot: { p: [0.11, -0.3, -0.27], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'pipeUpper', mirror: true, shape: UPPER_PIPE, car: { p: [1.02, 0.5, 0.0] },
    bone: 'foreArm', bot: { p: [-0.12, -0.32, -0.27], r: [UP, 0, 0] }, delay: 0.17 },
  { name: 'jet', mirror: true, shape: JET, car: { p: [1.03, 0.34, -0.92], r: [0, Math.PI, 0] },
    bone: 'foreArm', bot: { p: [0, 0.36, -0.27], r: [-UP, 0, 0] }, delay: 0.18 },
  { name: 'jetBack', mirror: true, burns: 'gear', shape: BELL, car: { p: [0.44, 0.33, -2.4], r: [0.05, Math.PI, 0] },
    bone: 'chest', bot: { p: [0.42, -0.62, -0.78], r: [UP, 0, 0] },
    gear: { bone: 'chest', p: [0.86, -0.42, -1.0], r: [UP, 0.3, 0] }, delay: 0.2 },
];
