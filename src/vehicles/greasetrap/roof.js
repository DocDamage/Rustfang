// The roof and all the kitchen machinery bolted to it. Same format as sides.js.
import { lathe, loft, orbit, plate, ring, row } from '../../parts/pieces.js';
import { aim, inside, onBall } from './place.js';
import { band, box, rod, tube } from './stock.js';
import { rivets } from './trimmings.js';

const UP = Math.PI / 2;

/** Half the roof's width in section, from the middle seam out and over the rounded shoulder. */
const crest = (drop) => [[0.48, 0.07 - drop], [0.27, 0.12 - drop], [-0.575, 0.15 - drop], [-0.575, -0.05],
  [0.44, -0.05],
  [0.49, -0.2], [0.575, -0.2], [0.575, -0.06 - drop]];

const roofPanel = (long, front, rear) => [
  loft('body', [[-long / 2, crest(rear)], [-long / 2 + 0.12, crest(rear * 0.3)], [long / 2 - 0.12, crest(front * 0.3)],
    [long / 2, crest(front)]]),
  // Raised ribs, a gutter and rivets along every seam.
  row(Math.round(long / 0.4), [0, 0, 0.4], box('shade', [0.82, 0.03, 0.055], [-0.14, 0.137, 0], { turn: [0, 0, -0.036],
    cut: 0.01 })),
  box('chrome', [0.03, 0.03, long], [0.585, -0.17, 0], { cut: 0.008 }),
  rivets(Math.round(long / 0.16), [0, 0, 0.155], [0.545, 0.015, 0], 'y'),
  box('cream', [0.012, 0.09, long * 0.98], [0.578, -0.115, 0], { cut: 0 }),
  // Frame and quilted insulation underneath.
  box('dark', [0.96, 0.04, long * 0.94], [-0.07, -0.07, 0], { skin: 'quilt' }),
  row(Math.round(long / 0.5), [0, 0, 0.5], box('iron', [0.98, 0.06, 0.07], [-0.07, -0.1, 0])),
];

const ROOF_FRONT = [
  roofPanel(1.4, 0.05, 0),
  // Roof hatch with a wing nut the size of a fist.
  box('shade', [0.46, 0.05, 0.5], [-0.05, 0.16, -0.28]), box('tin', [0.38, 0.03, 0.42], [-0.05, 0.185, -0.28],
    { skin: 'tread' }),
  rod('steel', [0.03, 0.03, 0.06, 'y', 6], [-0.05, 0.22, -0.28]),
  box('steel', [0.16, 0.05, 0.02], [-0.05, 0.25, -0.28]),
];

const ROOF_MIDDLE = [
  roofPanel(1.65, 0, 0),
  box('tin', [0.34, 0.016, 1.3], [0.1, 0.142, 0], { skin: 'tread', turn: [0, 0, -0.036] }),
  rivets(6, [0, 0, 0.24], [0.24, 0.146, 0], 'y'), rivets(6, [0, 0, 0.24], [-0.04, 0.156, 0], 'y'),
  // A cable run and a welded patch.
  tube('cable', [[-0.3, 0.17, -0.8], [-0.34, 0.17, -0.2], [-0.28, 0.17, 0.3], [-0.36, 0.17, 0.8]], 0.016),
  box('tin', [0.24, 0.016, 0.3], [-0.38, 0.152, 0.48], { turn: [0, 0.2, 0] }),
];

const ROOF_REAR = [
  roofPanel(1.75, 0, 0.05),
  // Skylight, painted over from the inside.
  box('trim', [0.5, 0.05, 0.6], [0.02, 0.15, -0.4]), box('glass', [0.42, 0.03, 0.52], [0.02, 0.175, -0.4],
    { decal: 'glare' }),
  row(2, [0, 0, 0.56], box('chrome', [0.5, 0.03, 0.03], [0.02, 0.18, -0.4])),
];

// The main extractor: a square cowl with a fan in it and a fringe of grease. The fan faces +Y.
const HOOD = [
  box('tin', [0.96, 0.4, 0.96], [0, 0.0, 0], { taper: [0.86, 0.86, 0], skin: 'panels' }),
  box('shade', [1.06, 0.07, 1.06], [0, -0.2, 0]), lathe('steel', [[0.36, 0.0], [0.4, 0.0], [0.41, 0.12], [0.37, 0.12],
    [0.35, 0.03]], 'y', [0, 0.19, 0], { sides: 26 }),
  lathe('seam', [[0, 0.0], [0.36, 0.0], [0.36, -0.01], [0, -0.01]], 'y', [0, 0.215, 0], { sides: 20 }),
  // Finger guard: rings and spokes.
  ...[0.14, 0.27].map((r) => ring('chrome', [r, 0.01, 'y', 14], [0, 0.325, 0])),
  orbit(4, 'y', box('chrome', [0.4, 0.014, 0.014], [0.2, 0.322, 0], { cut: 0 })),
  // Side louvres on all four walls and bolts round the skirt.
  ...[0, 1, 2,
    3].flatMap((i) => row(4, [0, 0.06, 0], box('dark', [0.56, 0.026, 0.05], [0, -0.02, 0.45])).map((slat) => (
    { ...slat, at: [0, slat.at[1], 0.468 - (slat.at[1] + 0.11) * 0.16], spin: ['y', i * UP] }))),
  orbit(8, 'y', rod('steel', [0.018, 0.018, 0.03, 'y', 6], [0.49, -0.155, 0.2])),
  ...[-0.3, -0.1, 0.14, 0.34].map((x, i) => tube('grease', [[x, -0.2, 0.54], [x + 0.01, -0.27, 0.55],
    [x, -0.31 - (i % 2) * 0.07, 0.545]], 0.016, { sides: 5 })),
];

const FAN = [
  orbit(5, 'y', box('steel', [0.19, 0.012, 0.15], [0.19, 0, 0], { turn: [0.5, 0, 0], cut: 0.004 })),
  lathe('chrome', [[0, 0.06], [0.05, 0.045], [0.08, 0], [0.08, -0.03], [0, -0.03]], 'y', [0, 0, 0], { sides: 14 }),
  orbit(5, 'y', rod('dark', [0.01, 0.01, 0.02, 'y', 6], [0.055, 0.035, 0])),
];

// A spinning cowl vent. It whirls faster the angrier he gets.
const TURBINE = [
  orbit(12, 'y', box('tin', [0.075, 0.22, 0.012], [0.165, 0.1, 0], { turn: [0, 0.7, 0], cut: 0.003 })),
  lathe('steel', [[0, 0.27], [0.08, 0.265], [0.18, 0.22], [0.19, 0.2], [0, 0.2]], 'y', [0, 0, 0], { sides: 18 }),
  lathe('steel', [[0.19, 0.0], [0.2, -0.02], [0.15, -0.05], [0, -0.05], [0, 0.0]], 'y', [0, 0, 0], { sides: 18 }),
  lathe('iron', [[0, -0.05], [0.13, -0.05], [0.13, -0.18], [0.22, -0.22], [0.22, -0.24], [0, -0.24]], 'y', [0, 0, 0],
    { sides: 18 }), rod('dark', [0.09, 0.09, 0.2, 'y', 10], [0, 0.1, 0]),
    rod('brass', [0.02, 0.02, 0.05, 'y', 6], [0, 0.29, 0]),
];

// Tin chimney with a storm cap, propped with stays. Its foot is at the origin.
const CHIMNEY = [
  rod('tin', [0.15, 0.16, 1.1, 'y', 18], [0, 0.55, 0], { skin: 'rust' }),
  ...[0.08, 0.42, 0.78].map((y) => lathe('steel', [[0.155, 0.03], [0.178, 0.02], [0.178, -0.02], [0.155, -0.03]], 'y',
    [0, y, 0], { sides: 18 })),
  lathe('iron', [[0.14, 1.06], [0.2, 1.1], [0.2, 1.16], [0.17, 1.17], [0.14, 1.12]], 'y', [0, 0, 0], { sides: 18 }),
  lathe('seam', [[0, 1.1], [0.16, 1.1], [0.16, 1.09], [0, 1.09]], 'y', [0, 0, 0], { sides: 14 }),
  lathe('tin', [[0, 1.5], [0.05, 1.47], [0.27, 1.32], [0.27, 1.3], [0.06, 1.38], [0, 1.4]], 'y', [0, 0, 0],
    { sides: 18 }),
  orbit(4, 'y', box('iron', [0.02, 0.22, 0.03], [0.17, 1.24, 0])), box('iron', [0.46, 0.05, 0.46], [0, 0.0, 0]),
  orbit(4, 'y', rod('steel', [0.02, 0.02, 0.03, 'y', 6], [0.27, 0.03, 0]), UP / 2),
  orbit(3, 'y', tube('steel', [[0.17, 0.78, 0], [0.24, 0.4, 0], [0.26, 0.02, 0]], 0.012, { sides: 5 })),
  tube('gravy', [[0.158, 1.04, 0.03], [0.166, 0.9, 0.04], [0.17, 0.62, 0.03]], 0.016, { sides: 5 }),
  lathe('ember', [[0, 1.13], [0.1, 1.12], [0.12, 1.1], [0, 1.1]], 'y', [0, 0, 0], { sides: 12, glow: true }),
];

// Gas bottle in its cradle, standing on +Y.
const GAS = [
  lathe('cream', [[0, 0.56], [0.06, 0.56], [0.16, 0.5], [0.21, 0.4], [0.21, -0.4], [0.18, -0.46], [0, -0.46]], 'y',
    [0, 0, 0], { sides: 20 }),
  lathe('trim', [[0.213, 0.22], [0.213, 0.02], [0.2, 0.02], [0.2, 0.22]], 'y', [0, 0, 0], { sides: 20 }),
  lathe('body', [[0.214, 0.17], [0.214, 0.07], [0.2, 0.07], [0.2, 0.17]], 'y', [0, 0, 0], { sides: 20 }),
  lathe('steel', [[0.2, -0.42], [0.2, -0.54], [0.17, -0.54], [0.17, -0.42]], 'y', [0, 0, 0], { sides: 18 }),
  // Collar, valve, wheel and regulator.
  orbit(3, 'y', box('steel', [0.014, 0.16, 0.14], [0.11, 0.58, 0], { cut: 0.004 })),
  rod('brass', [0.035, 0.045, 0.12, 'y', 8], [0, 0.6, 0]),
  lathe('brass', [[0, 0.03], [0.06, 0.02], [0.06, -0.005], [0, -0.005]], 'y', [0, 0.67, 0], { sides: 10 }),
  tube('rubber', [[0.03, 0.6, 0.02], [0.14, 0.64, 0.1], [0.22, 0.4, 0.14], [0.2, -0.1, 0.16]], 0.022),
  ...[0.32, -0.24].map((y) => band('iron', 0.225, 0.04, 'y', [0, y, 0], 18)),
  box('iron', [0.1, 0.06, 0.12], [0, 0.32, -0.2]), box('iron', [0.1, 0.06, 0.12], [0, -0.24, -0.2]),
  box('steel', [0.16, 0.2, 0.012], [0, -0.13, 0.208], { decal: 'warning', cut: 0 }),
  row(2, [0, 0.56, 0], rod('chrome', [0.014, 0.014, 0.05, 'z', 6], [0.0, 0.04, 0.23])),
];

// A back plate for the roof rails: keeps the clutter on in corners.
const RACK = [
  tube('steel', [[0, 0, -0.8], [0, 0.18, -0.74], [0, 0.2, 0], [0, 0.18, 0.74], [0, 0, 0.8]], 0.026, { sides: 8 }),
  row(3, [0, 0, 0.5], rod('steel', [0.02, 0.02, 0.2, 'y', 8], [0, 0.09, 0])),
  row(3, [0, 0, 0.5], box('iron', [0.09, 0.03, 0.09], [0, 0.0, 0])),
  row(3, [0, 0, 0.5], rod('chrome', [0.012, 0.012, 0.02,
    'y', 6], [0.03, 0.02, 0])),
  tube('cable', [[0.0, 0.2, -0.3], [0.03, 0.12, -0.12], [0.02, 0.1, 0.1], [0, 0.2, 0.3]], 0.018),
  plate('body', [[-0.34, 0.02], [0.34, 0.02], [0.28, 0.17], [-0.28, 0.17]], [0.03, 0.008, 'x'], [-0.03, 0, 0]),
];

export const ROOF_PARTS = [
  { name: 'roofFront', mirror: true, shape: ROOF_FRONT, car: { p: [0.575, 2.62, 1.72] },
    bone: 'chest', bot: { p: [0.56, 1.03, -0.99], r: [-0.52, -0.01, -0.27] },
    gear: onBall('y', 21, 135), delay: 0.0 },
  { name: 'roofMiddle', mirror: true, shape: ROOF_MIDDLE, car: { p: [0.575, 2.62, 0.18] },
    bone: 'chest', bot: { p: [0.98, 0.26, -0.95], r: [-1.94, -0.14, -0.61] },
    gear: onBall('y', 21, 0), delay: 0.04 },
  { name: 'roofRear', mirror: true, shape: ROOF_REAR, car: { p: [0.575, 2.62, -1.54] },
    bone: 'chest', bot: { p: [1.0, -0.66, -0.19], r: [-2.01, 0, -1.15] },
    gear: onBall('y', 21, 180), delay: 0.12 },
  { name: 'hood', shape: HOOD, car: { p: [0, 2.96, -0.5] },
    bone: 'chest', bot: { p: [0, 0.25, -1.08], r: [-UP, 0, 0] }, gear: inside([0, 0, -0.7], [-UP, 0, 0]), delay: 0.08 },
  { name: 'fan', shape: FAN, whirl: ['y', 1.4], car: { p: [0, 3.22, -0.5] },
    bone: 'chest', bot: { p: [0, 0.25, -1.34], r: [-UP, 0, 0] }, gear: inside([0, 0, -0.9], [-UP, 0, 0]), delay: 0.08 },
  { name: 'turbine', mirror: true, shape: TURBINE, whirl: ['y', 0.8], car: { p: [0.62, 2.98, 0.42] },
    bone: 'chest', bot: { p: [1.05, 0.58, -1.08], r: [-0.65, 0.02, -0.24] }, gear: inside([0.6, 0.6, -0.5]),
    delay: 0.1 },
  { name: 'chimney', shape: CHIMNEY, car: { p: [-0.66, 2.76, -1.1] },
    bone: 'chest', bot: { p: [-0.82, 0.15, -1.34], r: [-0.75, -0.02, 0.12] }, gear: inside([-0.4, -0.6, -0.3]),
    delay: 0.12 },
  { name: 'gas', mirror: true, shape: GAS, car: { p: [0.36, 2.98, -1.85], r: [-UP, 0, 0] },
    bone: 'chest', bot: { p: [0.5, -0.33, -1.17], r: [2.7, 0, Math.PI] }, gear: inside([0.4, 0, -0.4]), delay: 0.14 },
  { name: 'rack', mirror: true, shape: RACK, car: { p: [1.0, 2.74, -1.4] },
    bone: 'chest', bot: { p: [1.0, 0.2, -0.8], r: aim('z', [0, 1, 0], 'y', [0.6, 0, -1]) },
    gear: inside([0.5, 0.2, 0]), delay: 0.1 },
];
