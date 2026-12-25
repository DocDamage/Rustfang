// Everything long: rear roof, side coachwork, curtains and the rails they hang on. Same format as nose.js.
// Strips are modelled from their head at z = 0 down to the hem, with the outside facing -Y. On the car they run
// front to back; on the robot they hang as a cloak; with the wings out they fan from a folding arm.
import { box, lathe, loft, rod, row, shifted, tube, twin } from '../../parts/pieces.js';
import { aim, hang, span } from './place.js';
import { curtainRings, dag, drape, patch, pianoHinge } from './shapes.js';

const LONG = 2.36;
const ON_ROOF = [Math.PI, 0, 0];
const ON_SIDE = aim([0, 0, -1], [-1, 0, 0]);
const SIGN = [Math.PI / 2, 0, Math.PI / 2]; // turns a flat picture to read correctly along the car's flank

const length = (section) => loft('body', [[0.0, section], [LONG, section]]);
const hinges = (wide, y) => [0.8, 1.6].flatMap((z) => pianoHinge(wide, z, y));

/** Ragged cloth sewn inside a strip and wider than it. It fills the gaps between the feathers of the wing. */
const lining = (x, y, top, hem, long = 2.0) => shifted([x, y, 0], ...drape('plum',
  { top, hem, long, folds: 4, deep: 0.018, torn: [0.3, 0.46, 0.24] }).flat(2));

const ROOF_INNER = [
  length([[-0.175, -0.052], [0.0, -0.048], [0.175, -0.034], [0.175, 0.012], [-0.175, 0.012]]),
  lining(0.08, 0.045, 0.32, 0.6),
  hinges(0.33, -0.05),
  box('chrome', [0.02, 0.022, 2.32], [-0.165, -0.056, 1.17], { cut: 0.005 }),
  ...[0.4, 1.2, 1.98].map((z) => box('body', [0.27, 0.01, 0.6], [0.0, -0.05, z],
    { decal: 'pallbearerPanel', cut: 0, turn: [0, 0, 0.04] })),
  row(3, [0, 0, 0.8], box('shade', [0.05, 0.02, 0.3], [0.0, -0.058, 1.2], { cut: 0.006 })),
  row(3, [0, 0, 0.8], box('shade', [0.17, 0.02, 0.05], [0.0, -0.058, 1.13], { cut: 0.006 })),
  dag('black', -0.09, 0.17, LONG, 0.2, -0.02), dag('body', 0.09, 0.17, LONG, 0.27, -0.015),
];

const ROOF_OUTER = [
  length([[-0.17, -0.034], [0.02, -0.008], [0.13, 0.05], [0.18, 0.12], [0.18, 0.16], [0.145, 0.16], [0.1, 0.09],
    [-0.17, 0.012]]),
  lining(-0.17, 0.05, 0.3, 0.46),
  hinges(0.2, -0.022), tube('chrome', [[0.186, 0.15, 0], [0.186, 0.15, 1.2], [0.186, 0.15, LONG]], 0.017, { sides: 6 }),
  box('black', [0.014, 0.012, 2.3], [-0.12, -0.03, 1.18], { cut: 0 }),
  row(12, [0, 0, 0.19], rod('steel', [0.012, 0.012, 0.02, 'y', 6], [0.07, 0.0, 1.17])),
  row(3, [0, 0, 0.8], box('body', [0.16, 0.01, 0.62], [-0.04, -0.026, 1.18],
    { decal: 'pallbearerPanel', cut: 0, turn: [0, 0, 0.13] })),
  dag('body', -0.08, 0.17, LONG, 0.28, -0.0), dag('black', 0.08, 0.15, LONG, 0.2, 0.06),
];

/** Carved drapery slung between two tassels. */
const swag = (z) => [
  ...[0, 0.034].map((drop, i) => tube(i ? 'shade' : 'body',
    [[0.0, -0.05, z], [0.055 + drop, -0.062, z + 0.13],
    [0.075 + drop * 1.5, -0.066, z + 0.26], [0.055 + drop, -0.062, z + 0.39], [0.0, -0.05, z + 0.52]],
    0.024 - i * 0.004,
  { sides: 4 })),
  lathe('brass', [[0, 0.0], [0.024, 0.01], [0.03, 0.04], [0.016, 0.055], [0.034, 0.15], [0, 0.15]], 'x',
    [0.02, -0.06, z],
    { sides: 7 }),
];

const CANT = [
  length([[-0.08, -0.03], [-0.05, -0.05], [0.05, -0.04], [0.08, -0.03], [0.08, 0.02], [-0.08, 0.02]]),
  [0.12, 0.66, 1.2, 1.74].map(swag),
  box('black', [0.02, 0.012, 2.34], [-0.045, -0.052, 1.18], { cut: 0 }),
  row(5, [0, 0, 0.52], lathe('chrome', [[0, 0.02], [0.02, 0.012], [0.024, 0], [0, 0]], 'y', [-0.02, -0.046, 1.18],
    { sides: 8, turn: [Math.PI, 0, 0] })),
  lining(0.09, 0.05, 0.18, 0.38, 2.1), hinges(0.15, 0.036),
  dag('body', 0, 0.16, LONG, 0.24, -0.015),
];

const BELT = [
  length([[-0.13, -0.02], [-0.11, -0.05], [-0.07, -0.032], [0.13, -0.03], [0.13, 0.015], [-0.13, 0.015]]),
  box('body', [1.04, 0.13, 0.012], [0.02, -0.032, 0.55], { decal: 'pallbearerScript', turn: SIGN, cut: 0 }),
  box('chrome', [0.022, 0.02, 2.34], [-0.112, -0.052, 1.18], { cut: 0.006 }),
  box('black', [0.012, 0.012, 2.34], [-0.085, -0.036, 1.18], { cut: 0 }),
  box('black', [0.012, 0.012, 2.34], [0.12, -0.034, 1.18], { cut: 0 }),
  lining(0.07, 0.05, 0.26, 0.46), hinges(0.24, 0.034),
  row(8, [0, 0, 0.3], rod('steel', [0.012, 0.012, 0.02, 'y', 6], [0.1, -0.034, 1.2])),
  dag('body', -0.065, 0.12, LONG, 0.2, -0.008), dag('black', 0.065, 0.12, LONG, 0.13, -0.005),
];

const SILL = [
  length([[-0.12, -0.03], [0.09, -0.03], [0.12, -0.012], [0.12, 0.015], [-0.12, 0.015]]),
  box('body', [0.84, 0.17, 0.012], [-0.005, -0.03, 0.47], { decal: 'pallbearerFiligree', turn: SIGN, cut: 0 }),
  box('shade', [0.03, 0.03, 2.3], [0.1, -0.026, 1.16]), box('chrome', [0.016, 0.018, 2.34], [-0.112, -0.034, 1.18]),
  row(9, [0, 0, 0.055], box('seam', [0.14, 0.01, 0.028], [0, -0.031, 1.62], { cut: 0 })),
  row(9, [0, 0, 0.055], box('body', [0.14, 0.014, 0.04], [0, -0.04, 1.6], { turn: [-0.5, 0, 0], cut: 0 })),
  lining(-0.05, 0.05, 0.24, 0.42), hinges(0.22, 0.034),
  row(7, [0, 0, 0.32], rod('steel', [0.013, 0.013, 0.02, 'y', 6], [0.07, -0.032, 1.2])),
  dag('black', -0.06, 0.11, LONG, 0.14, -0.006), dag('body', 0.06, 0.12, LONG, 0.2, -0.004),
];

const CURTAIN = [
  drape('plum', { top: 0.3, hem: 0.5, long: 1.95, folds: 5, torn: [0.34, 0.2, 0.42, 0.28] }),
  curtainRings(0.28, 4), box('grape', [0.31, 0.05, 0.05], [0, 0, 0.03], { cut: 0.012 }),
  patch('rose', 0.14, 0.17, [0.07, -0.036, 1.3], 0.2),
  tube('brass', [[-0.19, -0.05, 0.95], [0, -0.075, 0.98], [0.19, -0.05, 0.93]], 0.012, { sides: 5 }),
  lathe('brass', [[0, 0], [0.02, 0.01], [0.026, 0.04], [0.014, 0.055], [0.034, 0.16], [0, 0.16]], 'z',
    [0.0, -0.085, 0.98], { sides: 8 }),
];

const BLIND = [
  drape('grape', { top: 0.32, hem: 0.5, long: 1.95, folds: 6, torn: [0.22, 0.44, 0.26, 0.36, 0.18] }),
  curtainRings(0.3, 4), box('plum', [0.33, 0.045, 0.045], [0, 0, 0.03], { cut: 0.012 }),
  patch('satin', 0.13, 0.13, [-0.1, -0.046, 1.0], -0.25),
];

const PALL = [
  drape('plum', { top: 0.34, hem: 0.52, long: 1.9, folds: 4, deep: 0.036, torn: [0.4, 0.24, 0.32] }),
  box('cream', [0.05, 0.014, 0.5], [0, -0.045, 0.75], { cut: 0 }),
  box('cream', [0.24, 0.014, 0.05], [0, -0.045, 0.64], { cut: 0 }),
  twin(tube('brass', [[0.17, -0.03, 0.04], [0.21, -0.03, 0.95], [0.26, -0.03, 1.88]], 0.011, { sides: 4 })),
  row(9, [0.052, 0, 0], box('brass', [0.012, 0.012, 0.1], [0, -0.035, 1.9], { cut: 0 })),
];

const spear = (z, way) => lathe('brass', [[0, 0.17], [0.012, 0.12], [0.034, 0.06], [0.012, 0.02], [0.03, 0],
  [0, -0.02]], 'z', [0, 0, z], { sides: 8, turn: way < 0 ? [Math.PI, 0, 0] : [0, 0, 0] });

const rail = (thick) => [
  rod('brass', [thick, thick, 2.1, 'z', 8]), spear(1.05, 1), spear(-1.05, -1),
  row(3, [0, 0, 0.7], rod('iron', [thick * 1.5, thick * 1.5, 0.07, 'z', 10])),
  row(3, [0, 0, 0.7], box('iron', [0.05, 0.08, 0.04], [0, 0.03, 0], { cut: 0 })),
  row(4, [0, 0, 0.48], rod('chrome', [thick * 1.3, thick * 1.3, 0.024, 'z', 8], [0, 0, 0.06])),
];

const RAD = Math.PI / 180;

const WING = 0.26; // the wing leans toward his belly, so it lies level when he flies face down
const BACK = [0, -Math.sin(WING), -Math.cos(WING)];
const DROOP = 0.14; // speed lifts the feathers by about this much more

/** One feather of a wing, `degrees` out from straight down. `layer` 1 lies on top of layer 0. */
function feather(x, y, degrees, layer = 0) {
  const [out, down] = [Math.sin(degrees * RAD), Math.cos(degrees * RAD)];
  return { bone: 'chest', p: [x, y, -0.62 - x * 0.03 - layer * 0.075],
    r: aim([out, -down * Math.cos(WING) - BACK[1] * DROOP, down * Math.sin(WING) - BACK[2] * DROOP],
      [0, -BACK[1], -BACK[2]]) };
}

// Every strip swings by the same amount so the wing stays one sheet at speed.
const strip = (name, shape, car, bot, gear, delay) => (
  { name, mirror: true, shape, car, bone: 'chest', bot, gear, sway: 0.3, delay });

const STOOP = 0.42; // straightens the fall of the cloth against his bent back

export const CLOAK_PARTS = [
  strip('roofInner', ROOF_INNER, { p: [0.175, 1.71, 0], r: ON_ROOF }, hang([0.45, 0.28, -0.4], 0.12, 0.05, STOOP),
    feather(1.82, 1.27, 57), 0.1),
  strip('roofOuter', ROOF_OUTER, { p: [0.52, 1.71, 0], r: ON_ROOF }, hang([0.74, 0.3, -0.33], 0.6, 0.12, STOOP),
    feather(1.66, 1.24, 44, 1), 0.12),
  strip('cant', CANT, { p: [0.7, 1.55, 0], r: ON_SIDE }, hang([0.9, 0.24, -0.14], 1.15, 0.12, STOOP),
    feather(1.96, 1.29, 69, 1), 0.14),
  strip('belt', BELT, { p: [0.7, 0.87, 0], r: ON_SIDE }, hang([0.84, -0.12, 0.05], 1.6, 0.1, STOOP),
    feather(1.28, 1.0, 20, 1), 0.16),
  strip('sill', SILL, { p: [0.7, 0.62, 0], r: ON_SIDE }, hang([0.7, -0.2, 0.2], 2.2, 0.08, STOOP),
    feather(0.76, 0.5, 5, 1), 0.18),
  strip('curtain', CURTAIN, { p: [0.41, 1.5, -0.1], r: aim([0, 0, -1], [0.3, 0.95, 0]) },
    hang([0.32, -0.3, -0.36], 0.14, 0.05, STOOP), feather(1.46, 1.16, 31), 0.15),
  strip('blind', BLIND, { p: [0.63, 0.78, -0.1], r: ON_SIDE }, hang([0.76, -0.2, -0.16], 0.95, 0.12, STOOP),
    feather(1.04, 0.76, 12), 0.17),
  strip('pall', PALL, { p: [0.4, 0.88, -0.3], r: aim([0, 0, -1], [-0.2, -0.98, 0]) },
    hang([0.66, -0.3, 0.08], 1.75, 0.08, STOOP), feather(0.52, 0.28, 0), 0.19),
  { name: 'curtainRail', mirror: true, shape: rail(0.026), car: { p: [0.64, 1.51, -1.14] },
    bone: 'chest', bot: span([0.56, -1.3, -0.4], [1.0, 0.8, -0.84], [0, 0, -1]),
    gear: { bone: 'chest', ...span([1.36, 1.2, -0.7], [3.45, 1.4, -0.7], [0, 0, -1]) }, delay: 0.13 },
  { name: 'sillRail', mirror: true, shape: rail(0.022), car: { p: [0.6, 1.02, -1.14] },
    bone: 'chest', bot: span([0.7, -1.4, -0.24], [1.14, 0.6, -0.7], [0, 0, -1]),
    gear: { bone: 'chest', ...span([1.4, 1.2, -0.74], [3.05, -0.1, -0.5], [0, 0, -1]) }, delay: 0.16 },
];
