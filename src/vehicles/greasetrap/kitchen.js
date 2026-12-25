// The kitchen inside: the oven that ends up burning in the robot's chest, stock pots for fists, and the floor.
import { arc, lathe, plate, row, twin } from '../../parts/pieces.js';
import { aim, inside, onBall } from './place.js';
import { band, box, piston, rod, tube } from './stock.js';
import { grid } from './trimmings.js';

const UP = Math.PI / 2;
const MOUTH = arc(0, 0.06, 0.4, 0, 180, 10);

/** A pointed bar: the oven's teeth. */
const fang = (x, y, high, down) => rod('iron', down ? [0.05, 0.012, high, 'y', 6] : [0.012, 0.05, high, 'y', 6],
  [x, y, 0.4]);

// The mouth faces +Z.
const OVEN = [
  box('iron', [1.04, 0.96, 0.5], [0, 0, -0.06], { cut: 0.05 }), box('dark', [0.9, 0.84, 0.12], [0, 0, -0.34]),
  // Front plate with an arched mouth, a rolled lip and a shelf to drool on.
  plate('steel', [[-0.54, -0.5], [-0.4, -0.5], [-0.4, 0.06], ...MOUTH.slice(1, -1).reverse(), [0.4, 0.06], [0.4, -0.5],
    [0.54, -0.5], [0.54, 0.5], [-0.54, 0.5]], [0.14, 0.02, 'z'], [0, 0, 0.27]),
  tube('chrome', [[-0.42, -0.4, 0.35], ...arc(0, 0.06, 0.41, 180, 0, 4).map(([x, y]) => [x, y, 0.35]),
    [0.42, -0.4, 0.35]], 0.034, { sides: 6 }),
  box('steel', [1.06, 0.12, 0.3], [0, -0.45, 0.33]),
  box('iron', [0.86, 0.03, 0.26], [0, -0.38, 0.36], { skin: 'tread' }),
  // Fire: a bed of coals, a white heart and tongues licking the bars.
  box('ember', [0.8, 0.8, 0.03], [0, -0.02, 0.205], { glow: true, cut: 0 }),
  lathe('amber', [[0, 0.05], [0.2, 0.04], [0.32, 0], [0, 0]], 'z', [0, -0.12, 0.21], { sides: 14, glow: true }),
  lathe('lamp', [[0, 0.05], [0.1, 0.035], [0.17, 0], [0, 0]], 'z', [0, -0.2, 0.24], { sides: 12, glow: true }),
  ...[[-0.26, 0.24], [-0.12, 0.36], [0.03, 0.3], [0.16, 0.4], [0.28, 0.22]].map(([x, high], i) => (
    rod(i % 2 ? 'lamp' : 'amber', [0.004, 0.07, high, 'y', 6], [x, -0.36 + high / 2, 0.27], { glow: true }))),
  ...[-0.3, -0.18, -0.06, 0.07, 0.19, 0.31].map((x, i) => rod('gravy', [0.05, 0.06, 0.07, 'y', 6], [x, -0.34, 0.29],
    { turn: [i, i * 0.6, 0] })),
  // Bars like teeth, top and bottom.
  ...[-0.31, -0.19, -0.065, 0.065, 0.19, 0.31].flatMap((x) => {
    const top = 0.06 + Math.sqrt(0.16 - x * x);
    return [fang(x, top - 0.13, 0.28, true), fang(x + 0.02, -0.26, 0.24, false)];
  }),
  // Control panel: four knobs and a thermometer well past done.
  box('tin', [0.94, 0.14, 0.05], [0, 0.55, 0.3]),
  row(4, [0.15, 0, 0],
    lathe('trim', [[0, 0.06], [0.03, 0.055], [0.045, 0.02], [0.05, 0], [0, 0]], 'z', [-0.16, 0.55, 0.32],
    { sides: 12 })),
  row(4, [0.15, 0, 0], box('cream', [0.01, 0.04, 0.01], [-0.16, 0.57, 0.38], { cut: 0 })),
  lathe('chrome', [[0, 0.03], [0.07, 0.03], [0.085, 0.045], [0.09, 0], [0, 0]], 'z', [0.32, 0.55, 0.32], { sides: 16 }),
  rod('cream', [0.066, 0.066, 0.01, 'z', 14], [0.32, 0.55, 0.352]),
  box('ember', [0.012, 0.055, 0.01], [0.335, 0.565, 0.36],
    { glow: true, turn: [0, 0, -0.6], cut: 0 }),
  // Side pipes, gas rail and bolts.
  twin(row(3, [0, 0.28, 0], rod('steel', [0.022, 0.022, 0.03, 'z', 6], [0.475, -0.06, 0.35])),
    tube('copper', [[0.52, -0.42, 0.0], [0.6, -0.3, 0.05], [0.6, 0.2, 0.05], [0.52, 0.38, 0]], 0.034, { sides: 6 }),
    row(4, [0, 0.13, 0], box('dark', [0.05, 0.05, 0.36], [0.52, 0.0, -0.08]))),
  rod('copper', [0.026, 0.026, 0.9, 'x', 8], [0, 0.46, 0.38]),
  tube('grease', [[0.2, -0.4, 0.49], [0.21, -0.48, 0.5], [0.2, -0.6, 0.49]], 0.018, { sides: 5 }),
  tube('grease', [[-0.24, -0.4, 0.49], [-0.24, -0.47, 0.5], [-0.25, -0.53, 0.49]], 0.016, { sides: 5 }),
];

const KNUCKLES = [-0.3, -0.1, 0.1, 0.3];

// A stock pot with four iron fingers folded under it. The wrist is at the origin and the hand hangs down -Y, its back
// to the front.
const FIST = [
  lathe('tin',
    [[0, 0.12], [0.3, 0.12], [0.33, 0.1], [0.33, 0.05], [0.31, 0.03], [0.31, -0.2], [0.27, -0.26], [0, -0.26]],
    'y', [0, 0, 0], { sides: 20 }),
  band('chrome', 0.345, 0.045, 'y', [0, 0.09, 0], 20), band('steel', 0.322, 0.03, 'y', [0, -0.14, 0], 20),
  twin(tube('chrome', [[0.3, 0.02, -0.1], [0.42, 0.0, -0.09], [0.42, 0.0, 0.09], [0.3, 0.02, 0.1]], 0.024,
    { sides: 5 })),
  // Palm and the plate on the back of the hand.
  box('iron', [0.78, 0.26, 0.42], [0, -0.32, -0.03], { cut: 0.05 }),
  box('body', [0.72, 0.28, 0.08], [0, -0.28, 0.21], { turn: [-0.18, 0, 0], taper: [0.78, 1, 0], cut: 0.03 }),
  row(4, [0.2, 0, 0], rod('chrome', [0.022, 0.022, 0.03, 'z', 6], [0, -0.36, 0.265])),
  ...KNUCKLES.flatMap((x) => [
    rod('steel', [0.115, 0.115, 0.17, 'x', 14], [x, -0.47, 0.17]),
    rod('chrome', [0.05, 0.05, 0.186, 'x', 10], [x, -0.47, 0.17]),
    box('iron', [0.17, 0.3, 0.17], [x, -0.62, 0.2], { cut: 0.035 }),
    box('tin', [0.13, 0.16, 0.03], [x, -0.6, 0.29], { cut: 0.01 }),
    rod('steel', [0.09, 0.09, 0.165, 'x', 12], [x, -0.74, 0.17]),
    box('iron', [0.16, 0.13, 0.3], [x, -0.52, -0.16], { cut: 0.03 }), rod('steel', [0.07, 0.07, 0.155, 'x', 10],
      [x, -0.54, -0.31]),
  ]),
  // Thumb across the inside.
  rod('steel', [0.1, 0.1, 0.18, 'z', 12], [-0.42, -0.26, 0.02]), box('iron', [0.15, 0.3, 0.17], [-0.46, -0.42, 0.06],
    { turn: [0.2, 0, 0.1], cut: 0.035 }),
  box('iron', [0.14, 0.18, 0.15], [-0.42, -0.62, 0.14], { turn: [0.3, 0, -0.3], cut: 0.03 }),
];

/** Half the chequer-plate floor with its joists. Outside faces -Y. */
const FLOOR = [
  box('iron', [1.0, 0.06, 1.5], [0, 0, 0], { skin: 'tread' }), box('dark', [0.94, 0.05, 1.42], [0, -0.05, 0]),
  row(4, [0, 0, 0.4], box('steel', [0.98, 0.1, 0.09], [0, -0.08, 0])),
  row(2, [0.62, 0, 0], box('steel', [0.08, 0.14, 1.46], [0, -0.09, 0])),
  grid(4, [0, 0, 0.4], 2, [0.62, 0, 0], rod('chrome', [0.02, 0.02, 0.03, 'y', 6], [0, -0.17, 0])),
  tube('rubber', [[0.1, -0.12, -0.7], [0.14, -0.14, -0.2], [0.04, -0.13, 0.3], [0.12, -0.12, 0.7]], 0.028),
  tube('copper', [[-0.14, -0.12, -0.7], [-0.1, -0.13, 0], [-0.16, -0.12, 0.7]], 0.024),
  lathe('steel', [[0, -0.16], [0.1, -0.15], [0.12, -0.1], [0, -0.1]], 'y', [-0.02, 0, 0.36], { sides: 14 }),
  box('shade', [0.02, 0.1, 1.5], [0.505, -0.02, 0], { cut: 0 }),
];

/** A fryer basket on a long arm, one each side of the oven. */
const FRYER = [
  box('tin', [0.34, 0.5, 0.42], [0, 0, 0], { cut: 0.02 }), box('grease', [0.28, 0.02, 0.36], [0, 0.245, 0]),
  box('iron', [0.24, 0.2, 0.3], [0, 0.3, 0.02], { skin: 'mesh', cut: 0, taper: [1.16, 1.1, 0] }),
  row(2, [0, 0, 0.32], box('chrome', [0.27, 0.02, 0.02], [0, 0.4, 0.02])), row(2, [0.26, 0, 0],
    box('chrome', [0.02, 0.02, 0.34], [0, 0.4, 0.02])),
  tube('chrome', [[0, 0.4, 0.18], [0, 0.46, 0.3], [0, 0.46, 0.46]], 0.016), rod('trim', [0.03, 0.03, 0.18, 'z', 8],
    [0, 0.46, 0.5]),
  box('trim', [0.26, 0.12, 0.02], [0, 0.1, 0.215]),
  twin(lathe('chrome', [[0, 0.04], [0.03, 0.035], [0.035, 0], [0, 0]], 'z',
    [0.07, 0.1, 0.225], { sides: 10 })),
  rod('brass', [0.024, 0.024, 0.1, 'z', 8], [0, -0.16, 0.25]), box('steel', [0.14, 0.02, 0.02], [0, -0.16, 0.3]),
  piston(0.1, -0.27, -0.16, 0.2, 0.034),
  [[-0.06, -0.04], [0.05, 0.02], [0.0, 0.08], [-0.05, 0.1], [0.07, -0.07]].map(([x, z], i) => (
    box('mustard', [0.03, 0.17, 0.03], [x, 0.42, z], { turn: [i * 0.17 - 0.3, 0, 0.35 - i * 0.16], cut: 0.004 }))),
];

export const KITCHEN_PARTS = [
  { name: 'oven', shape: OVEN, car: { p: [0.42, 1.72, -0.29], r: [0, UP, 0] },
    bone: 'chest', bot: { p: [0, -0.32, 0.62], r: [-0.32, 0, 0] }, gear: inside([0, 0, 0.5]), delay: 0.02 },
  { name: 'fist', mirror: true, shape: FIST, car: { p: [0.5, 1.4, 1.35] },
    bone: 'hand', bot: { p: [0, 0, 0] }, gear: inside([0.6, 0.2, 0.4]), delay: 0.12 },
  { name: 'fryer', mirror: true, shape: FRYER, car: { p: [0.52, 1.5, -1.2], r: [0, UP, 0] },
    bone: 'chest', bot: { p: [0.74, -0.42, 0.56], r: [-0.3, 0.35, 0] }, gear: inside([0.6, 0, 0.5]), delay: 0.1 },
  { name: 'floor', mirror: true, shape: FLOOR, car: { p: [0.52, 0.62, -0.1] },
    bone: 'foreArm', bot: { p: [0.02, -0.6, -0.42], r: aim('y', [0, 0, 1], 'z', [0, 1, 0]) },
    gear: onBall('-y', 21, 225, { radius: 1.36 }), delay: 0.16 },
];
