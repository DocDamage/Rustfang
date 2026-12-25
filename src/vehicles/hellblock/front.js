// The nose: hood, front fenders, grille, lights and bumper.
// Each part has a place on the car and a place on the robot: positions are [x, y, z] with +X to the driver's left,
// +Y up and +Z forward; rotations are XYZ radians. `mirror: true` also creates the matching right-hand part.
import { letters } from '../../parts/letters.js';
import { arc, box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2; // turns a part's length to run down a limb or a chest

// Height of the hood across its width, added to the height along its length.
const BULGE = [[-0.418, 0.03], [-0.12, 0.022], [0.02, 0.012], [0.2, 0], [0.31, -0.03], [0.38, -0.07]];

const hoodRow = (from, to, crown) => [[from, -0.09], [to, -0.09],
  ...BULGE.filter(([x]) => x >= from && x <= to).reverse().map(([x, y]) => [x, crown + y])];

const HOOD = [
  // A cut-out in the middle leaves room for the blower. The flames are painted straight onto the panel.
  loft('body', [[-0.75, 0.068], [-0.2, 0.074], [0.45, 0.056], [0.69, 0.03], [0.75, 0.0], [0.77, -0.012]].map(
    ([z, crown]) => [z, hoodRow(-0.12, 0.38, crown)]), [0, 0, 0], { decal: 'flamesDown' }),
  loft('body', [[0.36, 0.06], [0.69, 0.03], [0.75, 0.0], [0.77, -0.012]].map(
    ([z, crown]) => [z, hoodRow(-0.418, -0.12, crown)])),
  loft('body', [[-0.75, 0.068], [-0.42, 0.072]].map(([z, crown]) => [z, hoodRow(-0.418, -0.12, crown)])),
  box('stripe', [0.17, 0.012, 0.32], [-0.22, 0.095, -0.585], { cut: 0 }),
  box('stripe', [0.17, 0.012, 0.33], [-0.22, 0.072, 0.53], { cut: 0, turn: [0.09, 0, 0] }),
  // Wiper cowl and washer jets by the windscreen.
  box('seam', [0.5, 0.01, 0.07], [0.0, 0.086, -0.7], { cut: 0 }),
  row(9, [0.052, 0, 0], box('steel', [0.02, 0.014, 0.07], [0.0, 0.09, -0.7], { cut: 0 })),
  box('chrome', [0.05, 0.025, 0.03], [0.1, 0.095, -0.63]),
  // Raised lip round the cut-out.
  box('chrome', [0.035, 0.07, 0.8], [-0.13, 0.07, -0.03]),
  box('chrome', [0.27, 0.06, 0.035], [-0.26, 0.07, 0.37]), box('chrome', [0.27, 0.06, 0.035], [-0.26, 0.075, -0.43]),
  // Louvres over the headers.
  box('seam', [0.2, 0.01, 0.56], [0.16, 0.062, -0.3], { cut: 0, turn: [0, 0, -0.08] }),
  row(7, [0, 0, 0.08], box('shade', [0.2, 0.016, 0.062], [0.16, 0.076, -0.3], { turn: [0.5, 0, -0.08], cut: 0.005 })),
  // Hood pins.
  lathe('chrome', [[0, 0.06], [0.022, 0.05], [0.022, 0.012], [0.05, 0.01], [0.05, 0], [0, 0]], 'y', [0.24, 0.04, 0.6]),
  ring('steel', [0.026, 0.006, 'z', 10], [0.24, 0.1, 0.6]),
  tube('steel', [[0.24, 0.08, 0.6], [0.3, 0.075, 0.55], [0.34, 0.06, 0.58]], 0.006, { sides: 4 }),
  // Frame and bolts underneath, seen on the robot's chest.
  box('dark', [0.5, 0.05, 1.3], [0.12, -0.08, -0.02]),
  row(4, [0, 0, 0.36], rod('steel', [0.02, 0.02, 0.03, 'y', 6], [0.335, 0.045, 0])),
];

const FENDER_FRONT = [
  plate('body', [[-0.44, 0.17], [-0.44, 0.24], [0.2, 0.22], [0.4, 0.17], [0.47, 0.06], [0.46, -0.24], [0.4, -0.31],
    [0.06, -0.31], ...arc(-0.43, -0.31, 0.49, 0, 90, 8)], [0.13, 0.025, 'x'], [0.1, 0, 0]),
  loft('body', [[-0.44, [[-0.17, 0.14], [0.16, 0.1], [0.15, 0.21], [0.07, 0.28], [-0.17, 0.27]]],
    [0.1, [[-0.17, 0.14], [0.16, 0.1], [0.15, 0.2], [0.07, 0.265], [-0.17, 0.25]]],
    [0.4, [[-0.17, 0.08], [0.15, 0.06], [0.13, 0.13], [0.05, 0.19], [-0.17, 0.19]]],
    [0.47, [[-0.17, 0.02], [0.13, 0.02], [0.11, 0.07], [0.04, 0.11], [-0.17, 0.11]]]]),
  // Flared arch and wheel well.
  tube('shade', arc(-0.43, -0.31, 0.485, 0, 90, 6).map(([z, y]) => [0.165, y, z]), 0.032),
  plate('seam', [[-0.44, 0.15], [-0.44, 0.2], [0.36, 0.12], [0.4, -0.28], [0.1, -0.28],
    ...arc(-0.43, -0.31, 0.53, 4, 88, 6)], [0.1, 0.01, 'x'], [-0.04, 0, 0]),
  // Character line, marker lamp and badge.
  box('shade', [0.02, 0.028, 0.5], [0.168, 0.07, 0.2], { turn: [0.06, 0, 0] }),
  box('chrome', [0.02, 0.085, 0.17], [0.166, -0.05, 0.3]), box('amber', [0.016, 0.05, 0.13], [0.176, -0.05, 0.3],
    { glow: true }),
  row(3, [0, 0, 0.034], box('chrome', [0.02, 0.09, 0.016], [0.168, 0.0, 0.12], { turn: [0.35, 0, 0], cut: 0.004 })),
  box('body', [0.012, 0.22, 0.24], [0.166, -0.19, 0.27], { decal: 'stickers' }),
  row(3, [0, 0, 0.1], rod('steel', [0.014, 0.014, 0.02, 'x', 6], [0.17, -0.285, 0.26])),
];

const FENDER_REAR = [
  plate('body', [[0.41, 0.17], [0.41, 0.235], [-0.4, 0.245], [-0.4, -0.29], [-0.06, -0.33],
    ...arc(0.43, -0.33, 0.49, 180, 92, 8)], [0.13, 0.025, 'x'], [0.08, 0, 0]),
  loft('body', [[-0.4, [[-0.17, 0.14], [0.13, 0.14], [0.12, 0.2], [0.05, 0.262], [-0.17, 0.262]]],
    [0.42, [[-0.17, 0.12], [0.15, 0.08], [0.14, 0.19], [0.06, 0.26], [-0.17, 0.25]]]]),
  tube('shade', arc(0.43, -0.33, 0.485, 180, 92, 6).map(([z, y]) => [0.145, y, z]), 0.032),
  plate('seam', [[0.38, 0.15], [-0.36, 0.2], [-0.36, -0.28], [-0.12, -0.3], ...arc(0.43, -0.33, 0.54, 176, 96, 6)],
    [0.12, 0.01, 'x'], [-0.05, 0, 0]),
  // Three gills let the heat out.
  box('seam', [0.012, 0.23, 0.2], [0.143, 0.0, -0.22], { cut: 0 }),
  row(3, [0, 0, 0.068], box('shade', [0.035, 0.23, 0.03], [0.15, 0.0, -0.22], { turn: [0, 0.6, 0], cut: 0.006 })),
  box('chrome', [0.024, 0.02, 0.22], [0.15, 0.128, -0.22], { cut: 0.004 }),
  box('stripe', [0.012, 0.09, 0.26], [0.146, -0.2, -0.24], { cut: 0 }),
  row(2, [0, 0.36, 0], rod('steel', [0.013, 0.013, 0.02, 'x', 6], [0.146, -0.02, -0.36])),
];

// Each half folds upright onto the robot's stomach.
const GRILLE = [
  box('seam', [0.88, 0.34, 0.08], [0, 0, -0.04]),
  box('iron', [0.86, 0.32, 0.02], [0, 0, 0.004], { skin: 'mesh', cut: 0 }),
  row(6, [0, 0.05, 0], box('steel', [0.84, 0.016, 0.06], [0, 0, 0.03], { cut: 0.004 })),
  row(9, [0.09, 0, 0], box('iron', [0.012, 0.3, 0.05], [0, 0, 0.015], { cut: 0 })),
  box('chrome', [0.9, 0.035, 0.12], [0, 0.18, 0.02]), box('chrome', [0.9, 0.035, 0.12], [0, -0.18, 0.02]),
  box('chrome', [0.035, 0.36, 0.12], [0.44, 0, 0.02]), box('chrome', [0.03, 0.34, 0.1], [-0.01, 0, 0.03]),
  box('dark', [0.8, 0.3, 0.08], [0, 0, -0.1]),
];

// A horned skull: hood badge on the car, forehead on the robot.
const BADGE = [
  lathe('chrome', [[0, 0.04], [0.055, 0.036], [0.085, 0], [0, 0]], 'z', [0, 0.02, 0], { sides: 6 }),
  twin(tube('chrome', [[0.05, 0.05, 0.015], [0.11, 0.075, 0.015], [0.13, 0.14, 0.015]], 0.014, { sides: 5 }),
    box('seam', [0.03, 0.022, 0.012], [0.028, 0.03, 0.036], { cut: 0 })),
  box('chrome', [0.07, 0.06, 0.035], [0, -0.055, 0.012]),
  row(3, [0.018, 0, 0], box('seam', [0.005, 0.03, 0.01], [0, -0.065, 0.032], { cut: 0 })),
];

const LAMPS = [[0.1, 0.135], [-0.17, 0.115]]; // how far to the left of the part's middle, and how big

const HEADLIGHT = [
  // Two lamps a side, each with a bezel, bowl and crossbar.
  ...LAMPS.flatMap(([x, r]) => [
    lathe('chrome', [[r * 0.6, -0.08], [r + 0.03, -0.06], [r + 0.035, 0.03], [r + 0.012, 0.05], [r * 0.9, 0.01],
      [r * 0.6, -0.02]], 'z', [x, 0, 0], { sides: 18 }),
    lathe('lamp', [[0, 0.05], [r * 0.55, 0.042], [r * 0.92, 0.01], [r * 0.92, -0.02], [0, -0.03]], 'z', [x, 0, 0],
      { glow: true }),
    box('seam', [r * 1.9, 0.014, 0.02], [x, 0, 0.052], { cut: 0 }),
    box('seam', [0.014, r * 1.9, 0.02], [x, 0, 0.05], { cut: 0 }),
  ]),
  box('dark', [0.56, 0.3, 0.05], [-0.03, 0, -0.07]),
];

// Each half hangs from the robot's belt.
const BUMPER = [
  loft('chrome', [[-0.12, [[-0.48, -0.1], [0.45, -0.1], [0.47, 0], [0.45, 0.1], [-0.48, 0.1]]],
    [0.06, [[-0.48, -0.1], [0.47, -0.1], [0.5, 0], [0.47, 0.1], [-0.48, 0.1]]],
    [0.13, [[-0.48, -0.06], [0.41, -0.06], [0.44, 0.01], [0.41, 0.06], [-0.48, 0.06]]]]),
  box('seam', [0.84, 0.02, 0.012], [-0.05, 0.005, 0.13], { cut: 0 }),
  box('iron', [0.8, 0.014, 0.14], [-0.05, 0.1, -0.02], { skin: 'tread' }),
  row(4, [0.19, 0, 0], rod('steel', [0.02, 0.02, 0.03, 'y', 6], [-0.05, 0.108, 0.06])),
  box('chrome', [0.1, 0.27, 0.12], [-0.06, 0.01, 0.13], { taper: [0.8, 0.7, 0], cut: 0.03 }),
  box('rubber', [0.05, 0.2, 0.03], [-0.06, 0.01, 0.2]),
  rod('steel', [0.024, 0.024, 0.02, 'z', 6], [0.3, 0.01, 0.13]),
  ring('iron', [0.05, 0.014, 'x', 10], [0.14, -0.12, 0.06]),
];

const FRONT_PLATE = [
  box('chrome', [0.48, 0.2, 0.03]), box('stripe', [0.44, 0.16, 0.03], [0, 0, 0.012]),
  letters('cream', 'HELL', 0.11, [0, 0, 0.032]), twin(rod('steel', [0.012, 0.012, 0.02, 'z', 6], [0.215, 0.075, 0.02])),
];

const VALANCE = [
  loft('shade', [[-0.16, [[-0.46, -0.06], [0.46, -0.06], [0.48, 0.09], [-0.46, 0.09]]],
    [0.12, [[-0.46, -0.08], [0.4, -0.08], [0.43, 0.08], [-0.46, 0.08]]]]),
  box('stripe', [0.88, 0.03, 0.12], [-0.03, -0.09, 0.1]),
  row(4, [0.1, 0, 0], box('seam', [0.07, 0.07, 0.02], [-0.16, 0.0, 0.125], { cut: 0 })),
  row(2, [0.62, 0, 0], rod('steel', [0.022, 0.022, 0.03, 'z', 6], [0, 0.04, 0.12])),
];

export const FRONT_PARTS = [
  { name: 'hood', mirror: true, shape: HOOD, car: { p: [0.42, 0.97, 1.4] },
    bone: 'chest', bot: { p: [0.68, 0.06, 0.6], r: [UP - 0.1, 0.32, 0] }, delay: 0 },
  { name: 'fenderFront', mirror: true, shape: FENDER_FRONT, car: { p: [0.88, 0.74, 1.88] },
    bone: 'upperArm', bot: { p: [0.26, 0.12, 0.02], r: [0, 0, -0.35] }, delay: 0.08 },
  { name: 'fenderRear', mirror: true, shape: FENDER_REAR, car: { p: [0.89, 0.76, 1.02] },
    bone: 'upperArm', bot: { p: [0.2, -0.52, 0], r: [UP, 0, 0] }, delay: 0.12 },
  { name: 'grille', mirror: true, shape: GRILLE, car: { p: [0.45, 0.69, 2.29] },
    bone: 'chest', bot: { p: [0.2, -0.76, 0.4], r: [0.14, 0.16, UP] }, delay: 0.1 },
  { name: 'badge', shape: BADGE, car: { p: [0, 0.7, 2.36] },
    bone: 'head', bot: { p: [0, 0.5, 0.31], r: [-0.25, 0, 0] }, delay: 0.12 },
  { name: 'headlight', mirror: true, teeth: LAMPS, shape: HEADLIGHT, car: { p: [0.62, 0.69, 2.36] },
    bone: 'chest', bot: { p: [0.86, 0.68, 0.5], r: [-0.25, 0.2, 0] }, delay: 0.1 },
  { name: 'frontBumper', mirror: true, shape: BUMPER, car: { p: [0.49, 0.44, 2.38] },
    bone: 'pelvis', bot: { p: [0.42, 0.06, 0.32], r: [0, 0.35, -0.38] }, delay: 0.14 },
  { name: 'frontPlate', shape: FRONT_PLATE, car: { p: [0, 0.45, 2.53] },
    bone: 'pelvis', bot: { p: [0, 0.16, 0.5] }, delay: 0.16 },
  { name: 'valance', mirror: true, shape: VALANCE, car: { p: [0.47, 0.3, 2.24] },
    bone: 'thigh', bot: { p: [0.3, -0.14, 0.02], r: [UP, UP, 0] }, delay: 0.16 },
];
