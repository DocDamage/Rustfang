// The middle: a spine of deck plate, belly tiles that hang as a skirt, and a tail like a folded fan.
import { bar, coils } from '../../parts/fittings.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { keel, lacing, lame, slab, vane } from './shapes.js';

const UP = Math.PI / 2;

const DECK = [
  loft('body', [[-0.68, keel(0.3, -0.16, -0.04, 0.05)], [-0.2, keel(0.42, -0.18, -0.02, 0.13)],
    [0.36, keel(0.46, -0.18, -0.02, 0.15)], [0.66, keel(0.34, -0.12, -0.02, 0.1)]]),
  loft('shade', [[-0.62, slab(0.09, 0.04, 0.1)], [0.0, slab(0.13, 0.12, 0.2)], [0.56, slab(0.08, 0.11, 0.17)]]),
  // Louvres, and a warning about them.
  twin(row(5, [0, 0, 0.09], box('night', [0.2, 0.02, 0.045], [0.27, 0.115, 0.1], { turn: [0.35, 0, -0.35], cut: 0 })),
    box('warn', [0.2, 0.014, 0.03], [0.27, 0.125, 0.4], { turn: [0, 0, -0.35], cut: 0 }),
    box('warn', [0.18, 0.014, 0.03], [0.26, 0.088, -0.2], { turn: [0.12, 0, -0.3], cut: 0 }),
    lathe('steel', [[0.05, 0.05], [0.09, 0.04], [0.1, 0], [0.05, 0]], 'y', [0.3, 0.05, -0.38], { sides: 12 }),
    // The hinges his wings turn on.
    rod('iron', [0.075, 0.075, 0.42, 'z', 12], [0.43, 0.0, 0.16]),
    row(3, [0, 0, 0.15], rod('steel', [0.09, 0.09, 0.05, 'z', 12], [0.43, 0.0, 0.16]))),
  row(4, [0, 0, 0.17], box('sky', [0.05, 0.02, 0.06], [0, 0.185, -0.1], { cut: 0 })),
  box('night', [0.6, 0.24, 0.05], [0, -0.03, 0.66], { cut: 0.02 }),
];

/** A strip of belly tiles. Hung from a belt it is a tasset, and nobody asks what it was before. */
const TASSET = [
  lame('shade', 0.2, -0.34, -0.12, 0, 0.055), lame('body', 0.215, -0.14, 0.12, -0.012, 0.06),
  lame('shade', 0.23, 0.1, 0.36, -0.024, 0.065), lame('warn', 0.24, 0.34, 0.4, -0.04, 0.06),
  lacing(0.2, -0.13, -0.09, 5), lacing(0.215, 0.11, -0.108, 5),
  row(2, [0.24, 0, 0], rod('iron', [0.03, 0.03, 0.09, 'x', 8], [0, 0.0, -0.36])),
  row(3, [0.12, 0, 0], rod('edge', [0.016, 0.016, 0.02, 'y', 6], [0, -0.1, 0.24])),
];

/** Air brake: five feathers on one pin. */
const FEATHER = [[-0.055, 0], [0.055, 0], [0.085, -0.52], [0.03, -0.66], [-0.05, -0.56]];
const TAIL = [
  ...[-2, -1, 0, 1, 2].flatMap((i) => {
    const turn = [0, -i * 0.24, 0];
    const at = [Math.abs(i) > 1 ? i * 0.02 : 0, i % 2 ? 0.024 : 0, 0];
    return [plate(i % 2 ? 'shade' : 'body', FEATHER, [0.024, 0.006, 'y'], at, { turn }),
      box(i % 2 ? 'sky' : 'warn', [0.1, 0.028, 0.05], [Math.sin(i * 0.24) * 0.45, at[1], -Math.cos(i * 0.24) * 0.45],
        { turn, cut: 0 })];
  }),
  rod('iron', [0.075, 0.075, 0.12, 'y', 14]), rod('edge', [0.04, 0.04, 0.15, 'y', 8]),
  box('dark', [0.34, 0.1, 0.12], [0, 0, 0.06], { cut: 0.02 }),
    twin(bar('chrome', [0.12, 0.03, 0.05], [0.16, 0.03, -0.28],
    0.016)),
];

const SPINE = [
  rod('iron', [0.13, 0.13, 0.7, 'z', 12]), coils('night', 0.19, -0.3, 0.3, 6, 0.035, 'z', [0, 0, 0], 12),
  twin(tube('cable', [[0.12, 0.12, -0.34], [0.24, 0.1, 0], [0.14, 0.12, 0.34]], 0.024, { sides: 5 }),
    rod('chrome', [0.026, 0.026, 0.62, 'z', 7], [0.22, -0.06, 0]), rod('iron', [0.045, 0.045, 0.3, 'z', 9],
      [0.22, -0.06, -0.14])),
];

const RIBCAGE = [
  loft('dark', [[-0.42, keel(0.46, -0.2, 0.0, 0.2)], [0.42, keel(0.36, -0.18, 0.0, 0.18)]]),
  twin(lathe('steel', [[0, 0.14], [0.13, 0.14], [0.19, 0.08], [0.19, -0.1], [0, -0.1]], 'x', [0.5, 0, -0.24],
    { sides: 16 }), rod('warn', [0.06, 0.06, 0.03, 'x', 8], [0.655, 0, -0.24]),
  row(4, [0, 0, 0.16], box('iron', [0.03, 0.34, 0.07], [0.42, 0, 0.12], { turn: [0, 0, 0.35], cut: 0.01 }))),
  box('iron', [0.5, 0.3, 0.1], [0, 0, 0.46], { cut: 0.03 }),
];

const HIPS = [
  loft('night', [[-0.2, keel(0.34, -0.2, 0, 0.14)], [0.2, keel(0.3, -0.24, 0, 0.12)]]),
  twin(lathe('iron', [[0, 0.12], [0.14, 0.12], [0.19, 0.06], [0.19, -0.1], [0, -0.1]], 'x', [0.29, -0.05, 0],
    { sides: 16 }), rod('sky', [0.07, 0.07, 0.03, 'x', 8], [0.42, -0.05, 0])),
  // The belt it all hangs from.
  loft('body', [[-0.24, slab(0.34, 0.1, 0.19)], [0.26, slab(0.32, 0.1, 0.19)]]),
  box('cord', [0.7, 0.05, 0.53], [0, 0.145, 0.01], { cut: 0.015 }),
  box('warn', [0.2, 0.13, 0.07], [0, 0.145, 0.28], { cut: 0.02 }),
];

export const HULL_PARTS = [
  { name: 'deck', shape: DECK, car: { p: [0, 0.86, -0.42] },
    bone: 'chest', bot: { p: [0, 0.04, -0.34], r: [-UP, 0, 0] }, delay: 0.06 },
  { name: 'tasset', mirror: true, shape: TASSET, car: { p: [0.24, 0.52, 0.2] },
    bone: 'pelvis', bot: { p: [0.42, -0.26, 0.0], r: [UP, -0.22, UP] }, delay: 0.12 },
  { name: 'tail', shape: TAIL, car: { p: [0, 0.86, -1.5] },
    bone: 'pelvis', bot: { p: [0, 0.08, -0.34], r: [-UP + 0.24, 0, 0] }, delay: 0.16 },
  { name: 'spine', shape: SPINE, car: { p: [0, 0.76, -0.3] },
    bone: 'chest', bot: { p: [0, -0.56, -0.02], r: [UP, 0, 0] }, delay: 0.04 },
  { name: 'ribcage', shape: RIBCAGE, car: { p: [0, 0.74, 0.7] },
    bone: 'chest', bot: { p: [0, 0.06, 0.0], r: [UP, 0, 0] }, delay: 0.02 },
  { name: 'hips', shape: HIPS, car: { p: [0, 0.76, -0.9] },
    bone: 'pelvis', bot: { p: [0, 0, 0] }, delay: 0.08 },
];
