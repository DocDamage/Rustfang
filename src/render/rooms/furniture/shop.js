// What the shops, garages and stores are full of.
import { box, orbit, rod, row, twin } from '../../../parts/pieces.js';

const GOODS = ['rust', 'mustard', 'teal', 'cream', 'plum', 'sage'];

export const shelf = [
  twin(box('iron', [0.07, 2.3, 0.8], [1.36, 1.15, 0])), box('steel', [2.7, 2.1, 0.05], [0, 1.15, 0]),
  ...[0.14, 0.74, 1.34, 1.94].map((y) => box('iron', [2.7, 0.06, 0.82], [0, y, 0])),
  // Boxes and tins along every shelf, front and back.
  ...[0.17, 0.77, 1.37, 1.97].flatMap((y, level) => [-1, 1].flatMap((side) => (
    Array.from({ length: 6 }, (_, i) => {
      const color = GOODS[(i * 2 + level * 3 + (side > 0 ? 1 : 0)) % GOODS.length];
      const h = 0.3 + ((i * 7 + level * 5) % 4) * 0.05;
      return (i + level) % 3 === 2 ? rod(color, [0.13, 0.13, h, 'y', 10], [-1.08 + i * 0.43, y + h / 2, side * 0.21])
        : box(color, [0.34, h, 0.28], [-1.08 + i * 0.43, y + h / 2, side * 0.2], { cut: 0.01 });
    })))),
];

export const till = [
  box('wood', [2.6, 1.16, 0.95], [0, 0.58, 0], { cut: 0.03 }), box('cream', [2.72, 0.09, 1.07], [0, 1.2, 0]),
  row(5, [0.5, 0, 0], box('timber', [0.42, 0.86, 0.03], [0, 0.6, 0.49], { cut: 0.01 })),
  box('iron', [0.6, 0.34, 0.52], [0.62, 1.42, 0], { cut: 0.03, taper: [1, 0.7, -0.06] }),
  box('screen', [0.4, 0.18, 0.02], [0.62, 1.72, -0.05], { cut: 0, glow: true }),
  rod('iron', [0.025, 0.025, 0.2, 'y', 6], [0.62, 1.62, -0.05]),
  row(4, [0.12, 0, 0], rod('rust', [0.04, 0.04, 0.3, 'y', 8], [-0.7, 1.39, 0.2])),
  box('mustard', [0.52, 0.2, 0.34], [-0.7, 1.34, 0.2], { cut: 0.02 }),
];

export const freezer = [
  box('cream', [2.3, 0.94, 1.05], [0, 0.5, 0], { cut: 0.05 }), box('dark', [2.2, 0.12, 0.95], [0, 0.06, 0]),
  box('screen', [2.05, 0.06, 0.8], [0, 0.93, 0], { cut: 0, glow: true }),
  row(6, [0.33, 0, 0], box('teal', [0.26, 0.09, 0.62], [0, 0.98, 0], { cut: 0.02 })),
  twin(box('steel', [0.05, 0.12, 1.05], [1.13, 1.02, 0])), box('steel', [2.3, 0.12, 0.05], [0, 1.02, 0.5]),
  row(5, [0.4, 0, 0], box('steel', [0.3, 0.04, 0.02], [0, 0.3, 0.53], { cut: 0 })),
];

export const rack = [
  twin(rod('steel', [0.035, 0.035, 1.75, 'y', 6], [0.95, 0.9, 0])), twin(box('steel', [0.07, 0.05, 0.8], [0.95, 0.05,
    0])),
  rod('steel', [0.03, 0.03, 1.95, 'x', 6], [0, 1.75, 0]),
  ...Array.from({ length: 9 }, (_, i) => box(GOODS[(i * 5) % GOODS.length], [0.05 + (i % 3) * 0.02, 1, 0.6], [-0.78
    + i * 0.195, 1.16, 0], { taper: [1, 0.55, 0], cut: 0.01 })),
];

export const drum = [
  rod('teal', [0.36, 0.36, 1.05, 'y', 16], [0, 0.53, 0]),
  ...[0.06, 0.36, 0.7, 1].map((y) => rod('rust', [0.375, 0.375, 0.04, 'y', 16], [0, y, 0])),
  rod('iron', [0.05, 0.05, 0.05, 'y', 8], [0.18, 1.07, 0]), box('mustard', [0.3, 0.3, 0.01], [0, 0.55, 0.36],
    { cut: 0, turn: [0, 0, 0.785] }),
];

export const stack = [
  box('timber', [1.5, 0.14, 1.3], [0, 0.08, 0]), row(3, [0.62, 0, 0], box('wood', [0.1, 0.1, 1.3], [0, 0.18, 0])),
  box('wood', [0.7, 0.62, 0.62], [-0.36, 0.54, 0.32], { cut: 0.02 }),
  box('cream', [0.7, 0.62, 0.62], [0.36, 0.54, 0.3], { cut: 0.02 }),
  box('wood', [0.72, 0.62, 0.62], [0.3, 0.54, -0.34], { cut: 0.02 }),
  box('rust', [0.68, 0.62, 0.6], [-0.4, 0.54, -0.33], { cut: 0.02 }),
  box('wood', [0.78, 0.56, 0.72], [0.05, 1.13, 0], { cut: 0.02, turn: [0, 0.3, 0] }),
  orbit(2, 'y', box('paper', [0.1, 0.57, 0.01], [0.05, 1.13, 0.37], { cut: 0 })),
];
