// The parts of him that are older than the engine: a crest, a neck guard, and plates laced one over the other wherever
// something might otherwise be hit. He did not earn them. He overtook somebody who had.
import { box, lathe, plate, rod, row, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** One plate of many, facing forward: a dark back, a red front with its corners off, and two rows of yellow cord. */
const lame = (w, h, y, z, lean, main) => {
  const at = [0, y, z];
  const turn = [lean, 0, 0];
  const cords = Math.max(2, Math.round(w / 0.11));
  return [
    plate('tar', [[-w * 0.5, h * 0.5], [w * 0.5, h * 0.5], [w * 0.56, -h * 0.36], [w * 0.5, -h * 0.56],
      [-w * 0.5, -h * 0.56], [-w * 0.56, -h * 0.36]], [0.03, 0.006, 'z'], at, { turn }),
    plate(main, [[-w * 0.46, h * 0.4], [w * 0.46, h * 0.4], [w * 0.52, -h * 0.34], [w * 0.46, -h * 0.5],
      [-w * 0.46, -h * 0.5], [-w * 0.52, -h * 0.34]], [0.02, 0.006, 'z'], [0, y, z + 0.016], { turn }),
    row(cords, [(w * 0.84) / cords, 0, 0], box('spring', [0.022, h * 0.42, 0.012],
      [0, y + h * 0.24, z + 0.03], { turn, cut: 0 })),
  ];
};

/** `count` of them, each a little wider and standing a little further out than the one above. */
const laced = ({ count, w, grow, h, flare, lean }) => Array.from({ length: count }, (_, i) => lame(
  w + grow * i, h * 1.2, -h * i, flare * i, lean, i === count - 1 ? 'body' : 'shade'));

const SODE = [
  laced({ count: 5, w: 0.46, grow: 0.022, h: 0.115, flare: 0.016, lean: -0.14 }),
  box('gun', [0.44, 0.06, 0.05], [0, 0.085, -0.015], { cut: 0.012 }),
  row(3, [0.16, 0, 0], rod('chrome', [0.018, 0.018, 0.03, 'z', 8], [0, 0.085, 0.02])),
  rod('gun', [0.03, 0.03, 0.14, 'z', 8], [0, 0.02, -0.08]),
];

const SKIRT = [
  laced({ count: 4, w: 0.28, grow: 0.03, h: 0.145, flare: 0.034, lean: -0.2 }),
  rod('gun', [0.026, 0.026, 0.27, 'x', 8], [0, 0.08, -0.01]),
];

const HIP = [
  laced({ count: 4, w: 0.32, grow: 0.036, h: 0.15, flare: 0.05, lean: -0.24 }),
  rod('gun', [0.026, 0.026, 0.3, 'x', 8], [0, 0.085, -0.01]),
];

/** Two blades off the brow. The left one is longer, because it won. */
const horn = (k, side) => plate('chrome', [[0.015, 0], [0.06, -0.02], [0.17, 0.1], [0.25, 0.26], [0.27, 0.46],
  [0.19, 0.3], [0.1, 0.17], [0.02, 0.07]].map(([x, y]) => [x * k * side, y * k]), [0.022, 0.008, 'z'], [0, 0.17, 0.215],
{ turn: [-0.28, 0, 0] });

const NECK_ROWS = [[0.225, -0.05, 0.13, 'shade'], [0.262, -0.105, 0.15, 'tar'], [0.3, -0.16, 0.172, 'shade'],
  [0.336, -0.212, 0.19, 'body']];

/** Goes on top of the helmet, and everywhere with it. */
export const KABUTO = [
  horn(1.12, 1), horn(0.86, -1),
  lathe('shade', [[0, 0.03], [0.04, 0.026], [0.062, 0], [0, 0]], 'z', [0, 0.18, 0.222], { turn: [-0.28, 0, 0],
    sides: 14 }),
  lathe('spring', [[0, 0.04], [0.022, 0.036], [0.026, 0.02], [0, 0.02]], 'z', [0, 0.18, 0.222], { turn: [-0.28, 0, 0],
    sides: 10 }),
  // A peak over the eyes, and rows of plates from ear to ear round the back.
  plate('shade', [[-0.215, 0], [0.215, 0], [0.17, 0.1], [0.06, 0.15], [-0.06, 0.15], [-0.17, 0.1]], [0.02, 0.006, 'y'],
    [0, 0.115, 0.13], { turn: [0.3, 0, 0] }),
  ...NECK_ROWS.flatMap(([r, y, w, color]) => [75, 108, 144, 180, 216, 252, 285].map((deg) => (
    { ...box(color, [w, 0.075, 0.018], [0, y, r], { turn: [-0.62, 0, 0], cut: 0.004 }),
      spin: ['y', (deg * Math.PI) / 180] }))),
  // The first row turns back at the temples, to show whose side he is on.
  twin(plate('body', [[0, -0.07], [0.13, -0.03], [0.16, 0.08], [0.02, 0.07]], [0.02, 0.006, 'z'], [0.21, -0.03, 0.09],
    { turn: [0, -0.5, 0] }),
  box('shade', [0.05, 0.05, 0.012], [0.28, 0, 0.145], { turn: [0, -0.5, 0.8], cut: 0 })),
];

export const ARMOR_PARTS = [
  { name: 'sode', mirror: true, shape: SODE, car: { p: [0.66, 0.66, 0.34], r: [0, UP, 0] },
    bone: 'upperArm', bot: { p: [0.42, -0.42, 0], r: [0, UP, 0] }, delay: 0.14 },
  { name: 'skirt', mirror: true, shape: SKIRT, car: { p: [0.15, 0.68, -2.0], r: [0, Math.PI, 0] },
    bone: 'pelvis', bot: { p: [0.15, 0.0, 0.3], r: [0, 0.14, 0] }, delay: 0.16, sway: 0.5 },
  { name: 'hip', mirror: true, shape: HIP, car: { p: [0.5, 0.74, -0.5], r: [0, UP, 0] },
    bone: 'pelvis', bot: { p: [0.5, 0.04, 0.05], r: [0, 1.35, 0] }, delay: 0.18, sway: 0.4 },
];
