// The rooftop pig: his face looks out over the road, and the back of his board says EAT. Same format as sides.js.
import { letters } from '../../parts/letters.js';
import { arc, lathe, loft, orbit, plate, twin } from '../../parts/pieces.js';
import { inside } from './place.js';
import { band, box, rod, tube } from './stock.js';
import { bulb } from './trimmings.js';

const TAU = Math.PI * 2;
const BULBS = 16;

/** Bulbs round the rim of the board, seen from both sides. */
const rim = Array.from({ length: BULBS }, (_, i) => {
  const a = (i * TAU) / BULBS;
  return bulb([0, 0, 0], 0.036).map((piece) => ({ ...piece, turn: [0, 0, -a],
    at: [Math.sin(a) * 0.71, Math.cos(a) * 0.71, -0.02] }));
});

const EAR = [
  plate('pig', [[0.12, 0.3], [0.52, 0.32], [0.62, 0.72], [0.42, 0.66], [0.2, 0.52]], [0.1, 0.03, 'z'], [0, 0, 0.12],
    { turn: [0.12, 0, 0] }),
  plate('snout', [[0.24, 0.36], [0.48, 0.38], [0.55, 0.62], [0.4, 0.58]], [0.03, 0.01, 'z'], [0, 0, 0.18],
    { turn: [0.12, 0, 0] }),
];

const PIG = [
  // Board, rim and back.
  rod('trim', [0.7, 0.7, 0.1, 'z', 28], [0, 0, -0.04]), band('chrome', 0.73, 0.04, 'z', [0, 0, -0.04], 28),
  lathe('chrome', [[0.64, -0.08], [0.64, -0.11], [0.6, -0.11], [0.6, -0.08]], 'z', [0, 0, 0], { sides: 24 }), rim,
  letters('cream', 'EAT', 0.36, [0, -0.01, 0]).map((dot) => (
    { ...dot, at: [-dot.at[0], dot.at[1], -0.1], size: [dot.size[0], dot.size[1], 0.04] })),
  // Head and cheeks.
  lathe('pig', [[0, 0.36], [0.2, 0.34], [0.4, 0.25], [0.54, 0.1], [0.57, 0.0], [0, 0]], 'z', [0, 0, 0], { sides: 28 }),
  twin(EAR, lathe('snout', [[0, 0.05], [0.09, 0.035], [0.12, 0], [0, 0]], 'z', [0.37, -0.09, 0.235], { sides: 14,
    turn: [0, 0.7, 0] }),
  // One eye on you, one on the road.
  lathe('cream', [[0, 0.06], [0.07, 0.045], [0.1, 0], [0, 0]], 'z', [0.19, 0.17, 0.31],
    { sides: 16, turn: [-0.3, 0.3, 0] })),
  rod('trim', [0.042, 0.042, 0.03, 'z', 12], [0.2, 0.16, 0.38]),
  rod('trim', [0.042, 0.042, 0.03, 'z', 12], [-0.15, 0.2, 0.38]),
  box('snout', [0.24, 0.06, 0.08], [0.2, 0.31, 0.33], { turn: [-0.5, 0, -0.3] }),
  box('snout', [0.24, 0.06, 0.08], [-0.2, 0.33, 0.32], { turn: [-0.5, 0, 0.12] }),
  // Snout.
  lathe('snout', [[0, 0.16], [0.15, 0.16], [0.18, 0.12], [0.17, 0.0], [0, 0.0]], 'z', [0, 0.0, 0.32], { sides: 20 }),
  twin(rod('seam', [0.034, 0.034, 0.02, 'z', 10], [0.065, 0.01, 0.48])),
  // A grin with too many teeth in it, and an apple he was meant to be holding.
  plate('seam', [...arc(0, -0.06, 0.38, 200, 340, 12), ...arc(0, 0.14, 0.4, 317, 223, 8)], [0.1, 0.01, 'z'],
    [0, 0, 0.23]),
  ...[-0.27, -0.18, -0.09, 0, 0.09, 0.18, 0.27].map((x) => box('tooth', [0.08, 0.11, 0.05],
    [x, -0.3 + x * x * 1.5, 0.29], { turn: [0.2, 0, x * 0.9], taper: [1.1, 1, 0], cut: 0.014 })),
  // Bow tie, posts and a power lead.
  twin(plate('body', [[0, 0.02], [0.2, 0.1], [0.22, -0.1], [0, -0.03]], [0.06, 0.015, 'z'], [0, -0.55, 0.14]),
    rod('steel', [0.032, 0.032, 0.5, 'y', 10], [0.3, -0.82, -0.05]),
    box('iron', [0.16, 0.03, 0.2], [0.3, -1.04, -0.05]),
    rod('chrome', [0.016, 0.016, 0.03, 'y', 6], [0.34, -1.02, 0.01]),
    rod('steel', [0.02, 0.02, 0.5, 'y', 8], [0.3, -0.84, -0.22], { turn: [0.6, 0, 0] })),
  box('trim', [0.09, 0.09, 0.08], [0, -0.55, 0.14]), box('steel', [0.66, 0.05, 0.05], [0, -0.76, -0.05]),
  tube('cable', [[0.1, -0.68, -0.08], [0.16, -0.84, -0.1], [0.08, -0.98, -0.12], [0.1, -1.05, -0.1]], 0.016),
];

// Chef's hat, really a pleated tin vent. The pig lends it to the robot.
const HAT = [
  lathe('cream', [[0, 0.0], [0.25, 0.0], [0.27, 0.02], [0.27, 0.22], [0.25, 0.24], [0, 0.24]], 'y', [0, 0, 0],
    { sides: 24 }),
  loft('linen', [[-0.27, [[-0.1, 0.27], [0.1, 0.27], [0.12, 0.36], [0.06, 0.44], [-0.06, 0.44], [-0.12, 0.36]]],
    [0.27, [[-0.1, 0.27], [0.1, 0.27], [0.12, 0.36], [0.06, 0.44], [-0.06, 0.44], [-0.12, 0.36]]]]),
  lathe('cream', [[0.24, 0.24], [0.36, 0.32], [0.41, 0.42], [0.36, 0.53], [0.2, 0.58], [0, 0.59]], 'y', [0, 0, 0],
    { sides: 24 }),
  orbit(11, 'y',
    tube('cream', [[0.25, 0.23, 0], [0.43, 0.38, 0], [0.37, 0.54, 0], [0.18, 0.6, 0]], 0.036, { sides: 3 })),
  orbit(10, 'y', box('trim', [0.02, 0.1, 0.05], [0.268, 0.12, 0], { cut: 0 })),
  band('steel', 0.282, 0.025, 'y', [0, 0.03, 0], 20), band('steel', 0.282, 0.025, 'y', [0, 0.21, 0], 20),
  rod('dark', [0.2, 0.2, 0.04, 'y', 14], [0, -0.01, 0]),
  box('gravy', [0.13, 0.09, 0.03], [0.1, 0.38, 0.4], { turn: [0.1, 0.2, 0.3] }),
];

export const SIGN_PARTS = [
  { name: 'pig', shape: PIG, car: { p: [0, 3.8, 1.5] },
    bone: 'chest', bot: { p: [0, 1.0, -1.72], r: [2.7, 0, Math.PI] }, gear: inside([0, 0, 0.9]), delay: 0.0 },
  { name: 'hat', shape: HAT, car: { p: [0, 4.24, 1.58], r: [0, 0, -0.16] },
    bone: 'head', bot: { p: [0.04, 0.66, 0.02], r: [-0.12, 0, -0.14] }, gear: inside([0, 0.3, -0.3]), delay: 0.02 },
];
