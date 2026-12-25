// The cabin: roof, glass, doors, sills, mirrors and seats. Same format as front.js.
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const roofSkin = (half, edge, crown) => [
  [-half, -0.06], [half, -0.06], [half - 0.01, edge], [half * 0.72, crown - 0.012], [0, crown],
  [-half * 0.72, crown - 0.012], [-half + 0.01, edge],
];

const ROOF = [
  loft('body', [[-0.64, roofSkin(0.6, 0, 0.03)], [-0.52, roofSkin(0.63, 0.015, 0.055)],
    [0.1, roofSkin(0.64, 0.02, 0.07)], [0.5, roofSkin(0.61, 0.01, 0.05)], [0.62, roofSkin(0.58, -0.02, 0.015)]]),
  twin(box('stripe', [0.17, 0.012, 1.12], [0.2, 0.068, -0.02], { cut: 0 }),
    box('chrome', [0.022, 0.03, 1.2], [0.635, -0.01, -0.02])),
  rod('body', [0.36, 0.36, 0.014, 'y', 28], [0, 0.072, 0.2], { decal: 'roundel' }),
  twin(row(6, [0, 0, 0.2], rod('steel', [0.014, 0.014, 0.014, 'y', 6], [0.56, 0.036, -0.02]))),
  row(4, [0, 0, 0.055], box('shade', [0.34, 0.02, 0.036], [0, 0.074, -0.42], { turn: [0.35, 0, 0], cut: 0.006 })),
  box('dark', [1.1, 0.05, 1.1], [0, -0.07, 0]),
  tube('dark', [[0.42, 0.04, -0.5], [0.42, 0.2, -0.58], [0.42, 0.42, -0.7]], 0.007, { sides: 4 }),
];

/** A window pane with a frame round it. */
const pane = (w, h, top) => [
  box('glass', [w, h, 0.05], [0, 0, 0], { taper: [top, 1, 0], decal: 'glare' }),
  box('chrome', [w + 0.03, 0.035, 0.08], [0, -h / 2, 0]), box('body', [w * top + 0.03, 0.04, 0.09], [0, h / 2, 0]),
  twin(box('body', [0.055, h + 0.04, 0.09], [(w * (1 + top)) / 4, 0, 0],
    { turn: [0, 0, Math.atan((w * (1 - top)) / 2 / h)] })),
];

const WINDSHIELD = [
  pane(1.42, 0.62, 0.84),
  box('stripe', [1.16, 0.13, 0.012], [0, 0.23, 0.028], { decal: 'script' }),
  twin(tube('dark', [[0.1, -0.3, 0.05], [0.3, -0.24, 0.05], [0.56, -0.2, 0.04]], 0.01, { sides: 5 })),
  row(2, [0.42, 0, 0], rod('dark', [0.025, 0.025, 0.04, 'z', 8], [-0.1, -0.31, 0.04])),
  box('dark', [1.2, 0.5, 0.05], [0, 0, -0.045]),
];

const REAR_WINDOW = [
  pane(1.32, 0.6, 0.84),
  // Louvres, the classic way to keep the sun off a fastback.
  row(6, [0, 0.092, 0], box('stripe', [1.06, 0.012, 0.09], [0, 0, 0.055], { turn: [0.6, 0, 0], cut: 0.004 })),
  twin(box('stripe', [0.03, 0.56, 0.05], [0.42, 0, 0.05])),
  box('dark', [1.1, 0.5, 0.05], [0, 0, -0.045]),
];

const SIDE_WINDOW = [
  plate('glass', [[-0.6, -0.18], [0.6, -0.18], [0.36, 0.18], [-0.42, 0.18]], [0.05, 0.01, 'x'], [0, 0, 0],
    { decal: 'glare' }),
  ...[[[0.6, -0.18], [0.36, 0.18]], [[0.36, 0.18], [-0.42, 0.18]], [[-0.42, 0.18], [-0.6, -0.18]],
    [[0.6, -0.18], [-0.6, -0.18]]].map((ends) => (
    tube('chrome', ends.map(([z, y]) => [0.03, y, z]), 0.014, { sides: 5 }))),
  box('body', [0.07, 0.38, 0.07], [0.005, 0, -0.16]),
  box('chrome', [0.075, 0.36, 0.016], [0.01, 0, 0.26], { cut: 0.004 }),
  plate('body', [[-0.62, -0.19], [-0.36, -0.19], [-0.3, 0.19], [-0.44, 0.19]], [0.075, 0.012, 'x'], [0.002, 0, 0]),
  row(3, [0, -0.07, 0.012], box('seam', [0.02, 0.022, 0.13], [0.038, -0.02, -0.45], { cut: 0 })),
];

const DOOR = [
  plate('body', [[-0.6, -0.27], [0.6, -0.27], [0.6, 0.22], [-0.6, 0.22]], [0.12, 0.025, 'x']),
  loft('body', [[-0.6, [[-0.07, 0.18], [0.06, 0.18], [0.045, 0.25], [-0.01, 0.285], [-0.07, 0.285]]],
    [0.6, [[-0.07, 0.18], [0.06, 0.18], [0.045, 0.25], [-0.01, 0.285], [-0.07, 0.285]]]]),
  // Panel gap, character line and hockey-stick stripe.
  box('seam', [0.014, 0.44, 0.014], [0.058, -0.02, 0.565], { cut: 0 }),
  box('seam', [0.014, 0.44, 0.014], [0.058, -0.02, -0.565], { cut: 0 }),
  box('shade', [0.024, 0.03, 1.1], [0.062, 0.07, 0]),
  box('stripe', [0.012, 0.09, 1.18], [0.062, -0.205, 0], { cut: 0 }),
  // A bolted-on racing number and a warning nobody reads.
  rod('body', [0.2, 0.2, 0.034, 'x', 28], [0.07, 0.0, 0.14], { decal: 'roundel' }),
  orbit(4, 'x', rod('steel', [0.014, 0.014, 0.05, 'x', 6], [0.066, 0.215, 0]), 0.785).map((bolt) => (
    { ...bolt, spin: undefined, at: [0.066, Math.sin(bolt.spin[1]) * 0.17, 0.14 + Math.cos(bolt.spin[1]) * 0.17] })),
  box('body', [0.012, 0.1, 0.17], [0.064, -0.06, -0.4], { decal: 'warning' }),
  // Handle, lock and hinge bolts.
  box('seam', [0.012, 0.06, 0.2], [0.06, 0.145, -0.4], { cut: 0 }),
  box('chrome', [0.035, 0.024, 0.18], [0.078, 0.15, -0.4]),
  rod('chrome', [0.014, 0.014, 0.02, 'x', 8], [0.066, 0.09, -0.46]),
  row(2, [0, 0.3, 0], box('steel', [0.03, 0.06, 0.05], [0.055, -0.02, 0.6])),
  // Inside: trim and window crank, seen on the robot's forearm.
  box('leather', [0.03, 0.36, 1.0], [-0.07, 0, 0]),
  row(5, [0, 0, 0.19], box('dark', [0.02, 0.34, 0.02], [-0.088, 0, 0], { cut: 0 })),
  rod('chrome', [0.03, 0.03, 0.03, 'x', 8], [-0.1, 0.05, 0.2]),
];

const SKIRT = [
  box('dark', [0.18, 0.18, 1.1], [0, 0, 0]),
  box('shade', [0.05, 0.1, 1.08], [0.085, 0.03, 0]),
  row(7, [0, 0, 0.16], rod('steel', [0.016, 0.016, 0.02, 'x', 6], [0.115, 0.03, 0])),
  row(3, [0, 0, 0.34], box('iron', [0.1, 0.05, 0.06], [0.02, -0.1, 0])),
  tube('iron', [[-0.02, -0.09, -0.5], [-0.05, -0.11, 0], [-0.02, -0.09, 0.5]], 0.025),
];

const MIRROR = [
  loft('body', [[-0.09, [[-0.07, -0.06], [0.07, -0.06], [0.08, 0.02], [0.05, 0.07], [-0.05, 0.07], [-0.08, 0.02]]],
    [0.06, [[-0.05, -0.05], [0.05, -0.05], [0.06, 0.01], [0.04, 0.05], [-0.04, 0.05], [-0.06, 0.01]]],
    [0.11, [[-0.02, -0.02], [0.02, -0.02], [0.025, 0], [0.02, 0.02], [-0.02, 0.02], [-0.025, 0]]]]),
  box('glass', [0.12, 0.09, 0.012], [0, 0, -0.095], { cut: 0.003 }),
  box('dark', [0.09, 0.05, 0.05], [-0.08, -0.06, 0], { turn: [0, 0, 0.5] }),
];

const SEAT = [
  box('leather', [0.4, 0.44, 0.14], [0, 0.04, -0.16], { taper: [0.86, 1, -0.04] }),
  box('leather', [0.4, 0.14, 0.4], [0, -0.18, 0.04]),
  row(5, [0.07, 0, 0], box('dark', [0.05, 0.36, 0.03], [0, 0.03, -0.085], { turn: [-0.08, 0, 0] })),
  row(5, [0.07, 0, 0], box('dark', [0.05, 0.03, 0.32], [0, -0.11, 0.05])),
  twin(box('leather', [0.07, 0.4, 0.2], [0.19, 0.0, -0.12])),
  box('leather', [0.22, 0.12, 0.09], [0, 0.31, -0.2]),
  twin(rod('chrome', [0.01, 0.01, 0.08, 'y', 6], [0.06, 0.25, -0.2])),
];

const WHEEL_COLUMN = [
  lathe('dark', [[0, 0.12], [0.03, 0.12], [0.04, 0], [0.05, -0.3], [0, -0.3]], 'z', [0, 0, 0]),
  row(3, [0.05, 0, 0], rod('steel', [0.02, 0.02, 0.36, 'y', 8], [0, -0.05, -0.1])),
  box('leather', [0.62, 0.16, 0.24], [0, 0, -0.18], { taper: [0.9, 0.7, 0] }),
  box('dark', [0.56, 0.14, 0.03], [0, 0.0, -0.05], { decal: 'dials' }),
];

export const CABIN_PARTS = [
  { name: 'roof', shape: ROOF, car: { p: [0, 1.4, -0.42] },
    bone: 'chest', bot: { p: [0, 0.1, -0.6], r: [-UP, 0, 0] }, delay: 0.1 },
  { name: 'windshield', shape: WINDSHIELD, car: { p: [0, 1.18, 0.45], r: [-0.95, 0, 0] },
    bone: 'chest', bot: { p: [0, 0.62, -0.46], r: [0.25, Math.PI, 0] }, delay: 0.06 },
  { name: 'rearWindow', shape: REAR_WINDOW, car: { p: [0, 1.18, -1.25], r: [0.57, Math.PI, 0] },
    bone: 'chest', bot: { p: [0, -0.66, -0.42], r: [0.2, Math.PI, 0] }, delay: 0.18 },
  { name: 'sideWindow', mirror: true, shape: SIDE_WINDOW, car: { p: [0.68, 1.17, -0.4], r: [0, 0, 0.22] },
    bone: 'chest', bot: { p: [0.72, -0.4, -0.05], r: [UP, 0, 0.12] }, delay: 0.14 },
  { name: 'door', mirror: true, shape: DOOR, car: { p: [0.95, 0.74, 0] },
    bone: 'foreArm', bot: { p: [0.27, -0.46, 0.02], r: [UP, 0, 0] }, delay: 0.16 },
  { name: 'skirt', mirror: true, shape: SKIRT, car: { p: [0.9, 0.38, 0.05] },
    bone: 'thigh', bot: { p: [0.26, -0.56, -0.08], r: [UP, 0, 0] }, delay: 0.2 },
  { name: 'mirror', mirror: true, shape: MIRROR, car: { p: [1.06, 1.08, 0.5] },
    bone: 'head', bot: { p: [0.32, 0.3, -0.02], r: [0.5, 0, 0] }, delay: 0.1 },
  { name: 'seat', mirror: true, shape: SEAT, car: { p: [0.34, 0.78, -0.45] },
    bone: 'pelvis', bot: { p: [0.36, -0.02, -0.2], r: [0, Math.PI, 0] }, delay: 0.1 },
  { name: 'dash', shape: WHEEL_COLUMN, car: { p: [0, 0.86, 0.32] },
    bone: 'chest', bot: { p: [0, 0.66, 0.16] }, delay: 0.1 },
];
