// Wheels, boost pipes and the blowers he hovers on. Same format as trunk.js. Axles run along X.
import { box, lathe, orbit, rod, row, tube } from '../../parts/pieces.js';
import { drum, tyre } from '../../parts/wheels.js';

const UP = Math.PI / 2;
const RADIUS = 0.4;
const WIDTH = 0.34;
const RIM = RADIUS * 0.56;

/** A small fat council wheel: dished steel, slots, and a grease cap in the signature colour. */
const WHEEL = [
  tyre(RADIUS, WIDTH, RIM, 14),
  lathe('tank', [[RIM + 0.012, 0.14], [RIM + 0.012, 0.18], [RIM * 0.9, 0.18], [RIM * 0.82, 0.08], [RIM * 0.5, 0.05],
    [RIM * 0.45, 0.12], [0, 0.12], [0, 0.02], [RIM * 0.86, 0.02], [RIM * 0.86, -0.15], [RIM + 0.01, -0.15]], 'x',
  [0, 0, 0], { sides: 18 }),
  orbit(8, 'x', rod('seam', [0.026, 0.026, 0.02, 'x', 6], [0.071, RIM * 0.67, 0])),
  lathe('body', [[0, 0.21], [0.04, 0.2], [0.062, 0.17], [0.066, 0.11], [0, 0.11]], 'x', [0, 0, 0], { sides: 14 }),
  orbit(6, 'x', rod('chrome', [0.015, 0.015, 0.04, 'x', 6], [0.13, RIM * 0.38, 0])),
  lathe('hazard', [[RIM, 0.186], [RIM * 0.86, 0.186], [RIM * 0.86, 0.17], [RIM, 0.17]], 'x', [0, 0, 0], { sides: 18 }),
  drum(RIM, WIDTH / 2),
];

const JET = [
  lathe('iron', [[0.08, 0.17], [0.13, 0.15], [0.135, 0.02], [0.1, -0.12], [0.075, -0.14], [0.1, -0.17], [0.075, -0.2],
    [0.1, -0.23], [0.075, -0.26], [0.09, -0.3], [0, -0.3], [0, -0.02],
    [0.07, 0]], 'z'),
  orbit(8, 'z', box('steel', [0.08, 0.018, 0.16], [0, 0.128, 0.1], { turn: [0.16, 0, 0], cut: 0.005 })),
  lathe('ember', [[0, 0.07], [0.05, 0.05], [0.075, 0.01], [0, 0]], 'z', [0, 0, 0], { glow: true }),
  tube('copper', [[0, 0.1, -0.26], [0, 0.17, -0.1], [0, 0.15, 0.06]], 0.013, { sides: 5 }),
  box('iron', [0.1, 0.06, 0.16], [0, -0.11, -0.12]),
];

/** A square-shouldered air blower: fan intake behind, flap vanes in the mouth. +Z is where the air goes. */
const BLOWER = [
  lathe('tank', [[0.13, 0.16], [0.18, 0.18], [0.19, 0.14], [0.15, 0.02], [0.17, -0.06], [0.17, -0.16], [0.12, -0.2],
    [0, -0.2], [0, -0.02], [0.12, 0]], 'z', [0, 0, 0], { sides: 14 }),
  lathe('hazard', [[0.186, 0.17], [0.198, 0.17], [0.198, 0.125], [0.18, 0.12]], 'z', [0, 0, 0], { sides: 14 }),
  lathe('ember', [[0, 0.04], [0.09, 0.03], [0.12, 0.0], [0, -0.01]], 'z', [0, 0, 0], { glow: true, sides: 12 }),
  row(3, [0, 0.085, 0], box('steel', [0.27, 0.016, 0.1], [0, 0, 0.1], { cut: 0.004 })),
  box('steel', [0.016, 0.27, 0.05], [0, 0, 0.11], { cut: 0 }),
  // Finned intake and mounting knuckle.
  orbit(10, 'z', box('iron', [0.018, 0.05, 0.1], [0, 0.17, -0.11], { cut: 0 })),
  rod('dark', [0.1, 0.1, 0.05, 'z', 14], [0, 0, -0.21]),
  row(3, [0, 0.05, 0], box('steel', [0.17, 0.014, 0.02], [0, 0, -0.235], { cut: 0 })),
  box('iron', [0.1, 0.12, 0.1], [0, -0.18, -0.1]), rod('iron', [0.04, 0.04, 0.12, 'x', 10], [0, -0.21, -0.1]),
  tube('rubber', [[0.05, 0.16, -0.14], [0.02, 0.25, -0.1], [-0.04, 0.24, 0.02], [-0.04, 0.17, 0.08]], 0.02),
];

export const RUNNING_PARTS = [
  { name: 'frontWheel', mirror: true, axle: 'front', radius: RADIUS, shape: WHEEL, car: { p: [0.84, RADIUS, 1.02] },
    bone: 'foreArm', bot: { p: [0.27, 0.04, -0.04] }, delay: 0.18 },
  { name: 'rearWheel', mirror: true, axle: 'rear', radius: RADIUS, shape: WHEEL, car: { p: [0.84, RADIUS, -1.52] },
    bone: 'calf', bot: { p: [0.26, -0.38, -0.16] }, delay: 0.24 },
  { name: 'jetPipe', mirror: true, shape: JET, car: { p: [0.26, 0.4, -2.42], r: [0, Math.PI, 0] },
    bone: 'foreArm', bot: { p: [0.02, 0.0, -0.3], r: [-UP, 0, 0] }, delay: 0.16 },
  // Blowers point backwards when stowed and swing round to push down when he hovers.
  { name: 'jetHoverHip', mirror: true, burns: 'gear', blows: 'air', shape: BLOWER, car: { p: [0.62, 0.3, -2.22],
  r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [0.42, 0.18, -0.36], r: [0, Math.PI, 0] },
    gear: { p: [0.82, 0.06, 0.02], r: [UP - 0.3, 0, 0] }, delay: 0.2 },
  { name: 'jetHoverCalf', mirror: true, burns: 'gear', blows: 'air', shape: BLOWER,
    car: { p: [0.86, 0.26, -2.18], r: [0, Math.PI, 0] },
    bone: 'calf', bot: { p: [0, -0.4, -0.26], r: [-UP, 0, 0] },
    gear: { p: [0.02, -0.52, -0.34], r: [UP - 0.85, -0.35, 0] }, delay: 0.26 },
  { name: 'jetHoverHump', mirror: true, burns: 'gear', blows: 'air', shape: BLOWER,
    car: { p: [0.86, 1.86, -1.98], r: [0, Math.PI, 0] },
    bone: 'chest', bot: { p: [0.9, -0.8, -1.05], r: [-0.4, Math.PI, 0] },
    gear: { p: [1.24, -0.12, -0.9], r: [UP - 0.75, 0, 0] }, delay: 0.22 },
];
