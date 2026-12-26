// The crane: mast, winch, lattice boom, pulley head and hook. On the robot it is the whole right arm.
// Boom sections lie along +Z, away from the mast or the shoulder, with +Y uppermost on the truck.
import { ram } from '../../parts/mechanics.js';
import { box, lathe, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { band, bar, coils } from '../../parts/fittings.js';
import { BALL, BOOM_TIP, ELBOW, HOOK } from './hook.js';

const UP = Math.PI / 2;
const CORNERS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

/** An open box of girders, `long` metres, narrowing from [wide, deep] `from` to `to`. */
function lattice(long, from, to, bays, thick) {
  const at = (corner, k) => {
    const [sx, sy] = CORNERS[corner % 4];
    return [(sx * (from[0] + (to[0] - from[0]) * k)) / 2, (sy * (from[1] + (to[1] - from[1]) * k)) / 2,
      (k - 0.5) * long];
  };
  return CORNERS.flatMap((_, c) => [
    bar('body', at(c, 0), at(c, 1), thick, 6),
    ...Array.from({ length: bays }, (_unused, i) => [
      bar('body', at(c + (i % 2), i / bays), at(c + 1 - (i % 2), (i + 1) / bays), thick * 0.6, 4),
      bar('shade', at(c, i / bays), at(c + 1, i / bays), thick * 0.54, 4),
    ]).flat(),
    // Gusset bolts where the bracing meets the chords.
    ...Array.from({ length: bays - 1 }, (_unused, i) => (
      box('steel', [thick * 2.4, thick * 2.4, thick * 2.2], at(c, (i + 1) / bays), { cut: 0 }))),
  ]);
}

/** A plate collar round a boom section. */
const collar = (color, w, h, z, deep = 0.09) => [
  twin(box(color, [0.05, h + 0.06, deep], [w / 2, 0, z])), box(color, [w + 0.05, 0.05, deep], [0, h / 2, z]),
  box(color, [w + 0.05, 0.05, deep], [0, -h / 2, z]),
];

const MAST = [
  lathe('steel', [[0.2, 0.1], [0.3, 0.09], [0.36, 0.05], [0.36, 0], [0, 0], [0, 0.1]], 'y', [0, 0, 0], { sides: 26 }),
  orbit(10, 'y', rod('chrome', [0.018, 0.018, 0.03, 'y', 6], [0.31, 0.09, 0])),
  // Two side frames with lightening holes, tied across and pinned at the top.
  twin(plate('body', [[-0.3, 0.08], [0.3, 0.08], [0.12, 0.5], [0.08, 0.58], [-0.08, 0.58], [-0.12, 0.5]],
    [0.07, 0.015, 'x'], [0.26, 0, 0]),
    rod('seam', [0.07, 0.07, 0.076, 'x', 16], [0.26, 0.24, 0]), band('steel', 0.07, 0.03, 'x', [0.29, 0.24, 0]),
    lathe('chrome', [[0, 0.04], [0.045, 0.035], [0.06, 0], [0, 0]], 'x', [0.295, 0.49, 0]),
    box('yellow', [0.012, 0.05, 0.3], [0.297, 0.12, 0], { cut: 0, skin: 'hazard' }),
    row(2, [0, 0, 0.4], rod('steel', [0.018, 0.018, 0.03, 'x', 6], [0.296, 0.16, 0]))),
  rod('iron', [0.06, 0.06, 0.56, 'x', 14], [0, 0.49, 0]), box('steel', [0.5, 0.08, 0.1], [0, 0.18, 0.12]),
  box('steel', [0.5, 0.08, 0.1], [0, 0.18, -0.12]),
  tube('rubber', [[0.1, 0.1, 0.2], [0.14, 0.2, 0.24], [0.1, 0.3, 0.1], [0.12, 0.4, 0.02]], 0.02),
  tube('cable', [[-0.1, 0.1, 0.2], [-0.12, 0.22, 0.2], [-0.1, 0.34, 0.08]], 0.016),
];

const WINCH = [
  // Cable wound in two layers, the top one half finished.
  rod('iron', [0.15, 0.15, 0.62, 'x', 18]),
  coils('rope', 0.236, -0.29, 0.29, 11, 0.026, 'x', [0, 0, 0], 14),
  coils('rope', 0.284, -0.29, 0.05, 6, 0.028, 'x', [0, 0, 0], 14),
  twin(lathe('body', [[0, 0.03], [0.1, 0.03], [0.12, 0.012], [0.32, 0.012], [0.335, 0.028], [0.37, 0.028],
    [0.37, -0.02], [0, -0.02]], 'x', [0.31, 0, 0], { sides: 26 }),
    orbit(6, 'x', rod('seam', [0.042, 0.042, 0.03, 'x', 10], [0.318, 0.23, 0])),
    orbit(6, 'x', box('steel', [0.03, 0.03, 0.03], [0.33, 0.085, 0], { cut: 0 }))),
  // Gearbox and motor on the outside, ratchet on the inside.
  lathe('steel', [[0, 0.16], [0.1, 0.16], [0.12, 0.14], [0.12, 0.05], [0.16, 0.04], [0.16, 0], [0, 0]], 'x',
    [-0.335, 0, 0], { sides: 20, flip: false, turn: [0, Math.PI, 0] }),
  orbit(8, 'x', box('iron', [0.08, 0.02, 0.02], [-0.42, 0.125, 0], { cut: 0 })),
  rod('chrome', [0.045, 0.045, 0.03, 'x', 8], [-0.505, 0, 0]),
  lathe('chrome', [[0, 0.05], [0.05, 0.05], [0.07, 0.03], [0.07, 0], [0, 0]], 'x', [0.335, 0, 0]),
  tube('rubber', [[-0.42, 0.1, 0.02], [-0.44, 0.2, 0.08], [-0.34, 0.27, 0.14]], 0.022),
  // Spreader bars and a line guide.
  ...[0.7, 2.4, 4.1, 5.5].map((a) => rod('steel', [0.018, 0.018, 0.64, 'x', 8], [0, Math.cos(a) * 0.345,
    Math.sin(a) * 0.345])),
];

const LOW = 1.15;
const HIGH = 1.35;

const BOOM_LOW = [
  lattice(LOW - 0.16, [0.4, 0.42], [0.5, 0.56], 4, 0.042),
  collar('shade', 0.4, 0.42, -LOW / 2 + 0.06, 0.12), collar('shade', 0.5, 0.56, LOW / 2 - 0.05, 0.1),
  // The working core inside: a ram, hoses and the hoist rope.
  box('steel', [0.13, 0.13, LOW - 0.1], [0, 0, 0], { cut: 0.03 }),
  row(5, [0, 0, 0.2], box('iron', [0.17, 0.17, 0.05])),
  ram(0, 0.13, -0.5, 0.52, 0.045),
  tube('rope', [[0.05, 0.245, -0.62], [0.05, 0.28, 0], [0.05, 0.31, 0.6]], 0.018),
  tube('rubber', [[-0.13, -0.1, -0.52], [-0.16, -0.12, 0], [-0.13, -0.08, 0.52]], 0.022),
  tube('cable', [[0.12, -0.12, -0.52], [0.14, -0.08, 0], [0.12, -0.12, 0.52]], 0.018),
  rod('iron', [0.09, 0.09, 0.5, 'x', 16], [0, 0, -LOW / 2 + 0.02]),
  twin(plate('hazard', [[-0.46, -0.04], [0.46, -0.04], [0.42, 0.04], [-0.42, 0.04]],
    [0.02, 0.004, 'x'], [0.262, -0.26, 0], { turn: [0, 0.04, 0] })),
];

const BOOM_HIGH = [
  lattice(HIGH - 0.1, [0.52, 0.6], [0.34, 0.38], 5, 0.042),
  collar('shade', 0.52, 0.6, -HIGH / 2 + 0.05, 0.1), collar('yellow', 0.35, 0.39, HIGH / 2 - 0.05, 0.13),
  // Name boards on both flanks, bolted to the girders.
  twin(plate('stripe', [[-0.52, -0.15], [0.46, -0.12], [0.46, 0.12], [-0.52, 0.15]], [0.024, 0.005, 'x'],
    [0.262, 0, -0.01], { turn: [0, -0.072, 0] }),
    box('stripe', [0.008, 0.235, 0.92], [0.277, 0, -0.03], { turn: [0, -0.072, 0], cut: 0, decal: 'gallowsName' }),
    row(2, [0, 0, 0.8], rod('steel', [0.018, 0.018, 0.02, 'x', 6], [0.277, 0.112, -0.03])),
    row(2, [0, 0, 0.8], rod('steel', [0.018, 0.018, 0.02, 'x', 6], [0.277, -0.112, -0.03]))),
  // Guide rollers and the hoist rope along the top.
  ...[-0.42, 0.05, 0.48].map((z) => rod('iron', [0.035, 0.035, 0.24, 'x', 10], [0, 0.31 - (z + 0.7) * 0.085, z])),
  tube('rope', [[0.05, 0.36, -0.72], [0.05, 0.3, 0.05], [0.04, 0.25, 0.7]], 0.018),
  tube('rubber', [[-0.2, -0.24, -0.6], [-0.18, -0.2, 0], [-0.13, -0.13, 0.62]], 0.022),
];

/** The sliding inner stage. It creeps out of the lattice when the hook is loose. */
const BOOM_INNER = [
  box('steel', [0.17, 0.17, 1.2], [0, 0, 0], { cut: 0.025 }),
  row(7, [0, 0, 0.16], rod('seam', [0.036, 0.036, 0.176, 'x', 8])),
  row(7, [0, 0, 0.16], rod('seam', [0.036, 0.036, 0.176, 'y', 8])),
  box('hazard', [0.178, 0.178, 0.16], [0, 0, 0.44], { cut: 0.02 }),
  box('iron', [0.22, 0.22, 0.07], [0, 0, 0.57]), twin(row(2, [0, 0.12, 0], rod('chrome', [0.014, 0.014, 0.02, 'x', 6],
    [0.112, 0, 0.57]))),
];

/** One hydraulic lifting ram, with an eye at each end. */
const LIFT_RAM = [
  ram(0, 0, -0.5, 0.5, 0.07), rod('steel', [0.07, 0.07, 0.06, 'x', 10], [0, 0, -0.53]),
  rod('chrome', [0.062, 0.062, 0.06, 'x', 10], [0, 0, 0.53]),
  rod('iron', [0.035, 0.035, 0.12, 'x', 10], [0, 0, -0.53]),
  rod('iron', [0.032, 0.032, 0.12, 'x', 10], [0, 0, 0.53]),
  box('hazard', [0.145, 0.145, 0.1], [0, 0, -0.34], { cut: 0.03 }),
  tube('rubber', [[0.07, 0.03, -0.4], [0.11, 0.05, -0.2], [0.07, 0.03, 0.0]], 0.016),
  band('brass', 0.07, 0.03, 'z', [0, 0, -0.22]),
];

const TILT = 0.8; // how steeply the boom stands on the truck
const FOOT = [0, 1.51, -1.13];
const upBoom = (far, x = 0) => [x, FOOT[1] + Math.sin(TILT) * far, FOOT[2] - Math.cos(TILT) * far];
const below = (drop) => { // hanging straight down from the end of the boom
  const [x, y, z] = upBoom(LOW + HIGH);
  return [x, y - drop, z];
};
const ALONG = [TILT, Math.PI, 0];
const DOWN = [UP, 0, 0];
const TURNED = [0, 0.8, 0]; // the hand hook faces across his body, so its shape reads from the front
const OUT = 0.42; // how far the boom creeps out for a throw

export const CRANE_PARTS = [
  { name: 'mast', shape: MAST, car: { p: [0, 1.02, -1.13] },
    bone: 'chest', bot: { p: [-0.8, 0.3, -0.05], r: [0, 0, UP] }, delay: 0.06 },
  { name: 'winch', shape: WINCH, car: { p: [0, 1.43, -0.67] },
    bone: 'upperArmR', bot: { p: [-0.06, 0.04, 0] }, delay: 0.08 },
  { name: 'boomLow', shape: BOOM_LOW, car: { p: upBoom(LOW / 2), r: ALONG },
    bone: 'upperArmR', bot: { p: [0, -LOW / 2 - 0.02, 0], r: DOWN }, delay: 0.1 },
  { name: 'elbowSheave', shape: ELBOW, car: { p: upBoom(LOW), r: ALONG },
    bone: 'foreArmR', bot: { p: [0, 0, 0], r: DOWN }, delay: 0.12 },
  { name: 'boomHigh', shape: BOOM_HIGH, car: { p: upBoom(LOW + HIGH / 2), r: ALONG },
    bone: 'foreArmR', bot: { p: [0, -HIGH / 2 + 0.03, 0], r: DOWN }, delay: 0.14 },
  { name: 'boomInner', shape: BOOM_INNER, car: { p: upBoom(LOW + HIGH - 0.5), r: ALONG },
    bone: 'foreArmR', bot: { p: [0, -0.62, 0], r: DOWN }, gear: { p: [0, -0.62 - OUT, 0], r: DOWN }, delay: 0.14 },
  ...[1, -1].map((side) => ({ name: `liftRam${side > 0 ? 'L' : 'R'}`, shape: LIFT_RAM,
    car: { p: [0.32 * side, 1.62, -1.58], r: [1.22, Math.PI, 0] },
    bone: 'upperArmR', bot: { p: [0.32 * side, -0.62, 0.04], r: DOWN }, delay: 0.12 })),
  { name: 'boomTip', shape: BOOM_TIP, car: { p: below(0.34), r: DOWN },
    bone: 'handR', bot: { p: [0, 0, 0], r: DOWN }, gear: { p: [0, -OUT, 0], r: DOWN }, delay: 0.16 },
  { name: 'ball', shape: BALL, car: { p: below(0.34) },
    bone: 'handR', bot: { p: [0, 0, 0] }, gear: { p: [0, -OUT, 0] }, delay: 0.17 },
  { name: 'hook', shape: HOOK, flies: true, sway: 0.45, loose: true,
    car: { p: below(0.86) },
    bone: 'handR', bot: { p: [0, -0.52, 0], r: TURNED }, gear: { p: [0, -0.52 - OUT, 0], r: TURNED }, delay: 0.18 },
];
