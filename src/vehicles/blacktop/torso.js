// Chassis, belt and head. The helmet is low, the brim is wide, and what is under it has already made up its mind.
import { arch } from '../../parts/curves.js';
import { coils } from '../../parts/fittings.js';
import { ram } from '../../parts/mechanics.js';
import { box, lathe, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

const SPINE = [
  rod('iron', [0.14, 0.14, 0.8, 'z', 14]),
  row(5, [0, 0, 0.15], lathe('steel', [[0.13, 0.05], [0.22, 0.04], [0.24, 0], [0.22, -0.04], [0.13, -0.05]], 'z',
    [0, 0, 0], { sides: 14 })),
  twin(ram(0.24, 0.02, -0.36, 0.38, 0.05), ram(0.14, 0.18, -0.36, 0.38, 0.034),
    tube('rubber', [[0.2, -0.14, -0.38], [0.29, -0.16, 0], [0.2, -0.14, 0.38]], 0.024, { sides: 5 })),
];

const RIBCAGE = [
  box('dark', [0.98, 0.36, 0.9], [0, 0, 0], { taper: [0.9, 1, 0], cut: 0.06 }),
  twin(box('steel', [0.09, 0.1, 1.0], [0.3, 0.17, 0], { cut: 0.015 }), row(4, [0, 0, 0.23], box('iron',
    [0.3, 0.06, 0.06], [0.42, 0.14, 0.0], { cut: 0.01, turn: [0, 0, -0.4] })),
  // Sockets for the arms.
  lathe('iron', [[0, 0.15], [0.12, 0.15], [0.2, 0.08], [0.2, -0.1], [0, -0.1]], 'x', [0.56, 0.02, -0.26],
    { sides: 18 }),
  lathe('bronze', [[0, 0.17], [0.06, 0.165], [0.1, 0.14], [0, 0.14]], 'x', [0.56, 0.02, -0.26], { sides: 10 }),
  tube('cable', [[0.2, 0.2, -0.4], [0.42, 0.24, -0.3], [0.56, 0.16, -0.2]], 0.016, { sides: 5 })),
  row(4, [0, 0, 0.2], box('iron', [0.8, 0.05, 0.05], [0, -0.18, 0], { cut: 0.01 })),
];

const HIPS = [
  box('steel', [0.56, 0.3, 0.4], [0, 0, 0], { cut: 0.05 }),
  twin(lathe('iron', [[0, 0.12], [0.12, 0.12], [0.2, 0.07], [0.2, -0.1], [0, -0.1]], 'x', [0.3, -0.05, 0],
    { sides: 16 }), rod('bronze', [0.07, 0.07, 0.03, 'x', 8], [0.43, -0.05, 0])),
  box('iron', [0.24, 0.34, 0.3], [0, -0.2, 0], { taper: [1.3, 1, 0], cut: 0.04 }),
];

/** A sash, tied once, at the side, where the sword goes. */
const OBI = [
  loft('silk', [[-0.24, arch(0.44, -0.12, 0.13, 3, 0.5)], [-0.16, arch(0.49, -0.13, 0.15, 3, 0.5)],
    [0.16, arch(0.49, -0.13, 0.15, 3, 0.5)], [0.24, arch(0.44, -0.12, 0.13, 3, 0.5)]], [0, 0, 0],
  { turn: [0, 0, 0] }),
  box('silk', [0.93, 0.26, 0.56], [0, 0, 0], { cut: 0.07 }),
  row(3, [0, 0.075, 0], box('shade', [0.95, 0.014, 0.58], [0, 0, 0], { cut: 0.07 })),
  box('bronze', [0.17, 0.2, 0.04], [0, 0, 0.29], { cut: 0.02 }), box('seam', [0.05, 0.13, 0.02], [0, 0, 0.306],
    { cut: 0 }),
  row(2, [0, 0.055, 0], box('bone', [0.022, 0.032, 0.014], [0, 0, 0.318], { cut: 0 })),
  // The two ends of it.
  ...[[0.36, 0.1], [0.45, -0.06]].map(([x, tilt], i) => box('silk', [0.1, 0.46 - i * 0.08, 0.026],
    [x, -0.32 + i * 0.03, 0.3 - i * 0.05], { cut: 0.006, turn: [-0.08, 0.3, tilt] })),
  box('silk', [0.16, 0.14, 0.1], [0.39, -0.06, 0.27], { cut: 0.03 }),
];

const NECK = [
  rod('dark', [0.11, 0.13, 0.24, 'y', 12]), coils('rubber', 0.14, -0.1, 0.1, 4, 0.018, 'y', [0, 0, 0], 12),
  twin(rod('chrome', [0.02, 0.02, 0.24, 'y', 7], [0.16, 0, 0.03], { turn: [0, 0, 0.16] })),
];

const bowl = (z, w, high) => [z, arch(w, -0.02, high, 4, 0.74)];

/** A shallow bowl of eight plates, a wide brim, and two rows of neck guard. No horns. He asked them not to. */
const HELMET = [
  loft('body', [bowl(-0.29, 0.14, 0.06), bowl(-0.22, 0.24, 0.14), bowl(-0.02, 0.29, 0.2), bowl(0.17, 0.25, 0.16),
    bowl(0.27, 0.14, 0.07)]),
  // Seams of the bowl, picked out in bronze, and the hole at the top of it.
  tube('bronze', [[0, 0.06, -0.285], [0, 0.15, -0.22], [0, 0.206, -0.02], [0, 0.166, 0.17], [0, 0.075, 0.27]], 0.012,
    { sides: 5 }),
  twin(tube('bronze', [[0.09, 0.05, -0.27], [0.15, 0.115, -0.2], [0.17, 0.165, -0.02], [0.14, 0.125, 0.17],
    [0.07, 0.05, 0.265]], 0.008, { sides: 4 })),
  rod('bronze', [0.05, 0.06, 0.02, 'y', 12], [0, 0.208, -0.02]), rod('seam', [0.03, 0.03, 0.022, 'y', 10],
    [0, 0.21, -0.02]),
  // The brim: flat, wide, and pulled down.
  plate('shade', [[-0.34, -0.06], [-0.3, 0.2], [-0.16, 0.35], [0, 0.4], [0.16, 0.35], [0.3, 0.2], [0.34, -0.06]],
    [0.026, 0.007, 'y'], [0, 0.0, 0.02], { turn: [0.15, 0, 0] }),
  tube('bronze', [[-0.3, -0.026, 0.215], [-0.16, -0.05, 0.366], [0, -0.058, 0.418], [0.16, -0.05, 0.366],
    [0.3, -0.026, 0.215]], 0.011, { sides: 5 }),
  // One road marking for a crest.
  box('bone', [0.045, 0.17, 0.016], [0, 0.12, 0.31], { cut: 0.004, turn: [-0.28, 0, 0], taper: [0.75, 1, 0] }),
  box('bronze', [0.07, 0.04, 0.03], [0, 0.03, 0.31], { cut: 0.008 }),
  // Neck guard, laced in red.
  ...[[0.33, -0.06, 0], [0.38, -0.14, 0.05]].map(([r, y, out]) => [
    loft('shade', [[-r, [[-r * 0.62, y - 0.05], [r * 0.62, y - 0.05], [r * 0.56, y + 0.05], [-r * 0.56, y + 0.05]]],
      [-0.04, [[-r, y - 0.05], [r, y - 0.05], [r * 0.9, y + 0.05], [-r * 0.9, y + 0.05]]],
      [0.06 - out, [[-r, y - 0.05], [r, y - 0.05], [r * 0.9, y + 0.05], [-r * 0.9, y + 0.05]]]]),
    row(5, [0.1, 0, 0], box('silk', [0.024, 0.07, 0.016], [0, y - 0.005, -r - 0.002], { cut: 0 })),
    twin(row(3, [0, 0, -0.08], box('silk', [0.016, 0.07, 0.024], [r * 0.955, y - 0.005, -0.03], { cut: 0,
      turn: [0, 0, 0.3] })))]),
];

/** Half a face, in lacquer. One corner of the mouth is higher than the other, and that is all you are getting. */
const MASK = [
  loft('shade', [[-0.14, [[-0.17, -0.13], [0.17, -0.13], [0.21, 0.06], [-0.21, 0.06]]],
    [0.1, [[-0.14, -0.17], [0.14, -0.17], [0.2, 0.03], [-0.2, 0.03]]],
    [0.225, [[-0.06, -0.15], [0.06, -0.15], [0.1, 0.0], [-0.1, 0.0]]]]),
  // Cheek plates, chin, the line of the mouth.
  twin(plate('body', [[-0.12, 0.06], [0.1, 0.03], [0.14, -0.04], [0.04, -0.13], [-0.1, -0.1]], [0.03, 0.008, 'x'],
    [0.2, -0.02, 0.02], { turn: [0, -0.18, 0.1] }),
  row(3, [0, -0.028, 0.0], box('seam', [0.034, 0.01, 0.07], [0.206, -0.05, 0.02], { cut: 0, turn: [0, -0.18, 0] }))),
  tube('bronze', [[-0.09, -0.09, 0.18], [0, -0.092, 0.222], [0.06, -0.078, 0.205], [0.11, -0.045, 0.16]], 0.009,
    { sides: 4 }),
  box('bronze', [0.05, 0.05, 0.03], [0, -0.15, 0.205], { cut: 0.01 }),
  twin(tube('silk', [[0.2, -0.04, -0.1], [0.17, -0.16, -0.02], [0.05, -0.185, 0.1]], 0.012, { sides: 5 })),
];

/** Two slits, half shut. */
const EYES = [
  box('seam', [0.4, 0.1, 0.03], [0, 0, -0.03], { cut: 0.01 }),
  twin(box('slit', [0.13, 0.026, 0.02], [0.095, 0, 0], { glow: true, cut: 0.004, turn: [0, 0.22, 0.1] })),
];

export const TORSO_PARTS = [
  { name: 'spine', shape: SPINE, car: { p: [0, 0.4, -0.66] },
    bone: 'chest', bot: { p: [0, -0.5, -0.02], r: [UP, 0, 0] }, delay: 0.04 },
  { name: 'ribcage', shape: RIBCAGE, car: { p: [0, 0.52, 1.1] },
    bone: 'chest', bot: { p: [0, 0.16, -0.02], r: [UP, 0, 0] }, delay: 0.02 },
  { name: 'hips', shape: HIPS, car: { p: [0, 0.5, -1.5] },
    bone: 'pelvis', bot: { p: [0, 0, 0] }, delay: 0.08 },
  { name: 'obi', shape: OBI, car: { p: [0, 0.58, -1.86], r: [0, 0, 0] },
    bone: 'pelvis', bot: { p: [0, 0.2, 0] }, delay: 0.1 },
  { name: 'neck', shape: NECK, car: { p: [0, 0.6, -0.1] },
    bone: 'chest', bot: { p: [0, 0.62, 0.03], r: [0.15, 0, 0] }, delay: 0.12 },
  { name: 'helmet', shape: HELMET, car: { p: [0, 0.96, -0.5] },
    bone: 'head', bot: { p: [0, 0.36, 0.0] }, delay: 0.14 },
  { name: 'mask', shape: MASK, gapes: 0.12, car: { p: [0, 0.76, -0.42] },
    bone: 'head', bot: { p: [0, 0.18, 0.05] }, delay: 0.16 },
  { name: 'eyes', shape: EYES, car: { p: [0, 0.8, -0.22] },
    bone: 'head', bot: { p: [0, 0.29, 0.235] }, delay: 0.16 },
];
