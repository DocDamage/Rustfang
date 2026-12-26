// Chassis, hips, and the head that sits low between two tyres and never stops talking. Same format as nose.js.
import { arch } from '../../parts/curves.js';
import { coils } from '../../parts/fittings.js';
import { ram } from '../../parts/mechanics.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const SPINE = [
  rod('iron', [0.2, 0.2, 0.86, 'z', 14]),
  row(4, [0, 0, 0.2], lathe('steel', [[0.19, 0.07], [0.33, 0.055], [0.37, 0], [0.33, -0.055], [0.19, -0.07]], 'z',
    [0, 0, 0], { sides: 14 })),
  row(4, [0, 0, 0.2], box('bone', [0.12, 0.2, 0.1], [0, -0.38, 0], { taper: [1, 0.6, 0], cut: 0.02 })),
  twin(ram(0.42, 0.12, -0.4, 0.42, 0.075), coils('spring', 0.075, -0.3, 0.26, 7, 0.02, 'z', [0.3, 0.32, 0], 10),
    rod('chrome', [0.032, 0.032, 0.72, 'z', 8], [0.3, 0.32, 0])),
];

const RIBCAGE = [
  box('dark', [1.56, 0.66, 0.92], [0, -0.02, 0], { cut: 0.1 }),
  // Two long rails, the engine bearers, and the sockets his arms turn in.
  twin(box('steel', [0.14, 0.2, 1.2], [0.5, 0.3, 0.02], { cut: 0.02 }),
    box('steel', [0.14, 0.2, 1.2], [0.5, -0.34, 0.02],
    { cut: 0.02 }),
  row(4, [0, 0, 0.28], box('iron', [0.42, 0.1, 0.09], [0.66, 0.3, 0.02], { turn: [0, 0, -0.3] })),
  lathe('steel', [[0.2, 0.2], [0.34, 0.19], [0.39, 0.08], [0.39, -0.08], [0.26, -0.16], [0, -0.16], [0, 0.04],
    [0.2, 0.04],
    [0.2, 0.2]], 'x', [0.92, 0.02, -0.3], { sides: 20 }),
  tube('rubber', [[0.36, 0.34, -0.4], [0.7, 0.42, -0.3], [0.94, 0.22, -0.16]], 0.045, { sides: 6 }),
  tube('cable', [[0.3, 0.34, -0.3], [0.62, 0.46, -0.14], [0.9, 0.24, 0.0]], 0.024, { sides: 5 })),
  box('iron', [0.7, 0.6, 0.14], [0, 0, 0.52], { cut: 0.03 }),
  row(4, [0.17, 0, 0], rod('steel', [0.034, 0.034, 0.05, 'y', 8], [0, 0.33, 0.52])),
];

const HIPS = [
  box('steel', [0.9, 0.4, 0.6], [0, 0, 0], { cut: 0.06 }),
  twin(lathe('iron', [[0, 0.17], [0.17, 0.17], [0.29, 0.1], [0.29, -0.12], [0, -0.12]], 'x', [0.42, -0.06, 0],
    { sides: 18 }), rod('hot', [0.1, 0.1, 0.03, 'x', 8], [0.6, -0.06, 0]),
  tube('rubber', [[0.12, 0.2, -0.26], [0.36, 0.26, -0.3], [0.5, 0.04, -0.28]], 0.036, { sides: 6 })),
  // A differential for a backside.
  lathe('iron', [[0, 0.2], [0.14, 0.18], [0.27, 0.06], [0.29, -0.06], [0, -0.06]], 'z', [0, -0.05, -0.32],
    { turn: [Math.PI, 0, 0], sides: 18 }),
  ...Array.from({ length: 8 }, (_, i) => rod('steel', [0.02, 0.02, 0.04, 'z', 6],
    [Math.sin((i * Math.PI) / 4) * 0.23, -0.05 + Math.cos((i * Math.PI) / 4) * 0.23, -0.38])),
];

const NECK = [
  rod('dark', [0.2, 0.24, 0.3, 'y', 14]), coils('iron', 0.24, -0.14, 0.14, 4, 0.03, 'y'),
  twin(rod('chrome', [0.03, 0.03, 0.32, 'y', 8], [0.29, 0, 0.06], { turn: [0, 0, 0.2] }),
    rod('iron', [0.05, 0.05, 0.17, 'y', 8], [0.3, -0.07, 0.06], { turn: [0, 0, 0.2] })),
];

const HELMET = [
  // A black dome with a purple crest and a brow that has been used as a tool.
  loft('shade', [[-0.36, 0.2, 0.1], [-0.24, 0.31, 0.21], [0, 0.35, 0.26], [0.2, 0.33, 0.22], [0.31, 0.28, 0.12]].map(
    ([z, w, high]) => [z, arch(w, -0.2, high, 5, 0.6)])),
  loft('body', [[-0.34, 0.06, 0.1], [-0.2, 0.08, 0.27], [0.05, 0.09, 0.32], [0.26, 0.07, 0.24]].map(([z, w, y]) => (
    [z, [[-w, y - 0.12], [w, y - 0.12], [w * 0.6, y], [-w * 0.6, y]]]))),
  box('bone', [0.64, 0.12, 0.16], [0, 0.07, 0.29], { taper: [0.94, 0.8, 0], cut: 0.035 }),
  row(4, [0.16, 0, 0], rod('steel', [0.022, 0.022, 0.03, 'z', 6], [0, 0.075, 0.375])),
  box('seam', [0.56, 0.13, 0.05], [0, -0.05, 0.3], { cut: 0 }),
  plate('bone', [[0, 0.09], [0.05, -0.05], [-0.05, -0.05]], [0.05, 0.01, 'z'], [0, -0.11, 0.335]),
  twin(lathe('steel', [[0, 0.09], [0.07, 0.08], [0.1, 0.04], [0.13, 0.04], [0.15, 0], [0, 0]], 'x',
    [0.33, -0.04, -0.04],
    { sides: 14 }),
  plate('bone', [[-0.02, 0.05], [0.22, 0.02], [0.28, -0.12], [0.1, -0.24], [-0.04, -0.16]], [0.08, 0.02, 'x'],
    [0.29, -0.06, 0.04]),
  // Horns made of tow hooks, one of them shorter since Tuesday.
  tube('hot', [[0.28, 0.1, -0.06], [0.44, 0.16, -0.05], [0.52, 0.3, 0.0]], 0.045, { sides: 8 })),
  lathe('hot', [[0, 0.16], [0.044, 0]], 'y', [0.52, 0.29, 0], { sides: 8 }),
];

const JAW = [
  loft('bone', [[-0.22, [[-0.27, -0.06], [0.27, -0.06], [0.29, 0.1], [-0.29, 0.1]]],
    [0.16, [[-0.3, -0.15], [0.3, -0.15], [0.3, 0.09], [-0.3, 0.09]]],
    [0.32, [[-0.22, -0.16], [0.22, -0.16], [0.24, 0.05], [-0.24, 0.05]]]]),
  box('seam', [0.44, 0.1, 0.03], [0, 0.09, 0.3], { cut: 0 }),
  ...[-0.19, -0.115, -0.04, 0.04, 0.115, 0.19].map((x, i) => box(i === 1 ? 'brass' : 'bone', [0.062, 0.13, 0.06],
    [x, 0.11 + (Math.abs(x) > 0.18 ? 0.04 : 0), 0.3], { taper: [0.75, 0.8, 0], cut: 0.014 })),
  box('shade', [0.3, 0.08, 0.1], [0, -0.13, 0.3], { cut: 0.02 }),
  twin(rod('iron', [0.075, 0.075, 0.07, 'x', 12], [0.29, 0.03, -0.12]),
    rod('chrome', [0.024, 0.024, 0.03, 'z', 6], [0.1, -0.13, 0.355])),
];

const EYES = [
  twin(box('hot', [0.17, 0.065, 0.03], [0.14, 0, 0], { glow: true, turn: [0, 0, 0.22], cut: 0.01 })),
];

export const TORSO_PARTS = [
  { name: 'spine', shape: SPINE, car: { p: [0, 1.4, -0.7] },
    bone: 'chest', bot: { p: [0, -0.66, -0.06], r: [UP, 0, 0] }, delay: 0.04 },
  { name: 'ribcage', shape: RIBCAGE, car: { p: [0, 1.7, 1.2] },
    bone: 'chest', bot: { p: [0, 0.14, -0.06], r: [UP, 0, 0] }, delay: 0.02 },
  { name: 'hips', shape: HIPS, car: { p: [0, 1.2, -1.55] },
    bone: 'pelvis', bot: { p: [0, 0, 0] }, delay: 0.08 },
  { name: 'neck', shape: NECK, car: { p: [0, 1.78, 0.2] },
    bone: 'chest', bot: { p: [0, 0.5, 0.4], r: [0.6, 0, 0] }, delay: 0.12 },
  { name: 'helmet', shape: HELMET, car: { p: [0, 2.3, 0.06] },
    bone: 'head', bot: { p: [0, 0.26, 0.04] }, delay: 0.14 },
  { name: 'jaw', shape: JAW, gapes: 0.5, car: { p: [0, 2.0, 0.08] },
    bone: 'head', bot: { p: [0, -0.06, 0.08] }, delay: 0.16 },
  { name: 'eyes', shape: EYES, car: { p: [0, 2.24, 0.36] },
    bone: 'head', bot: { p: [0, 0.22, 0.375] }, delay: 0.16 },
];
