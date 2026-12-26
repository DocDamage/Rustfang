import { box, orbit, plate, ring, rod, row, scaled, twin } from '../../parts/pieces.js';

// The same escutcheon is stamped into the grille, shield, cleaver and helmet.
export const lock = (size) => scaled(size,
  rod('shade', [0.61, 0.61, 0.19, 'z', 24]),
  ring('brass', [0.57, 0.066, 'z', 24], [0, 0, 0.09]),
  ring('trim', [0.49, 0.034, 'z', 24], [0, 0, 0.14]),
  orbit(8, 'z', box('trim', [0.085, 0.2, 0.1], [0, 0.41, 0.15], { cut: 0.013 })),
  orbit(8, 'z', rod('brass', [0.03, 0.03, 0.055, 'z', 6], [0, 0.565, 0.15]), Math.PI / 8),
  rod('trim', [0.33, 0.38, 0.11, 'z', 20], [0, 0, 0.16]),
  ring('brass', [0.29, 0.016, 'z', 20], [0, 0, 0.22]),
  rod('seam', [0.1, 0.1, 0.028, 'z', 10], [0, 0.07, 0.224]),
  plate('seam', [[-0.047, 0.06], [0.047, 0.06], [0.086, -0.21], [-0.086, -0.21]], [0.025, 0, 'z'],
    [0, 0, 0.224]),
);

export const crest = [
  twin(plate('trim', [[0, 0], [0.51, 0.15], [0.74, 0.38], [0.67, 0.62], [0.6, 0.39],
    [0.43, 0.32], [0, 0.17]], [0.105, 0.016, 'z']),
    plate('brass', [[0.08, 0.066], [0.56, 0.22], [0.61, 0.29], [0.4, 0.23]], [0.025, 0.006, 'z'],
      [0, 0, 0.056])),
  ring('trim', [0.21, 0.045, 'z', 18], [0, 0.29, 0]),
  lock(0.23),
];

export const buckler = [
  rod('body', [0.67, 0.66, 0.17, 'z', 12]),
  ring('trim', [0.67, 0.044, 'z', 12], [0, 0, -0.04]),
  orbit(4, 'z', box('brass', [0.13, 0.41, 0.24], [0, 0.47, 0], { cut: 0.02 })),
  orbit(8, 'z', rod('trim', [0.031, 0.031, 0.065, 'z', 6], [0, 0.59, 0.111])),
  ...lock(0.65).map((piece) => ({ ...piece, at: [piece.at[0], piece.at[1], piece.at[2] + 0.09] })),
];

// Twin edges carried as the bevel on the cargo doors.
export const blade = [
  rod('iron', [0.074, 0.074, 1.15, 'y', 9], [0, 0.21, 0]),
  row(9, [0, 0.085, 0], rod('cord', [0.084, 0.084, 0.05, 'y', 9], [0, 0.11, 0])),
  rod('trim', [0.104, 0.104, 0.15, 'y', 8], [0, -0.37, 0]),
  box('trim', [0.67, 0.105, 0.22], [0.08, 0.59, 0], { cut: 0.021 }),
  plate('trim', [[-0.2, 0.6], [0.27, 0.6], [0.51, 0.87], [0.51, 2.29], [-0.2, 2.52]],
    [0.17, 0.024, 'z']),
  plate('body', [[-0.13, 0.64], [0.24, 0.64], [0.39, 0.89], [0.39, 2.2], [-0.13, 2.4]],
    [0.188, 0.018, 'z']),
  row(3, [0, 0.17, 0], box('trim', [0.3, 0.043, 0.21], [0.13, 1.92, 0], { turn: [0, 0, 0.4] })),
  ...lock(0.36).filter((piece) => !piece.spin)
    .map((piece) => ({ ...piece, at: [piece.at[0] + 0.1, piece.at[1] + 1.13, piece.at[2] + 0.09] })),
];
