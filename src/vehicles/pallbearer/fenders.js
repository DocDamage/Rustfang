// The four sweeping mudguards, the running boards and the tail bumper. Same format as nose.js.
// On the robot every guard is a curved bone plate: shoulder blade, sleeve, thigh and shin.
import { box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { knuckle } from './bones.js';
import { bow, span } from './place.js';
import { mudguard } from './shapes.js';

// Each station: [z, crown height, inner edge, outer edge, lip depth].
const NOSE_AT = [0.7, 0.76, 2.17];
const FRONT_NOSE = [
  mudguard([[1.72, 0.985, 0.5, 0.965, 0.13], [1.92, 0.975, 0.48, 0.97, 0.13], [2.1, 0.935, 0.46, 0.97, 0.15],
    [2.2, 0.9, 0.45, 0.965, 0.34], [2.34, 0.82, 0.44, 0.955, 0.36], [2.47, 0.71, 0.43, 0.935, 0.28],
    [2.57, 0.6, 0.42, 0.905, 0.2], [2.63, 0.5, 0.42, 0.87, 0.11]], NOSE_AT),
  // Marker lamp, badge and bracing.
  lathe('chrome', [[0, 0.09], [0.02, 0.08], [0.045, 0.03], [0.05, 0], [0, 0]], 'z', [0.08, 0.145, 0.24], { sides: 10 }),
  lathe('amber', [[0, 0.115], [0.018, 0.108], [0.032, 0.085], [0, 0.085]], 'z', [0.08, 0.145, 0.24],
    { glow: true, sides: 8 }),
  row(3, [0, -0.045, 0.055], box('chrome', [0.012, 0.016, 0.2], [0.262, 0.03, 0.14], { cut: 0.003 })),
  box('iron', [0.04, 0.05, 0.62], [-0.18, 0.06, -0.08], { turn: [0.22, 0, 0] }),
  tube('iron', [[-0.2, 0.1, -0.3], [0.0, 0.08, -0.2], [0.18, 0.0, -0.06]], 0.018, { sides: 5 }),
  row(3, [0, 0, 0.17], rod('steel', [0.014, 0.014, 0.02, 'x', 6], [0.27, 0.13, -0.26])),
];

const TAIL_AT = [0.76, 0.72, 1.28];
const FRONT_TAIL = [
  mudguard([[1.72, 0.985, 0.5, 0.965, 0.13], [1.52, 0.965, 0.52, 0.97, 0.14], [1.36, 0.905, 0.54, 0.97, 0.18],
    [1.26, 0.85, 0.55, 0.97, 0.34], [1.1, 0.72, 0.58, 0.965, 0.26], [0.95, 0.58, 0.6, 0.96, 0.14],
    [0.82, 0.47, 0.62, 0.95, 0.07]], TAIL_AT),
  row(3, [0, -0.1, -0.11], box('seam', [0.012, 0.02, 0.2], [0.21, 0.0, -0.08], { cut: 0, turn: [-0.75, 0, 0] })),
  row(4, [0, -0.085, -0.1], rod('steel', [0.014, 0.014, 0.02, 'y', 6], [-0.12, 0.13, 0.0])),
  tube('iron', [[-0.1, 0.18, 0.3], [-0.08, 0.02, 0.02], [-0.06, -0.24, -0.34]], 0.02, { sides: 5 }),
  tube('iron', [[-0.12, 0.05, 0.05], [0.04, 0.03, 0.04], [0.16, -0.04, 0.0]], 0.016, { sides: 5 }),
];

const HIP_AT = [0.81, 0.74, -1.2];
const REAR_FRONT = [
  mudguard([[-0.86, 0.45, 0.66, 0.93, 0.05], [-0.94, 0.56, 0.66, 0.95, 0.12], [-1.05, 0.71, 0.66, 0.96, 0.28],
    [-1.17, 0.84, 0.66, 0.97, 0.22], [-1.33, 0.94, 0.66, 0.975, 0.15], [-1.5, 0.98, 0.66, 0.975, 0.13]], HIP_AT),
  // A chrome stone guard over the leading edge.
  tube('chrome', [[0.0, -0.26, 0.32], [0.0, -0.08, 0.22], [0.0, 0.08, 0.1]], 0.02, { sides: 6 }),
  row(4, [0, 0.075, -0.052], box('chrome', [0.2, 0.012, 0.02], [0.0, -0.08, 0.215], { cut: 0.004 })),
  row(3, [0, 0, 0.1], rod('steel', [0.014, 0.014, 0.02, 'x', 6], [0.166, 0.12, -0.2])),
  tube('iron', [[-0.1, -0.2, 0.24], [-0.09, 0.02, 0.06], [-0.08, 0.14, -0.24]], 0.02, { sides: 5 }),
];

const SHIN_AT = [0.81, 0.72, -2.02];
const REAR_TAIL = [
  mudguard([[-1.5, 0.98, 0.66, 0.975, 0.13], [-1.72, 0.965, 0.66, 0.975, 0.13], [-1.88, 0.925, 0.66, 0.97, 0.16],
    [-1.99, 0.88, 0.66, 0.965, 0.38], [-2.18, 0.77, 0.66, 0.95, 0.34], [-2.36, 0.64, 0.66, 0.925, 0.24],
    [-2.5, 0.5, 0.66, 0.89, 0.12], [-2.57, 0.41, 0.66, 0.86, 0.05]], SHIN_AT),
  box('body', [0.012, 0.24, 0.26], [0.148, -0.07, -0.16], { decal: 'pallbearerStickers', turn: [0, 0.08, 0] }),
  // Tail lamp: a mourner's lantern on a chrome stalk.
  lathe('chrome', [[0, 0.06], [0.03, 0.05], [0.07, 0.0], [0.072, -0.05], [0, -0.05]], 'z', [-0.02, 0.05, -0.29],
    { turn: [0.2, 0, 0], sides: 12 }),
  lathe('amber', [[0, -0.075], [0.03, -0.07], [0.052, -0.045], [0, -0.045]], 'z', [-0.02, 0.05, -0.29],
    { glow: true, sides: 10, turn: [0.2, 0, 0] }),
  row(4, [0, -0.085, -0.115], rod('steel', [0.014, 0.014, 0.02, 'y', 6], [-0.1, 0.09, -0.2])),
  tube('iron', [[-0.1, 0.18, 0.44], [-0.09, 0.1, 0.0], [-0.08, -0.16, -0.42]], 0.02, { sides: 5 }),
  tube('iron', [[-0.12, 0.13, 0.1], [0.03, 0.12, 0.08], [0.12, 0.05, 0.04]], 0.016, { sides: 5 }),
];

// The running board folds out as the arm of a wing, so it carries a hinge at both ends.
const RUNNING_BOARD = [
  box('black', [0.27, 0.045, 1.6], [0, 0, 0], { cut: 0.012 }),
  row(7, [0.03, 0, 0], box('rubber', [0.016, 0.014, 1.5], [-0.015, 0.028, 0], { cut: 0 })),
  box('chrome', [0.022, 0.06, 1.62], [0.138, 0.0, 0], { cut: 0.006 }),
  box('chrome', [0.016, 0.03, 1.5], [-0.125, 0.026, 0], { cut: 0.004 }),
  box('steel', [0.2, 0.012, 0.26], [-0.01, 0.034, 0.36], { skin: 'tread', cut: 0.003 }),
  // Truss underneath.
  twin(rod('iron', [0.022, 0.022, 1.5, 'z', 8], [0.085, -0.055, 0])),
  row(7, [0, 0, 0.22], box('iron', [0.19, 0.03, 0.035], [0, -0.05, 0], { cut: 0 })),
  ...[-0.55, -0.11, 0.33].map((z) => tube('steel', [[-0.085, -0.055, z], [0.085, -0.055, z + 0.22]], 0.012,
    { sides: 4 })),
  knuckle(0.07, 0.24, [0, -0.03, 0.78]), knuckle(0.07, 0.24, [0, -0.03, -0.78]),
];

const curve = (y, tall) => plate('chrome', [[0.02, -0.03], [0.5, -0.02], [0.74, 0.03], [0.92, 0.2], [0.87, 0.24],
  [0.7, 0.09], [0.48, 0.045], [0.02, 0.04]], [tall, 0.022, 'y'], [-0.44, y, 0]);

// Each half turns under and becomes a long, narrow foot.
const TAIL_BUMPER = [
  curve(0.055, 0.075), curve(-0.055, 0.075),
  row(2, [0.34, 0, 0], box('chrome', [0.07, 0.21, 0.08], [-0.08, 0, -0.01], { taper: [0.75, 0.75, 0], cut: 0.022 })),
  loft('iron', [[0.03, [[-0.4, -0.05], [0.26, -0.05], [0.26, 0.05], [-0.4, 0.05]]],
    [0.22, [[-0.4, -0.05], [0.2, -0.05], [0.2, 0.05], [-0.4, 0.05]]]]),
  row(5, [0.13, 0, 0], box('rubber', [0.07, 0.03, 0.2], [-0.1, -0.085, 0.07])),
  box('steel', [0.66, 0.03, 0.17], [-0.07, 0.06, 0.13], { skin: 'tread' }),
  row(3, [0.22, 0, 0], rod('steel', [0.018, 0.018, 0.03, 'y', 6], [-0.1, 0.08, 0.13])),
  ring('steel', [0.04, 0.011, 'x', 10], [-0.3, -0.09, 0.02]),
];

export const FENDER_PARTS = [
  { name: 'frontNose', mirror: true, shape: FRONT_NOSE, car: { p: NOSE_AT },
    bone: 'chest', bot: { p: [0.68, 0.46, 0.04], r: bow([-0.85, 0.53, 0], [0.53, 0.85, 0], 0.485, -0.91) },
    delay: 0.06 },
  { name: 'frontTail', mirror: true, shape: FRONT_TAIL, car: { p: TAIL_AT },
    bone: 'foreArm', bot: { p: [0.12, -0.56, 0.0], r: bow([0, -1, 0], [1, 0, 0], 0.515, 0.9) }, delay: 0.12 },
  { name: 'rearFront', mirror: true, shape: REAR_FRONT, car: { p: HIP_AT },
    bone: 'thigh', bot: { p: [0.04, -0.5, 0.12], r: bow([0, 1, 0], [0, 0, 1], 0.53, -0.64) }, delay: 0.18 },
  { name: 'rearTail', mirror: true, shape: REAR_TAIL, car: { p: SHIN_AT },
    bone: 'calf', bot: { p: [0.02, -0.7, 0.1], r: bow([0, 1, 0], [0, 0, 1], 0.57, 1.07) }, delay: 0.22 },
  { name: 'runningBoard', mirror: true, shape: RUNNING_BOARD, car: { p: [0.81, 0.4, -0.02] },
    bone: 'chest', bot: span([0.47, -1.0, -0.32], [0.5, 0.58, -0.35], [0, 0, -1]),
    gear: { bone: 'chest', ...span([0.3, 0.12, -0.46], [1.44, 1.24, -0.66], [0, 0, -1]) }, delay: 0.14 },
  { name: 'tailBumper', mirror: true, shape: TAIL_BUMPER, car: { p: [0.47, 0.46, -2.72], r: [0, 0, 0] },
    bone: 'foot', bot: { p: [0, -0.1, 0.2], r: [0, -Math.PI / 2, 0] }, delay: 0.28 },
];
