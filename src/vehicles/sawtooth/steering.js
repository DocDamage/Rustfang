// The front end: raked forks, yokes, drag bars and the shark-nosed lamp cowl. On the robot these are shins, collar,
// horns and head. Same format as hellblock/front.js, placed from the bike's own centre line.
// Forks and yokes are drawn standing up along the steering axis, so they turn about it.
import { letters } from '../../parts/letters.js';
import { arc, box, lathe, loft, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { band, collar, hungFrom, mudguard } from './shell.js';

const UP = Math.PI / 2;
const RAKE = -0.869; // the steering axis leans back this far
const PIVOT = [0, 1.0, 0.778]; // where the axis passes between the yokes
const SIDE = 0.16; // half the distance between the fork legs

const FORK = [
  rod('iron', [0.058, 0.058, 0.6, 'y', 16], [SIDE, -0.08, 0]),
  rod('chrome', [0.04, 0.04, 0.46, 'y', 14], [SIDE, -0.6, 0]),
  lathe('chrome', [[0.02, 0.05], [0.05, 0.045], [0.062, 0.02], [0.062, 0], [0, 0]], 'y', [SIDE, 0.21, 0]),
  rod('shade', [0.018, 0.018, 0.03, 'y', 6], [SIDE, 0.27, 0]),
  ...[0.02, -0.18, -0.36].map((y) => collar('steel', [0.06, 0.01, 'y', 14], [SIDE, y, 0])),
  lathe('steel', [[0.041, -0.03], [0.066, -0.03], [0.07, 0.02], [0.06, 0.04], [0.041, 0.04]], 'y', [SIDE, -0.4, 0]),
  // Shield down the front, with a pressed rib and saw-tooth trim.
  loft('body', [[-0.34, [[-0.06, -0.02], [0.06, -0.02], [0.05, 0.02], [0, 0.036], [-0.05, 0.02]]],
    [-0.2, [[-0.095, -0.03], [0.095, -0.03], [0.08, 0.026], [0, 0.056], [-0.08, 0.026]]],
    [0.2, [[-0.082, -0.03], [0.082, -0.03], [0.07, 0.022], [0, 0.048], [-0.07, 0.022]]],
    [0.33, [[-0.045, -0.02], [0.045, -0.02], [0.038, 0.01], [0, 0.026], [-0.038, 0.01]]]],
  [SIDE, -0.47, 0.085], { turn: [UP, 0, 0] }),
  box('shade', [0.03, 0.4, 0.024], [SIDE, -0.47, 0.135], { cut: 0.006 }),
  ...[-0.046, 0.046].map((x) => row(4, [0, 0.075, 0], box('seam', [0.036, 0.018, 0.012], [SIDE + x, -0.5, 0.124],
    { cut: 0 }))),
  row(2, [0, 0.52, 0], rod('steel', [0.013, 0.013, 0.02, 'z', 6], [SIDE, -0.47, 0.128])),
  // Axle clamp, caliper and brake line.
  box('steel', [0.1, 0.17, 0.13], [SIDE, -0.86, 0], { cut: 0.02 }),
  rod('chrome', [0.045, 0.045, 0.05, 'x', 6], [SIDE + 0.06, -0.867, 0]),
  row(2, [0, 0.09, 0], rod('chrome', [0.013, 0.013, 0.02, 'z', 6], [SIDE - 0.03, -0.86, 0.07])),
  box('shade', [0.07, 0.17, 0.1], [SIDE - 0.03, -0.68, -0.09], { taper: [1, 0.8, 0], cut: 0.018 }),
  row(3, [0, 0.04, 0], box('dark', [0.08, 0.012, 0.07], [SIDE - 0.03, -0.68, -0.1], { cut: 0 })),
  tube('rubber', [[SIDE - 0.03, -0.6, -0.12], [SIDE + 0.05, -0.4, -0.09], [SIDE + 0.03, -0.1, -0.07],
    [SIDE - 0.02, 0.12, -0.06]], 0.012, { sides: 5 }),
  tube('cable', [[SIDE + 0.05, -0.8, -0.05], [SIDE + 0.085, -0.45, -0.03], [SIDE + 0.07, 0.05, -0.02]], 0.008,
    { sides: 5 }),
];

const yokePlate = (y, long) => [
  plate('steel', [[-0.23, -0.03], [-0.23, 0.05], [-0.1, long], [0.1, long], [0.23, 0.05], [0.23, -0.03], [0.1, -0.07],
    [-0.1, -0.07]], [0.05, 0.012, 'y'], [0, y, 0]),
  twin(rod('chrome', [0.012, 0.012, 0.04, 'z', 6], [0.205, y, 0.05]),
    box('seam', [0.03, 0.054, 0.02], [0.215, y, 0.04]),
    rod('seam', [0.022, 0.022, 0.056, 'y', 10], [0.06, y, 0.03])),
];

const YOKES = [
  yokePlate(0.16, 0.08), yokePlate(-0.06, 0.1),
  rod('iron', [0.05, 0.055, 0.3, 'y', 14], [0, 0.04, -0.02]),
  lathe('chrome', [[0, 0.03], [0.03, 0.026], [0.045, 0]], 'y',
    [0, 0.19, -0.02], { sides: 6 }),
  // Ignition key with a tag, and the steering stops.
  rod('brass', [0.02, 0.02, 0.02, 'y', 10], [0.09, 0.19, 0.03]), box('chrome', [0.006, 0.05, 0.03], [0.09, 0.22, 0.03]),
  box('hide', [0.05, 0.07, 0.006], [0.1, 0.165, 0.075], { turn: [0.5, 0.2, 0.3], cut: 0 }),
  twin(rod('steel', [0.016, 0.016, 0.06, 'x', 6], [0.06, -0.06, -0.08]),
    box('dark', [0.09, 0.16, 0.05], [0.09, 0.05, -0.05], { cut: 0.01 })),
];

// Half a drag bar: clamp, grip, lever and lines.
const BAR = [
  tube('chrome', [[0.0, 0, 0], [0.12, 0.004, 0], [0.24, 0.0, -0.02], [0.45, -0.02, -0.09]], 0.018, { sides: 8 }),
  box('steel', [0.05, 0.1, 0.06], [0.06, -0.04, 0], { cut: 0.012 }),
  box('chrome', [0.05, 0.03, 0.062], [0.06, 0.02, 0]),
  row(2, [0, 0, 0.036], rod('steel', [0.008, 0.008, 0.02, 'y', 6], [0.06, 0.04, 0])),
  tube('rubber', [[0.29, -0.005, -0.036], [0.36, -0.012, -0.06], [0.44, -0.019, -0.087]], 0.032, { sides: 8 }),
  ...[0.3, 0.33, 0.36, 0.39, 0.42].map((x) => collar('dark', [0.033, 0.005, 'x', 12],
    [x, -0.012, -0.055 - (x - 0.36) * 0.35],
    { turn: [0, 0.33, 0] })),
  // Blade-shaped lever with a ball end.
  plate('chrome', [[0.0, 0.012], [0.09, 0.03], [0.2, 0.012], [0.235, -0.008], [0.2, -0.008], [0.08, 0.006],
    [0, -0.012]],
    [0.014, 0.003, 'y'], [0.24, 0.0, 0.04], { turn: [0, 0.2, 0] }),
  rod('chrome', [0.016, 0.016, 0.02, 'y', 8], [0.47, 0, -0.004]),
  box('iron', [0.06, 0.05, 0.07], [0.245, -0.002, 0.012], { cut: 0.012 }),
  box('dark', [0.07, 0.045, 0.05], [0.24, 0.045, 0.02], { cut: 0.012 }),
  box('stripe', [0.05, 0.05, 0.05], [0.18, -0.002, -0.01], { cut: 0.01 }),
  rod('amber', [0.008, 0.008, 0.01, 'z', 6], [0.18, 0.006, -0.038], { glow: true }),
  tube('rubber', [[0.21, 0.0, 0.05], [0.14, 0.02, 0.12], [0.05, -0.08, 0.1]], 0.009, { sides: 5 }),
  tube('cable', [[0.2, -0.02, 0.03], [0.12, -0.02, 0.08], [0.06, -0.12, 0.06]], 0.007, { sides: 5 }),
];

const MIRROR = [
  tube('chrome', [[-0.06, -0.1, -0.01], [-0.02, -0.05, 0], [0, 0, 0.01]], 0.01, { sides: 6 }),
  lathe('stripe', [[0, 0.04], [0.05, 0.032], [0.082, 0.01], [0.086, -0.012], [0, -0.012]], 'z', [0, 0, 0],
    { sides: 18 }),
  ring('chrome', [0.084, 0.01, 'z', 20], [0, 0, -0.012]),
  lathe('glass', [[0, 0], [0.078, 0], [0.078, -0.01], [0, -0.014]], 'z', [0, 0, -0.01], { sides: 18 }),
  box('cream', [0.012, 0.06, 0.004], [0.02, 0.01, -0.025], { turn: [0, 0, -0.5], cut: 0 }),
  plate('body', [[0.06, -0.005], [-0.05, 0.05], [-0.03, 0.01], [-0.06, -0.02]], [0.012, 0.003, 'z'], [0, 0, 0.036]),
];

const snout = (w, low, high) => [[-w * 0.72, low], [w * 0.72, low], [w, low + (high - low) * 0.4],
  [w * 0.84, high - 0.028],
  [w * 0.3, high + 0.008], [-w * 0.3, high + 0.008], [-w * 0.84, high - 0.028], [-w, low + (high - low) * 0.4]];

const COWL = [
  loft('body', [[-0.24, snout(0.12, -0.13, 0.11)], [-0.12, snout(0.168, -0.17, 0.18)],
    [0.05, snout(0.176, -0.17, 0.205)],
    [0.066, snout(0.176, 0.05, 0.205)], [0.2, snout(0.142, 0.07, 0.19)], [0.32, snout(0.086, 0.09, 0.16)],
    [0.41, snout(0.026, 0.112, 0.137)]]),
  // Upper jaw: teeth hang from the snout over the lamp.
  twin(...[[0.15, 0.1], [0.137, 0.155], [0.118, 0.21], [0.092, 0.262], [0.06, 0.312]].map(([x, z], i) => (
    rod('cream', [0.02, 0.002, 0.075 - i * 0.007, 'y', 5], [x, 0.045 + i * 0.008, z])))),
  rod('cream', [0.017, 0.002, 0.05, 'y', 5], [0, 0.088, 0.355]),
  twin(tube('stripe', [[0.166, 0.078, 0.09], [0.142, 0.088, 0.19], [0.09, 0.108, 0.3], [0.03, 0.124, 0.39]], 0.009,
    { sides: 5 }),
    // Gills, nostril, rivets and a dark stripe that sweeps back.
    ...[0, 1, 2].map((i) => box('seam', [0.02, 0.13 - i * 0.012, 0.016], [0.165 - i * 0.012, 0.0, -0.07 - i * 0.045],
      { turn: [0.25, 0.1, 0], cut: 0 })),
    rod('seam', [0.011, 0.011, 0.02, 'y', 8], [0.036, 0.15, 0.345]),
    box('stripe', [0.05, 0.012, 0.25], [0.075, 0.206, 0.0], { taper: [0.8, 0.9, 0], cut: 0, turn: [0.04, 0, -0.16] }),
    row(3, [0, 0, 0.1], rod('steel', [0.008, 0.008, 0.014, 'x', 6], [0.166, 0.105, -0.05]))),
  row(3, [0, 0, 0.05], box('seam', [0.05, 0.014, 0.022], [0, 0.208, -0.03], { cut: 0 })),
  box('dark', [0.2, 0.2, 0.06], [0, -0.02, -0.24], { cut: 0.02 }),
  rod('steel', [0.03, 0.03, 0.26, 'x', 8], [0, -0.05, -0.2]),
];

const LAMP = [
  lathe('chrome', [[0, -0.15], [0.05, -0.14], [0.112, -0.05], [0.128, 0.02], [0.134, 0.04], [0.114, 0.052],
    [0.106, 0.02],
    [0, -0.02]], 'z', [0, 0, 0], { sides: 22 }),
  lathe('lamp', [[0, 0.046], [0.05, 0.042], [0.106, 0.022], [0.106, 0.0], [0, -0.01]], 'z', [0, 0, 0],
    { glow: true, sides: 20 }),
  // One upright bar: a stone guard on the bike, a slit pupil on the robot.
  box('seam', [0.022, 0.21, 0.014], [0, 0, 0.044], { cut: 0 }),
  twin(rod('steel', [0.012, 0.012, 0.02, 'z', 6], [0.092, 0.092, 0.03])),
];

/** One lid of the blackout shutter. Folded back on the bike, half closed over the robot's one eye. */
const lid = (from, to, dip) => [
  plate('stripe', [...arc(0, 0, 0.132, from, to, 10), [0, dip]], [0.03, 0.008, 'z']),
  tube('chrome', arc(0, 0, 0.134, from, to, 8).map(([x, y]) => [x, y, 0]), 0.009, { sides: 5 }),
  row(3, [0.06, 0, 0], box('steel', [0.034, 0.012, 0.036], [0, Math.sin(((from + to) * Math.PI) / 360) * 0.1, 0],
    { cut: 0.003 })),
];

// Horn grille under the lamp; the fencing mask on the robot, bib and all.
const MASK = [
  loft('iron', [[-0.12, snout(0.13, -0.14, 0.09)], [0.04, snout(0.145, -0.15, 0.09)], [0.13, snout(0.115, -0.13, 0.08)],
    [0.18, snout(0.06, -0.09, 0.05)]], [0, 0, 0], { skin: 'mesh' }),
  tube('chrome', [[-0.146, 0.06, 0.0], [-0.12, 0.07, 0.12], [0, 0.07, 0.19], [0.12, 0.07, 0.12], [0.146, 0.06, 0.0]],
    0.014),
  tube('chrome', [[-0.12, -0.13, 0.03], [-0.08, -0.12, 0.13], [0, -0.1, 0.17], [0.08, -0.12, 0.13],
    [0.12, -0.13, 0.03]],
    0.012),
  tube('chrome', [[0, 0.07, 0.19], [0, -0.02, 0.196], [0, -0.1, 0.17]], 0.01, { sides: 5 }),
  twin(tube('chrome', [[0.075, 0.07, 0.165], [0.082, -0.02, 0.165], [0.06, -0.11, 0.145]], 0.008, { sides: 5 })),
  loft('hide', [[-0.1, [[-0.13, -0.24], [0.13, -0.24], [0.14, -0.12], [-0.14, -0.12]]],
    [0.06, [[-0.11, -0.27], [0.11, -0.27], [0.13, -0.12], [-0.13, -0.12]]],
    [0.13, [[-0.05, -0.24], [0.05, -0.24], [0.07, -0.11], [-0.07, -0.11]]]]),
];

const GAUGES = [
  box('dark', [0.3, 0.1, 0.05], [0, 0, -0.03], { cut: 0.015 }),
  box('body', [0.31, 0.078, 0.012], [0, 0, 0.004], { decal: 'dials', cut: 0 }),
  box('chrome', [0.33, 0.014, 0.04], [0, 0.052, -0.012]), box('chrome', [0.33, 0.014, 0.04], [0, -0.052, -0.012]),
  twin(row(2, [0, 0.07, 0], rod('steel', [0.008, 0.008, 0.02, 'z', 6], [0.158, 0, 0])),
    box('steel', [0.03, 0.08, 0.06], [0.11, -0.05, -0.06])),
  row(3, [0.04, 0, 0], rod('amber', [0.008, 0.008, 0.01, 'z', 6], [0, 0.064, -0.006], { glow: true })),
];

const FLY_SCREEN = [
  loft('glass', [[-0.09, [[-0.15, -0.02], [0.15, -0.02], [0.13, 0.03], [0, 0.05], [-0.13, 0.03]]],
    [0.05, [[-0.13, -0.02], [0.13, -0.02], [0.11, 0.016], [0, 0.034], [-0.11, 0.016]]],
    [0.12, [[-0.05, -0.02], [0.05, -0.02], [0.04, 0.0], [0, 0.01], [-0.04, 0.0]]]]),
  tube('chrome', [[-0.15, -0.01, -0.09], [-0.09, 0.036, -0.095], [0, 0.052, -0.096], [0.09, 0.036, -0.095],
    [0.15, -0.01, -0.09]], 0.009, { sides: 6 }),
  twin(rod('steel', [0.012, 0.012, 0.02, 'y', 6], [0.1, 0.03, -0.03]),
    box('dark', [0.03, 0.05, 0.03], [0.09, -0.03, 0])),
];

/** Steering damper and stem: the robot's neck. */
const NECK = [
  rod('dark', [0.07, 0.085, 0.34, 'y', 14]), row(5, [0, 0.06, 0], collar('iron', [0.084, 0.014, 'y', 16])),
  twin(rod('chrome', [0.014, 0.014, 0.32, 'y', 8], [0.12, 0, 0.03], { turn: [0, 0, 0.16] }),
    rod('iron', [0.026, 0.026, 0.16, 'y', 10], [0.13, -0.07, 0.03], { turn: [0, 0, 0.16] }),
    tube('cable', [[0.06, -0.16, -0.08], [0.1, 0, -0.12], [0.05, 0.15, -0.08]], 0.011, { sides: 5 })),
];

/** Lays a flat letter piece over a hoop of the given radius, to be read from the left of the bike. */
function bent({ at: [x, y], size: [w, h], ...dot }, radius) {
  const a = -x / radius;
  return { ...dot, at: [-y, Math.cos(a) * radius, Math.sin(a) * radius], size: [h, 0.01, w], turn: [a, 0, 0] };
}

const FRONT_FENDER = [
  mudguard(0.475, 0.22, 48, 132, { skirt: 0.055 }),
  plate('stripe', band(0.515, 0.526, 58, 122), [0.09, 0, 'x']),
  // Bolted straight to the fork legs behind the wheel, with a grab hoop round the front lip.
  twin(box('steel', [0.05, 0.05, 0.16], [0.13, 0.34, -0.33], { turn: [-0.8, 0, 0], cut: 0.01 }),
    row(2, [0, 0.05, 0.06], rod('chrome', [0.012, 0.012, 0.02, 'x', 6], [0.16, 0.34, -0.33]))),
  tube('chrome', [[-0.12, 0.44, 0.24], [-0.122, 0.36, 0.33], [0, 0.35, 0.345], [0.122, 0.36, 0.33], [0.12, 0.44, 0.24]],
    0.011, { sides: 5 }),
  letters('body', 'EN GARDE', 0.06, [0, 0, 0]).map((dot) => bent(dot, 0.527)),
  box('chrome', [0.09, 0.05, 0.02], [0, 0.37, 0.345], { turn: [0.85, 0, 0] }),
];

const turned = (part) => hungFrom(PIVOT.map((v, i) => v - part.car.p[i]), { ...part, steers: true });

export const STEERING_PARTS = [
  { name: 'fork', mirror: true, steers: true, shape: FORK, car: { p: PIVOT, r: [RAKE, 0, 0] },
    bone: 'calf', bot: { p: [-SIDE, -0.17, 0.13] }, delay: 0.24 },
  { name: 'yokes', steers: true, shape: YOKES, car: { p: PIVOT, r: [RAKE, 0, 0] },
    bone: 'chest', bot: { p: [0, 0.36, 0.0] }, delay: 0.08 },
  turned({ name: 'bar', mirror: true, shape: BAR, car: { p: [0, 1.2, 0.63] },
    bone: 'head', bot: { p: [0.13, 0.41, -0.04], r: [0, 0.82, 0.5] }, delay: 0.12 }),
  turned({ name: 'mirror', mirror: true, shape: MIRROR, car: { p: [0.4, 1.32, 0.62] },
    bone: 'head', bot: { p: [0.17, 0.26, -0.06], r: [0, UP, 0] }, delay: 0.14 }),
  turned({ name: 'cowl', shape: COWL, car: { p: [0, 1.06, 1.0] },
    bone: 'head', bot: { p: [0, 0.32, 0.0] }, delay: 0.1 }),
  turned({ name: 'lamp', shape: LAMP, car: { p: [0, 1.0, 1.13] },
    bone: 'head', bot: { p: [0, 0.255, 0.12] }, delay: 0.1 }),
  turned({ name: 'lidTop', shape: lid(16, 164, 0.012), car: { p: [0, 1.0, 1.0] },
    bone: 'head', bot: { p: [0, 0.255, 0.18], r: [0.12, 0, 0] }, delay: 0.18 }),
  turned({ name: 'lidLow', shape: lid(194, 346, -0.032), car: { p: [0, 1.0, 1.0] },
    bone: 'head', bot: { p: [0, 0.25, 0.18], r: [-0.12, 0, 0] }, delay: 0.18 }),
  turned({ name: 'mask', shape: MASK, car: { p: [0, 0.82, 0.9] },
    bone: 'head', bot: { p: [0, 0.07, 0.03] }, delay: 0.12 }),
  turned({ name: 'flyScreen', shape: FLY_SCREEN, car: { p: [0, 1.29, 0.92] },
    bone: 'head', bot: { p: [0, 0.55, 0.04], r: [-0.25, 0, 0] }, delay: 0.16 }),
  { name: 'gauges', steers: true, shape: GAUGES, car: { p: [0, 1.27, 0.7], r: [0.8, Math.PI, 0] },
    bone: 'head', bot: { p: [0, 0.32, -0.29], r: [0, Math.PI, 0] }, delay: 0.14 },
  { name: 'neck', shape: NECK, car: { p: [0, 0.94, 0.7], r: [RAKE, 0, 0] },
    bone: 'chest', bot: { p: [0, 0.54, 0.02], r: [0.15, 0, 0] }, delay: 0.08 },
  { name: 'frontFender', steers: true, shape: FRONT_FENDER, car: { p: [0, 0.44, 1.44] },
    bone: 'chest', bot: { p: [0, 0.56, 0.18], r: [0, -UP, UP] }, delay: 0.16 },
];
