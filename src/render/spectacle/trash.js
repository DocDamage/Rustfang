// What a city throws away. Each is about a metre, and most of it is still sticky.
import { arc, box, lathe, orbit, plate, ring, rod, row, scaled, tube, twin } from '../../parts/pieces.js';

const bag = [
  lathe('dark', [[0.04, -0.46], [0.36, -0.4], [0.47, -0.12], [0.4, 0.2], [0.16, 0.4], [0.06, 0.46]], 'y', [0, 0, 0],
    { sides: 9 }),
  lathe('dark', [[0.06, 0.44], [0.2, 0.62], [0.14, 0.6], [0.03, 0.44]], 'y', [0, 0, 0], { sides: 7 }),
  ring('yellow', [0.07, 0.025, 'y', 10], [0, 0.44, 0]), box('iron', [0.3, 0.22, 0.2], [0.2, -0.08, 0.24],
    { turn: [0.4, 0.3, 0.6], cut: 0.04 }), box('dark', [0.3, 0.34, 0.3], [-0.24, -0.1, -0.2],
      { turn: [0.5, 0.2, 0.1] }),
];

const toilet = [
  lathe('white', [[0.16, -0.5], [0.2, -0.46], [0.15, -0.16], [0.34, 0.06], [0.36, 0.12], [0.24, 0.12], [0.1, -0.1]],
    'y', [0, 0, 0.12]),
  box('white', [0.56, 0.5, 0.24], [0, 0.34, -0.3], { cut: 0.05 }), box('white', [0.62, 0.08, 0.3], [0, 0.62, -0.3],
    { cut: 0.03 }),
  ring('wood', [0.28, 0.05, 'y', 18], [0, 0.15, 0.12]), rod('steel', [0.03, 0.03, 0.12, 'x', 8], [0.3, 0.46, -0.24]),
  lathe('wood', [[0, 0.02], [0.32, 0.02], [0.33, -0.02], [0, -0.02]], 'z', [0, 0.46, -0.14]),
];

const bin = [
  lathe('iron', [[0, -0.5], [0.3, -0.5], [0.38, 0.4], [0.42, 0.42], [0.34, 0.42], [0.28, -0.4]], 'y'),
  ...[-0.3, -0.06, 0.2].map((y) => ring('steel', [0.33 + (y + 0.3) * 0.06, 0.018, 'y', 18], [0, y, 0])),
  ...twin(tube('steel', [[0.36, 0.2, -0.12], [0.5, 0.14, 0], [0.36, 0.2, 0.12]], 0.025)),
  lathe('steel', [[0, 0.16], [0.3, 0.1], [0.46, 0], [0.44, -0.03]], 'y', [0.1, 0.5, 0.06], { turn: [0.2, 0, -0.3] }),
  tube('steel', [[-0.04, 0.62, 0], [0.06, 0.74, 0.02], [0.18, 0.66, 0.04]], 0.025),
];

const fish = [
  plate('glass', [...arc(0, 0, 0.12, 0.6, -0.6), ...[[-0.5, 0]]], [0.02, 0, 'x'], [0, 0, 0]),
  row(5, [0, 0, 0.13], rod('bone', [0.012, 0.02, 0.34, 'y', 5])), rod('bone', [0.03, 0.03, 0.9, 'z', 6]),
  lathe('bone', [[0.02, 0.32], [0.14, 0.2], [0.18, 0], [0.06, -0.08]], 'z', [0, 0, 0.5]),
  ...twin(ring('dark', [0.045, 0.02, 'x', 10], [0.13, 0.05, 0.56])),
  plate('bone', [[-0.2, 0], [0.12, 0.26], [0, 0], [0.12, -0.26]], [0.03, 0, 'x'], [0, 0, -0.5]),
];

const boot = [
  box('wood', [0.3, 0.2, 0.74], [0, -0.3, 0.12], { cut: 0.08 }), box('dark', [0.33, 0.07, 0.8], [0, -0.42, 0.12]),
  rod('wood', [0.16, 0.18, 0.6, 'y', 12], [0, 0.04, -0.12]), ring('cream', [0.17, 0.035, 'y', 14], [0, 0.34, -0.12]),
  row(3, [0, 0.13, 0], rod('cream', [0.015, 0.015, 0.22, 'x', 5], [0, 0.02, 0.06])),
];

export const hubcap = (hue) => [
  lathe(hue, [[0.03, 0.16], [0.18, 0.12], [0.2, 0.05], [0.42, 0.07], [0.5, 0], [0.48, -0.03], [0, -0.02]], 'z',
    [0, 0, 0], { sides: 24 }),
  ring('steel', [0.46, 0.03, 'z', 24]), orbit(7, 'z', box('steel', [0.09, 0.24, 0.05], [0, 0.3, 0.07], { cut: 0.02 })),
  rod('steel', [0.07, 0.09, 0.1, 'z', 10], [0, 0, 0.17]),
];

const ITEMS = { bag, toilet, bin, fish: scaled(1.3, fish), boot: scaled(1.3, boot) };
export const TRASH = Object.keys(ITEMS);
export const TRASH_MODELS = Object.fromEntries(TRASH.map((name) => [name, { count: 24, pieces: ITEMS[name] }]));

/** Points spread evenly over a ball, each with a direction to face. */
const around = (count, make) => Array.from({ length: count }, (_, i) => {
  const y = 1 - (2 * i + 1) / count;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.4;
  return make([Math.sin(a) * r, y, Math.cos(a) * r], i, a);
}).flat();

const HUES = ['dark', 'iron', 'sack', 'dark', 'lime', 'wood', 'steel', 'tyre', 'brick'];

/** A metre and a half of everything, held together by what was in the drains. */
export const TRASH_BALL = [
  lathe('sack', [[0.02, -1.2], [0.7, -1.02], [1.1, -0.5], [1.22, 0], [1.1, 0.5], [0.7, 1.02], [0.02, 1.2]], 'y'),
  around(44, ([x, y, z], i, a) => box(HUES[i % HUES.length], [0.5 + (i % 3) * 0.14, 0.42, 0.6 + (i % 4) * 0.12],
    [x * 1.2, y * 1.2, z * 1.2], { turn: [y * 1.4 + i, a, i * 0.7], cut: 0.08 })),
  around(9, ([x, y, z], i, a) => ring('tyre', [0.36, 0.13, i % 2 ? 'x' : 'y', 16], [x * 1.42, y * 1.42, z * 1.42],
    { turn: [y, a, 0] })),
  around(14, ([x, y, z], i, a) => rod(i % 2 ? 'steel' : 'iron', [0.04, 0.04, 1.1, 'z', 6], [x * 1.5, y * 1.5, z * 1.5],
    { turn: [-y * 1.3 + 0.4, a, 0] })),
  box('white', [0.5, 0.46, 0.5], [0.3, 1.0, 1.0], { turn: [0.6, 0.4, 0.5], cut: 0.1 }),
  box('blue', [0.9, 0.5, 0.06], [-0.9, 0.5, 1.02], { turn: [-0.4, -0.7, 0.3] }),
  box('yellow', [0.8, 0.5, 0.05], [1.1, -0.4, 0.86], { turn: [0.3, 0.9, 0.2] }),
];
