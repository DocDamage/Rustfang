// Everything that sweeps: gutter brushes that become fists, their swing arms, and the main roller that becomes a tail.
// Same format as trunk.js. Brushes spin about Y with their teeth pointing down.
import { ram } from '../../parts/mechanics.js';
import { arc, box, lathe, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** One ring of bristle bundles, splayed outwards by `lean`. */
const bristles = (count, color, r, long, lean, start = 0) => orbit(count, 'y', box(color, [0.05, long, 0.026],
  [0, -Math.cos(lean) * long * 0.5, r + Math.sin(lean) * long * 0.5], { turn: [-lean, 0, 0], cut: 0,
    taper: [0.55, 1, 0] }), start);

const spike = (r, y, long, fat, lean = 0) => lathe('chrome', [[0, long], [fat * 0.55, long * 0.5], [fat, 0], [0, 0]],
  'y', [0, y, r], { turn: [Math.PI - lean, 0, 0], sides: 6 });

const BRUSH = [
  // Drum with a hazard rim, lime cap and clamp bolts.
  lathe('iron', [[0, 0.09], [0.2, 0.09], [0.3, 0.05], [0.31, -0.04], [0.27, -0.07], [0, -0.07]], 'y', [0, 0, 0],
    { sides: 22 }),
  lathe('body', [[0.12, 0.1], [0.21, 0.1], [0.3, 0.062], [0.3, 0.045], [0.12, 0.045]], 'y', [0, 0, 0], { sides: 22 }),
  lathe('hazard', [[0.31, 0.03], [0.325, 0.03], [0.325, -0.035], [0.31, -0.035]], 'y', [0, 0, 0], { sides: 22 }),
  orbit(8, 'y', rod('chrome', [0.018, 0.018, 0.03, 'y', 6], [0, 0.085, 0.245])),
  // Steel bristles in three staggered rings, with straw and string caught in them.
  bristles(28, 'bristle', 0.27, 0.32, 0.86), bristles(28, 'steel', 0.25, 0.32, 0.62, Math.PI / 28),
  bristles(20, 'bristle', 0.22, 0.27, 0.34),
  bristles(5, 'straw', 0.28, 0.34, 0.74, 0.2),
  // The grinding face: two rings of teeth round a drill.
  lathe('steel', [[0, -0.05], [0.2, -0.05], [0.18, -0.12], [0, -0.14]], 'y', [0, 0, 0], { sides: 16 }),
  orbit(9, 'y', spike(0.17, -0.09, 0.17, 0.042, 0.3)), orbit(5, 'y', spike(0.085, -0.12, 0.15, 0.036, 0.15), 0.3),
  spike(0, -0.12, 0.22, 0.05),
];

/** Hydraulic motor on top of the brush: the robot's wrist. */
const MOTOR = [
  lathe('tank', [[0, 0.2], [0.09, 0.2], [0.13, 0.15], [0.14, 0.02], [0.2, -0.01], [0.2, -0.07], [0, -0.07]], 'y',
    [0, 0, 0], { sides: 18 }),
  orbit(8, 'y', box('iron', [0.025, 0.12, 0.05], [0, 0.08, 0.14])),
  orbit(6, 'y', rod('chrome', [0.016, 0.016, 0.03, 'y', 6], [0, 0.0, 0.17])),
  box('iron', [0.13, 0.09, 0.2], [0, 0.18, -0.08]),
  twin(tube('rubber', [[0.09, 0.14, 0.02], [0.2, 0.2, -0.02], [0.22, 0.3, -0.12], [0.14, 0.36, -0.2]], 0.026),
    rod('brass', [0.034, 0.034, 0.05, 'x', 8], [0.12, 0.13, 0.02])),
  // Splash guard over the back of the fist.
  plate('body', [...arc(0, 0, 0.42, 200, 340, 8), ...arc(0, 0, 0.2, 340, 200, 6)], [0.05, 0.012, 'y'], [0, -0.03, 0]),
  plate('shade', [...arc(0, 0, 0.45, 200, 340, 8), ...arc(0, 0, 0.41, 340, 200, 8)], [0.12, 0.01, 'y'],
    [0, -0.06, 0]),
  row(3, [0.16, 0, 0], rod('steel', [0.016, 0.016, 0.03, 'y', 6], [0, 0.0, -0.32])),
];

/** Parallel linkage with a ram, lying along Z. */
const SWING_ARM = [
  twin(box('tank', [0.06, 0.13, 0.72], [0.11, 0, 0], { cut: 0.02 }),
    row(3, [0, 0, 0.17], box('seam', [0.02, 0.06, 0.09], [0.136, 0, 0], { cut: 0 })),
    row(2, [0, 0, 0.62], rod('chrome', [0.03, 0.03, 0.03, 'x', 8], [0.15, 0, 0]))),
  row(2, [0, 0, 0.62], rod('iron', [0.07, 0.07, 0.24, 'x', 14], [0, 0, 0])),
  ram(0, 0.0, -0.3, 0.3, 0.045),
  box('hazard', [0.2, 0.02, 0.2], [0, 0.07, 0.04], { cut: 0 }),
  tube('rubber', [[0.05, 0.07, -0.36], [0.1, 0.12, -0.1], [0.04, 0.12, 0.16], [0.06, 0.08, 0.36]], 0.022),
  tube('cable', [[-0.06, 0.07, -0.34], [-0.1, 0.11, 0], [-0.04, 0.09, 0.34]], 0.014, { sides: 5 }),
];

/** Half of the main roller. */
const ROLLER = [
  rod('dark', [0.13, 0.13, 0.68, 'x', 14]), rod('steel', [0.06, 0.06, 0.76, 'x', 10]),
  // Many thin tufts, each row turned a little from the last. Fewer, thicker ones looked like cogs.
  ...Array.from({ length: 8 }, (_, i) => orbit(17, 'x', box(['bristle', 'steel', 'straw', 'steel', 'bristle'][i % 5],
    [0.058, 0.17 + (i % 3) * 0.018, 0.02], [(i - 3.5) * 0.083, 0.2, 0],
    { cut: 0, taper: [1.35, 0.7, 0], turn: [0.3, 0, 0] }), i * 0.23)),
  twin(rod('shade', [0.16, 0.16, 0.03, 'x', 16], [0.35, 0, 0]),
    orbit(5, 'x', rod('chrome', [0.016, 0.016, 0.02, 'x', 6], [0.37, 0.11, 0]))),
];

/** Curved shroud over the roller with rubber dirt flaps. On the robot it is the root of the tail. */
const ROLLER_HOOD = [
  plate('tank', [...arc(0, -0.2, 0.42, 158, 22, 10), ...arc(0, -0.2, 0.37, 22, 158, 10)], [1.3, 0.01, 'x']),
  row(4, [0.42, 0, 0], plate('iron', [...arc(0, -0.2, 0.445, 158, 22, 8), ...arc(0, -0.2, 0.36, 22, 158, 8)],
    [0.05, 0.008, 'x'])),
  row(2, [0, 0, 0.8], box('rubber', [1.24, 0.16, 0.03], [0, -0.12, 0])),
  row(2, [0, 0, 0.8], box('steel', [1.28, 0.035, 0.045], [0, -0.04, 0])),
  box('hazard', [1.1, 0.02, 0.12], [0, 0.222, 0], { cut: 0 }),
  row(5, [0.24, 0, 0], rod('chrome', [0.016, 0.016, 0.03, 'y', 6], [0, 0.18, 0.16], { turn: [0.4, 0, 0] })),
  twin(box('iron', [0.05, 0.22, 0.22], [0.64, -0.02, 0]), rod('chrome', [0.05, 0.05, 0.05, 'x', 10], [0.67, -0.04, 0])),
];

export const BRUSH_PARTS = [
  { name: 'brush', mirror: true, whirl: ['y', 1.1], shape: BRUSH, car: { p: [0.98, 0.35, 2.1] },
    bone: 'hand', bot: { p: [0, -0.24, 0] }, delay: 0.04 },
  { name: 'brushMotor', mirror: true, shape: MOTOR, car: { p: [0.98, 0.5, 2.1], r: [0, 0.8, 0] },
    bone: 'hand', bot: { p: [0, -0.1, 0], r: [0, -0.9, 0] }, delay: 0.05 },
  { name: 'swingArm', mirror: true, shape: SWING_ARM, car: { p: [0.76, 0.6, 1.8], r: [0.12, 0.7, 0] },
    bone: 'foreArm', bot: { p: [-0.14, -0.5, 0.05], r: [UP, 0, UP] }, delay: 0.1 },
  { name: 'rollerLeft', whirl: ['x', 0.8], shape: ROLLER, car: { p: [0.36, 0.3, -0.3] },
    bone: 'pelvis', bot: { p: [0, -0.1, -0.74], r: [-0.42, UP, 0] }, delay: 0.2 },
  { name: 'rollerRight', whirl: ['x', -0.8], shape: ROLLER, car: { p: [-0.36, 0.3, -0.3] },
    bone: 'pelvis', bot: { p: [0, -0.22, -1.4], r: [0.1, UP, 0] }, delay: 0.24 },
  { name: 'rollerHood', shape: ROLLER_HOOD, car: { p: [0, 0.52, -0.3] },
    bone: 'pelvis', bot: { p: [0, 0.06, -0.24], r: [-0.4, 0, 0] }, delay: 0.16 },
];
