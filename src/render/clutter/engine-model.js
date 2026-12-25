// A V8 that has just left its owner: block, two banks of cylinders, pipes snapped short and a fan still on the front.
// It lies on y = 0 with the fan toward +z.
import { box, orbit, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const BANK = [0, 0, -0.72]; // how far each bank leans out

export const engine = [
  box('dark', [0.62, 0.24, 1.2], [0, 0.14, 0], { cut: 0.06 }),
  box('iron', [0.72, 0.5, 1.3], [0, 0.48, 0], { cut: 0.08 }),
  row(4, [0, 0, 0.3], box('dark', [0.76, 0.06, 0.08], [0, 0.36, 0], { cut: 0 })),
  // Heads and covers, leaning away from each other.
  twin(box('steel', [0.4, 0.3, 1.28], [0.42, 0.84, 0], { turn: BANK, cut: 0.04 })),
  twin(box('rust', [0.32, 0.16, 1.2], [0.56, 0.98, 0], { turn: BANK, cut: 0.05 })),
  twin(row(4, [0, 0, 0.3], rod('steel', [0.035, 0.035, 0.1, 'y', 6], [0.62, 1.05, 0], { turn: BANK }))),
  // Exhaust stubs, torn off at different lengths.
  ...[-0.45, -0.15, 0.15, 0.45].map((z, i) => twin(tube('iron', [[0.6, 0.66, z], [0.84, 0.6, z],
    [0.94, 0.4 - (i % 2) * 0.1, z + 0.06]], 0.062, { sides: 8 }))),
  // Between the banks: intake, a blower and two trumpets.
  box('dark', [0.4, 0.2, 1.0], [0, 0.92, 0], { cut: 0.03 }),
  box('steel', [0.42, 0.26, 0.72], [0, 1.14, 0], { cut: 0.08 }),
  row(5, [0, 0, 0.14], box('dark', [0.44, 0.2, 0.03], [0, 1.15, 0], { cut: 0 })),
  row(2, [0, 0, 0.32], rod('steel', [0.13, 0.09, 0.16, 'y', 12], [0, 1.34, 0])),
  // Front: pulleys, belt and a bent fan.
  rod('steel', [0.17, 0.17, 0.08, 'z', 14], [0, 0.42, 0.7]), rod('steel', [0.11, 0.11, 0.08, 'z', 12], [0, 1.1, 0.5]),
  ring('dark', [0.2, 0.025, 'z', 16], [0, 0.42, 0.72]), rod('iron', [0.06, 0.06, 0.26, 'z', 8], [0, 0.72, 0.76]),
  orbit(6, 'z', box('rust', [0.12, 0.34, 0.03], [0, 0.25, 0.86], { turn: [0.3, 0.4, 0], cut: 0 })).flat(4)
    .map((piece) => ({ ...piece, at: [piece.at[0], piece.at[1] + 0.72, piece.at[2]] })),
  // Whatever was holding it in.
  twin(box('iron', [0.2, 0.08, 0.16], [0.44, 0.3, 0.4], { cut: 0.01 })),
  tube('dark', [[0.1, 0.8, -0.6], [0.3, 0.9, -0.85], [0.2, 0.5, -1.05], [0.35, 0.2, -1.1]], 0.04, { sides: 6 }),
  tube('rust', [[-0.2, 0.6, -0.62], [-0.35, 0.7, -0.9], [-0.3, 0.3, -1.0]], 0.03, { sides: 6 }),
  rod('iron', [0.1, 0.1, 0.4, 'z', 10], [0, 0.4, -0.8]),
];
