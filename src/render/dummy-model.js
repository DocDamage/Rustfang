// A practice dummy welded together from scrapyard leftovers: tyre base, sandbag body, drum head.
import { box, lathe, orbit, plate, ring, rod, row, tube, twin } from '../parts/pieces.js';

export const DUMMY_COLORS = {
  sack: { hex: 0xa89c7a, shine: 0, wear: 0.7 },
  patch: { hex: 0x7f7a5c, shine: 0, wear: 0.6 },
  strap: { hex: 0x5c4a68, shine: 0.1, wear: 0.7 },
  iron: { hex: 0x5a5760, shine: 0.3, wear: 0.95 },
  steel: { hex: 0x85838a, shine: 0.6, wear: 0.8 },
  drum: { hex: 0x74804f, shine: 0.3, wear: 1 },
  rubber: { hex: 0x24212a, shine: 0, wear: 0.5 },
  cream: { hex: 0xe6dcbf, shine: 0, wear: 0.6 },
  seam: { hex: 0x2a2430, shine: 0, wear: 0 },
  rope: { hex: 0xc3ab72, shine: 0, wear: 0.4 },
  spring: { hex: 0x8d8a92, shine: 0.7, wear: 0.6 },
};

const BASE = [
  lathe('rubber', [[0.42, 0.06], [0.6, 0.02], [0.86, 0.04], [0.95, 0.14], [0.95, 0.24], [0.86, 0.34], [0.6, 0.36],
    [0.42, 0.32]], 'y', [0, 0, 0], { sides: 22 }),
  orbit(22, 'y', box('seam', [0.05, 0.16, 0.09], [0.95, 0.19, 0], { cut: 0, turn: [0.4, 0, 0] })),
  lathe('iron', [[0, 0.3], [0.44, 0.3], [0.44, 0.1], [0, 0.1]], 'y'),
  orbit(6, 'y', rod('steel', [0.035, 0.035, 0.05, 'y', 6], [0.3, 0.31, 0])),
  orbit(4, 'y', plate('iron', [[0.1, 0.3], [0.4, 0.3], [0.1, 0.72]], [0.04, 0.008, 'z']), Math.PI / 4),
];

const POST = [
  rod('iron', [0.1, 0.13, 0.9, 'y', 12], [0, 0.72, 0]),
  ...Array.from({ length: 6 }, (_, i) => ring('spring', [0.19, 0.03, 'y', 18], [0, 0.68 + i * 0.085, 0],
    { turn: [0.16, 0, 0] })),
  lathe('steel', [[0, 0.07], [0.3, 0.05], [0.34, 0], [0, 0]], 'y', [0, 1.14, 0], { sides: 14 }),
];

const strapAt = (y, radius) => [
  lathe('strap', [[radius - 0.04, 0.08], [radius, 0.07], [radius, -0.07], [radius - 0.04, -0.08]], 'y', [0, y, 0],
    { sides: 20 }),
  box('steel', [0.2, 0.2, 0.04], [0.12, y, radius * 0.99], { turn: [0, 0.14, 0] }),
  box('strap', [0.11, 0.1, 0.05], [0.12, y, radius * 0.995], { turn: [0, 0.14, 0], cut: 0 }),
  box('strap', [0.24, 0.1, 0.03], [0.32, y - 0.03, radius * 0.95], { turn: [0, 0.34, -0.25] }),
];

const SACK = [
  lathe('sack', [[0, 2.98], [0.42, 2.95], [0.66, 2.82], [0.8, 2.52], [0.79, 2.38], [0.84, 2.1], [0.8, 1.86],
    [0.77, 1.66], [0.8, 1.5], [0.68, 1.26], [0.4, 1.15], [0, 1.14]], 'y', [0, 0, 0], { sides: 20 }),
  strapAt(1.63, 0.8), strapAt(2.44, 0.815),
  // Painted target and a stitched repair.
  ring('cream', [0.34, 0.03, 'z', 24], [0, 2.04, 0.79]), ring('cream', [0.2, 0.03, 'z', 20], [0, 2.04, 0.83]),
  rod('strap', [0.09, 0.09, 0.05, 'z', 16], [0, 2.04, 0.83]),
  box('patch', [0.34, 0.4, 0.05], [-0.6, 2.06, 0.52], { turn: [0, -0.86, 0.12] }),
  ...[-0.13, 0, 0.13].map((y) => box('rope', [0.09, 0.02, 0.02], [-0.45, 2.06 + y, 0.66],
    { cut: 0, turn: [0, -0.86, 0.3] })),
  // A laced seam down the back.
  ...Array.from({ length: 9 }, (_, i) => box('rope', [0.2, 0.024, 0.03], [0, 1.32 + i * 0.19, -0.79],
    { cut: 0, turn: [0, 0, i % 2 ? 0.45 : -0.45] })),
];

const ARMS = [
  rod('iron', [0.075, 0.075, 2.5, 'x', 12], [0, 2.7, 0]),
  row(3, [0.75, 0, 0], ring('steel', [0.085, 0.022, 'x', 12], [0, 2.7, 0])),
  twin(rod('iron', [0.05, 0.05, 0.62, 'x', 10], [0.72, 2.42, 0], { turn: [0, 0, 0.85] }),
    // Old boxing pads hang off each end.
    lathe('strap', [[0, 0.2], [0.18, 0.18], [0.27, 0.06], [0.28, -0.08], [0.2, -0.24], [0, -0.28]], 'y',
      [1.24, 2.6, 0.04], { sides: 14 }),
    box('cream', [0.2, 0.05, 0.04], [1.24, 2.62, 0.3]), ring('rope', [0.2, 0.025, 'y', 14], [1.24, 2.78, 0.04]),
    tube('rope', [[1.24, 2.8, 0.2], [1.27, 2.5, 0.31], [1.2, 2.28, 0.24]], 0.016, { sides: 5 })),
];

const HEAD = [
  rod('iron', [0.12, 0.16, 0.2, 'y', 12], [0, 3.04, 0]),
  lathe('drum', [[0, 3.78], [0.36, 3.78], [0.4, 3.8], [0.42, 3.77], [0.4, 3.74], [0.4, 3.56], [0.425, 3.53],
    [0.425, 3.49], [0.4, 3.46], [0.4, 3.32], [0.425, 3.29], [0.425, 3.25], [0.4, 3.22], [0.4, 3.12], [0.42, 3.09],
    [0, 3.09]], 'y',
  [0, 0, 0], { sides: 22 }),
  rod('steel', [0.06, 0.06, 0.05, 'y', 8], [0.18, 3.8, -0.1]),
  // One big headlamp eye, one cross, and a zip for a mouth.
  lathe('steel', [[0.09, 0.09], [0.12, 0.08], [0.13, 0], [0, 0]], 'z', [-0.15, 3.56, 0.35], { sides: 14 }),
  lathe('cream', [[0, 0.07], [0.09, 0.05], [0.09, 0], [0, 0]], 'z', [-0.15, 3.56, 0.37], { sides: 14 }),
  ...[0.8, -0.8].map((turn) => box('seam', [0.2, 0.045, 0.03], [0.16, 3.56, 0.385],
    { cut: 0, turn: [0, 0.38, turn] })),
  box('seam', [0.34, 0.03, 0.03], [0, 3.3, 0.405], { cut: 0 }),
  row(6, [0.056, 0, 0], box('cream', [0.018, 0.09, 0.03], [0, 3.3, 0.412], { cut: 0 })),
];

export const DUMMY_PIECES = [BASE, POST, SACK, ARMS, HEAD].flat(4);

/** The same dummy in a few big shapes, for the ones far down the street. */
export const FAR_DUMMY_PIECES = [
  lathe('rubber', [[0, 0.02], [0.86, 0.04], [0.95, 0.2], [0.6, 0.36], [0, 0.36]], 'y', [0, 0, 0], { sides: 10 }),
  rod('iron', [0.16, 0.2, 0.9, 'y', 6], [0, 0.72, 0]),
  lathe('sack', [[0, 2.98], [0.66, 2.82], [0.84, 2.1], [0.77, 1.5], [0, 1.14]], 'y', [0, 0, 0], { sides: 10 }),
  lathe('strap', [[0.7, 0.08], [0.84, 0.06], [0.84, -0.06], [0.7, -0.08]], 'y', [0, 1.63, 0], { sides: 10 }),
  rod('cream', [0.34, 0.34, 0.1, 'z', 10], [0, 2.04, 0.76]), rod('strap', [0.2, 0.2, 0.1, 'z', 8], [0, 2.04, 0.79]),
  rod('iron', [0.075, 0.075, 2.5, 'x', 5], [0, 2.7, 0]),
  twin(lathe('strap', [[0, 0.2], [0.27, 0.06], [0.2, -0.24], [0, -0.28]], 'y', [1.24, 2.6, 0.04], { sides: 7 })),
  lathe('drum', [[0, 3.78], [0.41, 3.77], [0.41, 3.12], [0, 3.09]], 'y', [0, 0, 0], { sides: 10 }),
  box('cream', [0.16, 0.16, 0.06], [-0.15, 3.56, 0.4], { cut: 0 }),
].flat(4);
