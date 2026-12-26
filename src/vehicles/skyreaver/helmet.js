// The head under the canopy, the crest above it, and the polearm he carries where another craft has a bomb.
import { band, coils } from '../../parts/fittings.js';
import { arch } from '../../parts/curves.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { lame, vane } from './shapes.js';

const UP = Math.PI / 2;

const NECK = [
  rod('night', [0.11, 0.14, 0.34, 'y', 12]), coils('iron', 0.14, -0.15, 0.15, 5, 0.02, 'y', [0, 0, 0], 12),
  twin(rod('chrome', [0.02, 0.02, 0.32, 'y', 7], [0.14, 0, 0.05], { turn: [0, 0, 0.12] })),
  box('cord', [0.22, 0.07, 0.05], [0, 0.0, 0.13], { cut: 0.012 }),
];

const BOWL = [
  loft('shade', [[-0.28, 0.16, 0.12], [-0.16, 0.24, 0.24], [0.02, 0.26, 0.29], [0.16, 0.24, 0.25], [0.24, 0.19, 0.15]]
    .map(([z, w, high]) => [z, arch(w, -0.14, high, 4, 0.7)])),
  // Ridges, one for every general he has served under and outlived.
  ...[-0.62, -0.31, 0, 0.31, 0.62].map((a) => tube('body', [[Math.sin(a) * 0.2, Math.cos(a) * 0.12 + 0.02, -0.27],
    [Math.sin(a) * 0.29, Math.cos(a) * 0.28 + 0.01, -0.1], [Math.sin(a) * 0.29, Math.cos(a) * 0.3, 0.06],
    [Math.sin(a) * 0.22, Math.cos(a) * 0.2 + 0.02, 0.23]], 0.014, { sides: 4 })),
  lathe('edge', [[0, 0.05], [0.04, 0.045], [0.07, 0], [0, 0]], 'y', [0, 0.29, -0.01], { sides: 10 }),
  // Menpo: red, as his kind always are, and not amused.
  loft('warn', [[0.1, [[-0.2, -0.24], [0.2, -0.24], [0.23, 0.02], [-0.23, 0.02]]],
    [0.27, [[-0.09, -0.26], [0.09, -0.26], [0.17, 0.0], [-0.17, 0.0]]]]),
  twin(box('seam', [0.1, 0.02, 0.02], [0.08, -0.19, 0.27], { turn: [0, 0.4, 0.35], cut: 0 }),
    tube('edge', [[0.03, -0.14, 0.29], [0.11, -0.13, 0.27], [0.19, -0.2, 0.2]], 0.014, { sides: 4 }),
    lathe('steel', [[0, 0.06], [0.05, 0.05], [0.08, 0], [0, 0]], 'x', [0.25, 0.0, 0.0], { sides: 12 }),
    // Turned-back flaps, so that he may hear himself better.
    plate('body', [[0.12, -0.1], [0.14, 0.1], [-0.02, 0.16], [-0.06, -0.06]], [0.03, 0.008, 'x'], [0.27, 0.02, 0.08],
      { turn: [0, 0.5, 0] })),
];

const EYES = [twin(box('plasma', [0.13, 0.036, 0.02], [0.085, 0, 0], { glow: true, turn: [0, 0.35, 0.3], cut: 0 }))];

/** Neck guard: five lames that are the armoured seat back when he is sitting on it. */
const SHIKORO = [
  ...[0, 1, 2, 3].map((i) => lame(i % 2 ? 'body' : 'shade', 0.24 + i * 0.03, i * 0.085, i * 0.085 + 0.1, 0,
    0.1 + i * 0.012)),
  ...[0, 1, 2].map((i) => row(5, [0.075, 0, 0], box('cord', [0.02, 0.02, 0.05],
    [0, -0.117 - i * 0.013, i * 0.085 + 0.09],
    { cut: 0 }))),
  lame('warn', 0.34, 0.345, 0.375, -0.002, 0.155),
];

/** Tail fins in the air; on a helmet, the largest opinion of itself in the city. */
const FIN = [
  vane([[0.34, 0], [-0.06, 0.66], [-0.24, 0.72], [-0.2, 0.3], [-0.3, 0]], [[0.34, 0], [-0.06, 0.66], [-0.24, 0.72]],
    0.036,
    'x'),
  plate('shade', [[0.2, 0.06], [-0.04, 0.44], [-0.12, 0.46], [-0.1, 0.24], [-0.18, 0.06]], [0.048, 0.004, 'x']),
  plate('warn', [[-0.04, 0.5], [-0.08, 0.6], [-0.2, 0.64], [-0.19, 0.5]], [0.05, 0.004, 'x']),
  rod('iron', [0.045, 0.045, 0.4, 'z', 9]), box('plasma', [0.05, 0.02, 0.1], [0, 0.69, -0.17], { glow: true, cut: 0,
    turn: [0.4, 0, 0] }),
];

/** The dorsal blade; as a maedate it says who is talking. */
const CREST = [
  vane([[0.3, 0], [0.02, 0.3], [-0.16, 0.36], [-0.1, 0.14], [-0.24, 0]], [[0.3, 0], [0.02, 0.3], [-0.16, 0.36]], 0.03,
    'x', { edge: 'sky' }),
  lathe('edge', [[0, 0.03], [0.05, 0.028], [0.075, 0], [0, 0]], 'x', [0.014, 0.12, -0.02], { sides: 14 }),
  lathe('edge', [[0, 0.03], [0.05, 0.028], [0.075, 0], [0, 0]], 'x', [-0.014, 0.12, -0.02],
    { sides: 14, turn: [0, Math.PI, 0] }),
  rod('iron', [0.03, 0.03, 0.36, 'z', 8]),
];

/** Naginata, or centre-line pylon: a shaft as long as the craft and a blade that has met several of them. */
const LANCE = [
  rod('night', [0.036, 0.036, 2.7, 'z', 10], [0, 0, -0.42]),
  ...[-1.1, -0.72, 0.14, 0.5].map((z) => band(z > 0.3 ? 'warn' : 'steel', 0.036, 0.08, 'z', [0, 0, z], 10)),
  coils('cord', 0.04, -0.3, 0.06, 9, 0.01, 'z', [0, 0, 0], 9),
  // Guard, collar, blade.
  lathe('edge', [[0.03, 0.03], [0.09, 0.02], [0.1, 0], [0.09, -0.02], [0.03, -0.03]], 'z', [0, 0, 0.94], { sides: 8 }),
  rod('sky', [0.045, 0.05, 0.16, 'z', 8], [0, 0, 1.04]),
  plate('body', [[1.08, 0.05], [1.5, 0.09], [1.86, 0.24], [2.0, 0.4], [1.94, 0.16], [1.7, -0.03], [1.4, -0.08],
    [1.08, -0.06]], [0.045, 0.014, 'x']),
  plate('edge', [[1.1, -0.05], [1.4, -0.07], [1.7, -0.02], [1.94, 0.16], [2.02, 0.42], [2.0, 0.12], [1.74, -0.09],
    [1.4, -0.14], [1.1, -0.1]], [0.018, 0.006, 'x']),
  tube('plasma', [[0, 0.0, 1.14], [0, 0.0, 1.45], [0, 0.07, 1.76], [0, 0.22, 1.93]], 0.026, { glow: true, sides: 4 }),
  plate('warn', [[1.12, 0.05], [1.3, 0.07], [1.26, 0.2], [1.16, 0.12]], [0.03, 0.008, 'x']),
  // Tassel, and a spike for the other direction.
  twin(tube('cord', [[0.02, -0.05, 0.92], [0.05, -0.14, 0.86], [0.04, -0.3, 0.84]], 0.024, { sides: 5 })),
  tube('cord', [[0, -0.05, 0.92], [0, -0.18, 0.9], [-0.01, -0.36, 0.88]], 0.026, { sides: 5 }),
  lathe('edge', [[0, 0.3], [0.035, 0.08], [0.045, 0], [0, 0]], 'z', [0, 0, -1.77], { turn: [0, Math.PI, 0], sides: 8 }),
];

export const HELMET_PARTS = [
  { name: 'neck', shape: NECK, car: { p: [0, 0.78, 0.1], r: [UP, 0, 0] },
    bone: 'chest', bot: { p: [0, 0.5, 0.06], r: [0.2, 0, 0] }, delay: 0.08 },
  { name: 'helmet', shape: BOWL, car: { p: [0, 0.86, 0.42] },
    bone: 'head', bot: { p: [0, 0.22, 0.02] }, delay: 0.12 },
  { name: 'eyes', shape: EYES, car: { p: [0, 0.98, 0.72] },
    bone: 'head', bot: { p: [0, 0.225, 0.3] }, delay: 0.14 },
  { name: 'shikoro', shape: SHIKORO, car: { p: [0, 0.96, 0.02], r: [UP + 0.4, 0, 0] },
    bone: 'head', bot: { p: [0, 0.2, -0.16], r: [UP + 0.4, 0, 0] }, delay: 0.16 },
  { name: 'fin', mirror: true, shape: FIN, car: { p: [0.6, 1.1, -1.5], r: [0, 0, -0.34] },
    bone: 'head', bot: { p: [0.17, 0.42, -0.1], r: [-0.2, 0, -0.42] }, delay: 0.18 },
  { name: 'crest', shape: CREST, car: { p: [0, 1.04, -0.5] },
    bone: 'head', bot: { p: [0, 0.5, 0.06], r: [-0.1, 0, 0] }, delay: 0.22 },
  { name: 'lance', shape: LANCE, car: { p: [0, 0.36, 0.1] },
    bone: 'handR', bot: { p: [0, -0.2, 0.12], r: [0.62, 0, 0] }, delay: 0.14 },
];
