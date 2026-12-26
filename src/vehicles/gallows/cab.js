// The rounded cab: roof, beacons, split windscreen, cowl and rear wall. Same format as nose.js.
import { box, lathe, loft, rod, row, tube, twin } from '../../parts/pieces.js';
import { arch } from '../../parts/curves.js';
import { band } from '../../parts/fittings.js';

const UP = Math.PI / 2;

const ROOF = [
  loft('body', [[-0.68, 0.6, 0.0], [-0.62, 0.7, 0.06], [-0.45, 0.76, 0.115], [-0.15, 0.785, 0.14], [0.2, 0.78, 0.135],
    [0.45, 0.76, 0.1], [0.58, 0.72, 0.05], [0.64, 0.66, 0.0]].map(([z, w, high]) => [z, arch(w, -0.1, high)])),
  // Drip rails, seams and a painted roundel for the police helicopter.
  twin(tube('chrome', [[0.7, -0.09, -0.58], [0.79, -0.085, -0.3], [0.795, -0.085, 0.3], [0.74, -0.09, 0.56]], 0.018),
    row(6, [0, 0, 0.19], rod('steel', [0.014, 0.014, 0.02, 'y', 6], [0.68, 0.07, -0.06]))),
  rod('body', [0.36, 0.36, 0.018, 'y', 30], [0, 0.137, -0.06], { decal: 'gallowsClock' }),
  // Five clearance lamps across the brow.
  row(5, [0.24, 0, 0], lathe('chrome', [[0, -0.09], [0.03, -0.05], [0.038, 0.02], [0.03, 0.03]], 'z', [0, 0.115, 0.46],
    { sides: 10 })).map((lamp) => ({ ...lamp, at: [lamp.at[0], 0.12 - Math.abs(lamp.at[0]) * 0.07, 0.47] })),
  row(5, [0.24, 0, 0], lathe('amber', [[0, 0.055], [0.02, 0.045], [0.03, 0.025], [0, 0.02]], 'z', [0, 0, 0.47],
    { glow: true, sides: 10 })).map((lamp) => (
    { ...lamp, at: [lamp.at[0], 0.12 - Math.abs(lamp.at[0]) * 0.07, 0.47] })),
  // Whip aerial and headlining.
  tube('dark', [[0.6, 0.06, -0.5], [0.62, 0.3, -0.58], [0.62, 0.66, -0.76]], 0.008, { sides: 4 }),
  lathe('chrome', [[0, 0.06], [0.02, 0.05], [0.035, 0], [0, 0]], 'y', [0.6, 0.05, -0.5], { sides: 10 }),
  box('leather', [1.34, 0.05, 1.1], [0, -0.115, 0]), row(4, [0, 0, 0.28], box('dark', [1.36, 0.04, 0.05],
    [0, -0.135, 0])),
];

/** An amber beacon under a wire cage. */
const beacon = (x) => [
  lathe('chrome', [[0, 0.03], [0.125, 0.03], [0.135, 0], [0, 0]], 'y', [x, 0.05, 0], { sides: 18 }),
  lathe('amber', [[0, 0.21], [0.05, 0.2], [0.09, 0.16], [0.1, 0.08], [0.1, 0], [0, 0]], 'y', [x, 0.08, 0],
    { glow: true, sides: 16 }),
  // The mirror inside and the bars over it.
  box('chrome', [0.21, 0.035, 0.03], [x, 0.17, 0], { turn: [0, 0.6, 0] }),
  band('steel', 0.1, 0.022, 'y', [x, 0.17, 0]),
  ...[0, UP].map((a) => tube('steel', [[-0.125, 0, 0], [-0.115, 0.14, 0], [0, 0.225, 0], [0.115, 0.14, 0],
    [0.125, 0, 0]].map(([u, y]) => [x + Math.cos(a) * u, y + 0.08, Math.sin(a) * u]), 0.009, { sides: 5 })),
];

const BEACON_BAR = [
  box('chrome', [0.8, 0.055, 0.2], [0, 0.02, 0], { cut: 0.02 }),
  box('stripe', [0.74, 0.03, 0.206], [0, 0.015, 0], { skin: 'mesh' }),
  beacon(0.265), beacon(-0.265),
  // A two-tone horn between the lamps.
  lathe('chrome', [[0.0, -0.16], [0.035, -0.15], [0.03, -0.02], [0.045, 0.06], [0.1, 0.14], [0.104, 0.15],
    [0.085, 0.145], [0.03, 0.04], [0, 0.03]], 'z', [0, 0.15, 0.0], { sides: 18 }),
  lathe('seam', [[0, 0.05], [0.05, 0.075], [0.05, 0.06], [0, 0.04]], 'z', [0, 0.15, 0]),
  box('iron', [0.09, 0.09, 0.1], [0, 0.08, -0.06]),
  twin(rod('steel', [0.018, 0.018, 0.02, 'z', 6], [0.37, 0.02, 0.1]),
    box('rubber', [0.1, 0.04, 0.16], [0.28, -0.02, 0])),
];

const VISOR = [
  // A sun peak in two leaves, like the screen under it.
  twin(loft('body', [[-0.13, [[0, -0.01], [0.77, -0.03], [0.76, 0.0], [0, 0.025]]],
    [0.06, [[0, -0.04], [0.79, -0.075], [0.78, -0.045], [0, -0.005]]],
    [0.16, [[0, -0.09], [0.74, -0.125], [0.73, -0.1], [0, -0.062]]]]),
    tube('chrome', [[0, -0.076, 0.165], [0.4, -0.092, 0.168], [0.74, -0.112, 0.16], [0.785, -0.06, 0.05]], 0.016)),
  box('body', [1.2, 0.008, 0.185], [0, 0.0, 0.03], { decal: 'gallowsName', turn: [0.24, Math.PI, 0] }),
  twin(tube('steel', [[0.62, -0.05, -0.06], [0.64, -0.14, -0.02], [0.66, -0.18, -0.12]], 0.013, { sides: 6 }),
    row(2, [0.3, 0, 0], rod('steel', [0.014, 0.014, 0.02, 'y', 6], [0.45, 0.0, -0.08]))),
];

const WINDSCREEN = [
  box('glass', [0.68, 0.46, 0.05], [0, 0, 0], { taper: [0.94, 1, 0], decal: 'glare' }),
  box('rubber', [0.74, 0.04, 0.07], [0, -0.24, 0]), box('rubber', [0.7, 0.04, 0.07], [0, 0.24, 0]),
  box('rubber', [0.04, 0.5, 0.07], [0.35, 0, 0], { turn: [0, 0, 0.045] }),
  box('body', [0.09, 0.58, 0.11], [0.4, 0, -0.01], { turn: [0, 0, 0.06], cut: 0.03 }),
  box('chrome', [0.05, 0.52, 0.09], [-0.345, 0, 0.0], { cut: 0.015 }),
  box('body', [0.84, 0.07, 0.1], [0, 0.285, -0.01], { cut: 0.025 }),
  // A wiper with somebody's appeal letters stuck under it.
  tube('dark', [[-0.16, -0.25, 0.05], [0.0, -0.08, 0.055], [0.12, 0.08, 0.05]], 0.011, { sides: 5 }),
  box('dark', [0.022, 0.3, 0.02], [0.05, 0.0, 0.042], { turn: [0, 0, -0.65] }),
  rod('chrome', [0.024, 0.024, 0.05, 'z', 8], [-0.16, -0.25, 0.045]),
  box('cream', [0.13, 0.17, 0.008], [0.2, -0.13, 0.032], { turn: [0, 0, 0.16], cut: 0, decal: 'gallowsTicket' }),
  box('cream', [0.13, 0.17, 0.008], [0.06, -0.14, 0.03], { turn: [0, 0, -0.1], cut: 0, decal: 'gallowsTicket' }),
  box('dark', [0.62, 0.42, 0.05], [0, 0, -0.045]),
  row(3, [0, 0.14, 0], box('iron', [0.66, 0.03, 0.03], [0, 0, -0.075])),
];

/** The bulkhead between engine and driver. Across the robot's shoulders it is a yoke. */
const COWL = [
  loft('body', [[-0.14, [[-0.86, -0.36], [0.86, -0.36], [0.87, 0.2], [0.85, 0.34], [-0.85, 0.34], [-0.87, 0.2]]],
    [0.04, [[-0.84, -0.36], [0.84, -0.36], [0.85, 0.2], [0.8, 0.32], [-0.8, 0.32], [-0.85, 0.2]]],
    [0.14, [[-0.74, -0.36], [0.74, -0.36], [0.74, 0.16], [0.68, 0.25], [-0.68, 0.25], [-0.74, 0.16]]]]),
  box('seam', [0.72, 0.012, 0.09], [0, 0.31, 0.06], { cut: 0, turn: [0.5, 0, 0] }),
  row(13, [0.052, 0, 0], box('steel', [0.024, 0.016, 0.09], [0, 0.315, 0.06], { cut: 0, turn: [0.5, 0, 0] })),
  // Side vents, grab handles and door hinges.
  twin(box('seam', [0.02, 0.2, 0.1], [0.855, 0.02, -0.02], { cut: 0 }),
    row(4, [0, 0.05, 0], box('chrome', [0.03, 0.014, 0.11], [0.862, 0.02, -0.02], { cut: 0.004 })),
    row(2, [0, 0.34, 0], box('steel', [0.05, 0.07, 0.04], [0.855, 0.0, -0.13])),
    box('chrome', [0.018, 0.016, 0.16], [0.862, 0.2, -0.04])),
  // Fuse box, loom and lagging behind the engine.
  box('dark', [1.3, 0.5, 0.03], [0, -0.06, 0.145]), box('iron', [0.26, 0.2, 0.07], [0.34, 0.0, 0.18]),
  box('iron', [0.24, 0.16, 0.012], [0.34, 0.0, 0.22], { decal: 'warning' }),
  tube('cable', [[0.2, -0.02, 0.19], [0.0, 0.08, 0.2], [-0.3, 0.04, 0.19], [-0.52, -0.12, 0.18]], 0.02),
  tube('rubber', [[0.2, -0.08, 0.19], [-0.04, -0.06, 0.2], [-0.34, -0.14, 0.18]], 0.024),
  lathe('steel', [[0, 0.1], [0.1, 0.1], [0.12, 0.06], [0.12, 0], [0, 0]], 'z', [-0.36, 0.02, 0.15], { sides: 18 }),
  box('leather', [1.4, 0.56, 0.05], [0, -0.04, -0.155]),
  row(4, [0.32, 0, 0], rod('steel', [0.02, 0.02, 0.03, 'z', 6], [0, 0.18, -0.18])),
];

const CAB_BACK = [
  loft('body', [[-0.13, 0.66], [-0.1, 0.76], [-0.02, 0.83], [0.1, 0.86]].map(([z, w]) => (
    [z, [[-w, -0.64], [w, -0.64], [w, 0.12], [w - 0.1, 0.62], [-w + 0.1, 0.62], [-w, 0.12]]]))),
  // Barred rear window: some customers get cross.
  box('rubber', [0.92, 0.42, 0.03], [0, 0.32, -0.13], { cut: 0.012 }),
  box('glass', [0.84, 0.34, 0.03], [0, 0.32, -0.142], { decal: 'glare' }),
  row(6, [0.14, 0, 0], rod('steel', [0.018, 0.018, 0.44, 'y', 8], [0, 0.32, -0.185])),
  row(2, [0, 0.4, 0], box('steel', [0.9, 0.04, 0.05], [0, 0.32, -0.18])),
  // Ribs stamped into the panel, and a ladder rung or two.
  row(3, [0, 0.13, 0], box('shade', [1.2, 0.035, 0.025], [0, -0.16, -0.135])),
  twin(rod('steel', [0.018, 0.018, 0.02, 'z', 6], [0.62, 0.0, -0.13]),
    rod('steel', [0.018, 0.018, 0.02, 'z', 6], [0.62, -0.56, -0.13]),
    tube('chrome', [[0.7, 0.42, -0.1], [0.73, 0.44, -0.18], [0.75, 0.1, -0.18], [0.74, 0.08, -0.08]], 0.016)),
  box('dark', [1.44, 1.0, 0.03], [0, -0.04, 0.1]),
];

/** Half a bench seat, sprung by a very large man. */
const SEAT = [
  box('leather', [0.62, 0.16, 0.44], [0, -0.16, 0.06], { cut: 0.05 }),
  box('leather', [0.62, 0.42, 0.15], [0, 0.1, -0.18], { cut: 0.05, taper: [0.95, 1, -0.05] }),
  row(6, [0.1, 0, 0], box('dark', [0.02, 0.34, 0.02], [0, 0.1, -0.105], { turn: [-0.12, 0, 0], cut: 0 })),
  row(6, [0.1, 0, 0], box('dark', [0.02, 0.02, 0.36], [0, -0.077, 0.07], { cut: 0 })),
  // Gaffer tape over the worst of it, and springs underneath.
  box('yellow', [0.05, 0.012, 0.3], [0.17, -0.074, 0.08], { turn: [0, 0.6, 0], cut: 0 }),
  box('yellow', [0.05, 0.012, 0.3], [0.17, -0.072, 0.08], { turn: [0, -0.5, 0], cut: 0 }),
  box('iron', [0.58, 0.04, 0.42], [0, -0.27, 0.04]),
  row(5, [0.12, 0, 0], rod('spring', [0.04, 0.04, 0.05, 'y', 8], [0, -0.24, 0.24])),
  twin(rod('chrome', [0.014, 0.014, 0.4, 'y', 6], [0.29, 0.1, -0.24])),
];

export const CAB_PARTS = [
  { name: 'roof', shape: ROOF, car: { p: [0, 1.93, 0.46] },
    bone: 'chest', bot: { p: [0, 0.38, -0.72], r: [-UP + 0.35, 0, 0] }, delay: 0.1 },
  { name: 'beaconBar', shape: BEACON_BAR, car: { p: [0, 2.07, 0.62] },
    bone: 'head', bot: { p: [0, 0.4, 0.16], r: [0.05, 0, 0] }, delay: 0.14 },
  { name: 'visor', shape: VISOR, car: { p: [0, 1.88, 1.15] },
    bone: 'chest', bot: { p: [0, 0.8, -0.36], r: [-0.5, Math.PI, 0] }, delay: 0.08 },
  { name: 'windscreen', mirror: true, shape: WINDSCREEN, car: { p: [0.375, 1.57, 1.1], r: [-0.22, 0.14, 0] },
    bone: 'chest', bot: { p: [0.62, -0.5, -0.36], r: [0, 2.3, 0] }, delay: 0.1 },
  { name: 'cowl', shape: COWL, car: { p: [0, 0.98, 1.12] },
    bone: 'chest', bot: { p: [0, 0.42, -0.3], r: [0, 0, 0] }, delay: 0.04 },
  { name: 'cabBack', shape: CAB_BACK, car: { p: [0, 1.22, -0.1] },
    bone: 'chest', bot: { p: [0, -0.35, -0.42] }, delay: 0.12 },
  { name: 'seat', mirror: true, shape: SEAT, car: { p: [0.34, 0.95, 0.22] },
    bone: 'pelvis', bot: { p: [0.32, 0.02, -0.26], r: [0, Math.PI, 0] }, delay: 0.12 },
];
