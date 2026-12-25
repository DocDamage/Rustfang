// Whitewall wheels and the organ pipes that serve as an exhaust. Axles run along X. Same format as nose.js.
import { box, lathe, orbit, rod, row, tube } from '../../parts/pieces.js';

const UP = Math.PI / 2;
const RADIUS = 0.42;
const HALF = 0.085;
const RIM = 0.275;

const WHITEWALL = lathe('wax', [[0.292, 0.0], [0.3, 0.012], [0.372, 0.008], [0.38, -0.004], [0.292, -0.004]], 'x',
  [HALF, 0, 0], { sides: 20 });

const TYRE = [
  lathe('rubber', [[RIM, HALF * 0.8], [0.3, HALF], [0.39, HALF * 0.92], [0.412, HALF * 0.66], [RADIUS, HALF * 0.3],
    [RADIUS, -HALF * 0.3], [0.412, -HALF * 0.66], [0.39, -HALF * 0.92], [0.3, -HALF], [RIM, -HALF * 0.8]], 'x',
    [0, 0, 0], { sides: 20 }),
  WHITEWALL,
  // Zigzag tread.
  orbit(18, 'x', box('dark', [0.06, 0.016, 0.036], [0.028, 0.416, 0], { cut: 0, turn: [0, 0.6, 0] })),
  orbit(18, 'x', box('dark', [0.06, 0.016, 0.036], [-0.028, 0.416, 0], { cut: 0, turn: [0, -0.6, 0] })),
];

const BACK = [
  rod('iron', [0.2, 0.2, 0.05, 'x', 20], [-0.05, 0, 0]), rod('steel', [0.06, 0.06, 0.08, 'x', 10], [-0.08, 0, 0]),
  orbit(8, 'x', box('dark', [0.03, 0.07, 0.02], [-0.075, 0.13, 0], { cut: 0 })),
];

// Laced wire wheel with a winged spinner.
const WIRE = [
  TYRE,
  lathe('body', [[RIM + 0.012, 0.074], [RIM + 0.012, 0.09], [RIM - 0.015, 0.088], [RIM - 0.03, 0.03],
    [RIM - 0.03, -0.07],
    [RIM + 0.004, -0.07]], 'x', [0, 0, 0], { sides: 20 }),
  rod('seam', [0.24, 0.24, 0.02, 'x', 22], [-0.012, 0, 0]),
  orbit(15, 'x', rod('chrome', [0.0065, 0.0065, 0.225, 'y', 4], [0.055, 0.155, 0.02], { turn: [0.26, 0, 0.1] })),
  orbit(15, 'x', rod('chrome', [0.0065, 0.0065, 0.225, 'y', 4], [0.035, 0.155, -0.02], { turn: [-0.26, 0, -0.05] }),
    0.17),
  lathe('chrome', [[0, 0.13], [0.03, 0.125], [0.045, 0.1], [0.05, 0.07], [0.075, 0.05], [0.08, 0], [0, 0]], 'x',
    [0, 0, 0], { sides: 14 }),
  orbit(3, 'x', box('chrome', [0.02, 0.085, 0.03], [0.108, 0.05, 0], { taper: [0.8, 0.5, 0], cut: 0.006 })),
  BACK,
];

// Full disc at the back, dished like a coffin plate, with a cross in the middle.
const DISC = [
  TYRE,
  lathe('body', [[0, 0.075], [0.08, 0.075], [0.1, 0.055], [0.17, 0.06], [0.2, 0.082], [0.245, 0.086],
    [RIM + 0.012, 0.074],
    [RIM + 0.004, -0.07], [0, -0.03]], 'x', [0, 0, 0], { sides: 20 }),
  lathe('chrome', [[0.248, 0], [0.262, 0.012], [0.276, 0]], 'x', [0.084, 0, 0], { sides: 20 }),
  lathe('black', [[0.158, 0], [0.18, 0.003]], 'x', [0.064, 0, 0], { sides: 20 }),
  lathe('chrome', [[0, 0.11], [0.03, 0.105], [0.06, 0.09], [0.075, 0.07], [0, 0.07]], 'x', [0, 0, 0], { sides: 14 }),
  box('black', [0.02, 0.1, 0.022], [0.108, -0.005, 0], { cut: 0 }),
  box('black', [0.02, 0.022, 0.07], [0.108, 0.015, 0], { cut: 0 }),
  orbit(12, 'x', rod('steel', [0.01, 0.01, 0.02, 'x', 6], [0.084, 0.222, 0])),
  BACK,
];

/** One organ pipe with a mouth cut in its lip, lying along Z with the open end at +Z. */
const pipe = (x, y, long, r) => [
  rod('chrome', [r, r, long, 'z', 9], [x, y, -long / 2 - 0.1]),
  lathe('chrome', [[r, 0.02], [r * 0.4, -0.08], [r * 0.2, -0.13], [0, -0.13]], 'z', [x, y, -long - 0.1], { sides: 9 }),
  box('seam', [r * 1.2, 0.012, 0.05], [x, y + r * 0.96, -long + 0.12], { cut: 0 }),
  box('brass', [r * 1.4, 0.012, 0.03], [x, y + r, -long + 0.16], { turn: [0.4, 0, 0], cut: 0 }),
  rod('brass', [r * 1.16, r * 1.16, 0.02, 'z', 9], [x, y, -0.2]),
  rod('brass', [r * 1.16, r * 1.16, 0.02, 'z', 9], [x, y, -long * 0.6]),
];

const JET = [
  pipe(0, 0, 0.78, 0.045), pipe(0.095, -0.005, 0.6, 0.036), pipe(-0.09, -0.005, 0.68, 0.04),
  box('iron', [0.3, 0.05, 0.05], [0, -0.03, -0.24], { cut: 0.012 }), box('iron', [0.28, 0.05, 0.05], [0, -0.03, -0.56],
    { cut: 0.012 }),
  // Collector and nozzle.
  lathe('iron', [[0.06, -0.12], [0.13, -0.1], [0.135, -0.02], [0.105, 0.07], [0.085, 0.07], [0.1, -0.04],
    [0.05, -0.06]], 'z',
    [0, 0, 0], { sides: 16 }),
  orbit(8, 'z', box('steel', [0.07, 0.014, 0.12], [0, 0.118, 0.04], { turn: [0.2, 0, 0], cut: 0.004 })),
  lathe('ember', [[0, 0.02], [0.04, 0.01], [0.075, -0.02], [0, -0.04]], 'z', [0, 0, 0], { glow: true, sides: 12 }),
  tube('copper', [[0.1, 0.06, -0.1], [0.14, 0.08, -0.3], [0.1, 0.05, -0.5]], 0.012, { sides: 5 }),
  row(2, [0, 0, 0.32], rod('steel', [0.014, 0.014, 0.07, 'y', 6], [0.0, -0.05, -0.4])),
];

export const RUNNING_PARTS = [
  { name: 'frontWheel', mirror: true, axle: 'front', radius: RADIUS, shape: WIRE, car: { p: [0.78, RADIUS, 1.72] },
    bone: 'chest', bot: { p: [0.74, 0.24, -0.52], r: [0, UP + 0.25, -0.1] },
    gear: { bone: 'chest', p: [0.62, 0.3, -0.5], r: [0, UP + 0.1, -0.1] }, delay: 0.1 },
  { name: 'rearWheel', mirror: true, axle: 'rear', radius: RADIUS, shape: DISC, car: { p: [0.8, RADIUS, -1.5] },
    bone: 'calf', bot: { p: [0.2, -0.72, -0.18], r: [0, 0.2, 0] }, delay: 0.24 },
  { name: 'jet', mirror: true, shape: JET, car: { p: [0.42, 0.3, -2.72], r: [0, Math.PI, 0] },
    bone: 'foreArm', bot: { p: [-0.02, 0.02, -0.2], r: [-UP, 0, 0] }, delay: 0.16 },
];
