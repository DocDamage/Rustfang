// A crash helmet with nobody in it. On the trike it rides where a rider would, and looks back over its shoulder.
import { coils } from '../../parts/fittings.js';
import { box, loft, plate, rod, row, tube, twin } from '../../parts/pieces.js';
import { KABUTO } from './armor.js';

const shellRow = (z, w, low, mid, high) => [z, [[-w * 0.82, low], [w * 0.82, low], [w, mid], [w * 0.86, high * 0.72],
  [w * 0.42, high], [-w * 0.42, high], [-w * 0.86, high * 0.72], [-w, mid]]];

const HELMET = [
  loft('body', [shellRow(-0.27, 0.12, -0.08, 0.03, 0.12), shellRow(-0.18, 0.2, -0.16, 0.02, 0.23),
    shellRow(0.0, 0.225, -0.17, 0.03, 0.28), shellRow(0.14, 0.215, 0.05, 0.1, 0.25),
    shellRow(0.23, 0.15, 0.09, 0.11, 0.17)]),
  // Black band where the face goes, set back under the brow.
  loft('tar', [[0.0, [[-0.215, -0.1], [0.215, -0.1], [0.215, 0.1], [-0.215, 0.1]]],
    [0.17, [[-0.19, -0.08], [0.19, -0.08], [0.2, 0.1], [-0.2, 0.1]]],
    [0.22, [[-0.13, -0.05], [0.13, -0.05], [0.14, 0.09], [-0.14, 0.09]]]]),
  // One long red fin, swept back, and the stripe it grows out of.
  plate('shade', [[0.22, 0.15], [0.1, 0.27], [-0.08, 0.36], [-0.34, 0.4], [-0.46, 0.36], [-0.3, 0.3], [-0.24, 0.16],
    [-0.2, 0.1]], [0.05, 0.014, 'x']),
  row(3, [0, 0.012, -0.09], box('seam', [0.054, 0.06, 0.02], [0, 0.3, -0.14], { cut: 0, turn: [0.6, 0, 0] })),
  twin(box('shade', [0.012, 0.05, 0.24], [0.212, 0.1, -0.05], { cut: 0, turn: [0.12, 0.05, -0.2] }),
    rod('gun', [0.06, 0.06, 0.03, 'x', 12], [0.225, 0.0, 0.02]), rod('chrome', [0.022, 0.022, 0.04, 'x', 6],
      [0.232, 0.0, 0.02]),
    // Little ears: an intake each side, cut on the slant.
    loft('tar', [[-0.14, [[0, -0.03], [0.05, -0.03], [0.05, 0.05], [0, 0.06]]],
      [0.03, [[0, -0.02], [0.03, -0.02], [0.03, 0.02], [0, 0.03]]]], [0.195, -0.06, -0.08]),
    box('spark', [0.01, 0.05, 0.02], [0.246, -0.05, -0.22], { glow: true, cut: 0 })),
];

/** Chin bar, with what he thinks of you painted on it. */
const CHIN = [
  loft('body', [[-0.12, [[-0.2, -0.1], [0.2, -0.1], [0.215, 0.03], [-0.215, 0.03]]],
    [0.1, [[-0.18, -0.12], [0.18, -0.12], [0.2, 0.035], [-0.2, 0.035]]],
    [0.22, [[-0.09, -0.1], [0.09, -0.1], [0.1, 0.02], [-0.1, 0.02]]]]),
  box('tar', [0.24, 0.1, 0.012], [0, -0.035, 0.226], { cut: 0.004, decal: 'skidGrin' }),
  twin(row(3, [0.0, 0, 0.045], box('seam', [0.012, 0.06, 0.016], [0.196, -0.04, 0.0], { cut: 0, turn: [0.5, 0, 0] })),
    box('shade', [0.012, 0.04, 0.16], [0.158, -0.08, 0.15], { cut: 0, turn: [0, -0.68, 0] })),
];

// One eyebrow up. Always the same one.
const EYES = [
  box('glare', [0.13, 0.036, 0.02], [0.082, 0.004, 0], { glow: true, turn: [0, 0.2, 0.32], cut: 0.004 }),
  box('glare', [0.13, 0.022, 0.02], [-0.082, -0.004, 0], { glow: true, turn: [0, -0.2, 0.04], cut: 0.004 }),
];

const NECK = [
  rod('gun', [0.075, 0.09, 0.26, 'y', 12]), coils('rubber', 0.1, -0.12, 0.1, 5, 0.018, 'y', [0, 0, 0], 12),
  twin(rod('chrome', [0.018, 0.018, 0.26, 'y', 7], [0.12, 0, 0.02], { turn: [0, 0, 0.22] }),
    tube('cable', [[0.08, -0.12, -0.08], [0.13, 0, -0.1], [0.08, 0.12, -0.08]], 0.012, { sides: 5 })),
];

export const HEAD_PARTS = [
  { name: 'helmet', shape: [...HELMET, ...KABUTO], car: { p: [0, 1.26, -0.14], r: [0.1, 0, 0] },
    bone: 'head', bot: { p: [0, 0.3, 0.02] }, delay: 0.12 },
  { name: 'chin', shape: CHIN, gapes: 0.3, car: { p: [0, 1.13, -0.13], r: [0.1, 0, 0] },
    bone: 'head', bot: { p: [0, 0.17, 0.04] }, delay: 0.13 },
  { name: 'eyes', shape: EYES, car: { p: [0, 1.255, 0.085], r: [0.1, 0, 0] },
    bone: 'head', bot: { p: [0, 0.31, 0.245] }, delay: 0.13 },
  { name: 'neck', shape: NECK, car: { p: [0, 0.96, -0.2] },
    bone: 'chest', bot: { p: [0, 0.6, 0.05], r: [0.2, 0, 0] }, delay: 0.1 },
];
