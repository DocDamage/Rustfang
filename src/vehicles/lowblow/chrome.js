import { bar } from '../../parts/fittings.js';
import { arc, box, plate, rod, row, tube, twin } from '../../parts/pieces.js';

// Stamped through the nose and repeated on the trunk.
export const diamond = [
  twin(plate('chrome', [[0, -0.28], [0.16, 0], [0, 0.28], [0, 0.16], [0.092, 0], [0, -0.16]],
    [0.064, 0.009, 'z'])),
];

export const horns = twin(
  plate('chrome', [[0.09, -0.06], [0.38, 0.043], [0.64, 0.32], [0.55, 0.025],
    [0.32, -0.1], [0.11, -0.145]], [0.064, 0.008, 'z']),
  rod('steel', [0.045, 0.045, 0.038, 'z', 6], [0.21, -0.049, 0.037]),
);

// The chrome bumper returns sweep back to the front wheels. The ram is a sickle's grip.
export const sickle = [
  rod('body', [0.061, 0.051, 0.79, 'x', 10]),
  row(7, [0.074, 0, 0], rod('shade', [0.063, 0.063, 0.04, 'x', 10])),
  ...[-1, 1].map((side) => rod('chrome', [0.075, 0.075, 0.09, 'x', 10], [side * 0.35, 0, 0])),
  plate('chrome', [[0.28, -0.065], [0.31, 0.13], [0.45, 0.097], [0.53, -0.04], [0.49, -0.33],
    [0.36, -0.54], [0.11, -0.76], [0.23, -0.48], [0.294, -0.27]], [0.075, 0.014, 'y']),
  tube('steel', [[0.43, 0.04, -0.04], [0.43, 0.04, -0.27], [0.34, 0.04, -0.45]], 0.015),
  rod('iron', [0.047, 0.047, 0.12, 'y', 8], [0.41, 0, -0.028]),
];

export function arch(r) {
  return [
    plate('trim', [...arc(0, 0, r + 0.129, 19, 161, 10), ...arc(0, 0, r + 0.043, 161, 19, 10)],
      [0.31, 0.01, 'x']),
    tube('chrome', arc(0, 0, r + 0.065, 19, 161, 12).map(([z, y]) => [0.16, y, z]), 0.016),
  ];
}

export const hydraulic = [
  bar('chrome', [0, 0, 0], [0, 0.35, -0.4], 0.085, 9),
  bar('steel', [0, 0.32, -0.36], [0, 0.56, -0.63], 0.054, 9),
  bar('chrome', [0, 0, 0], [0, 0, 1.39], 0.061, 10),
  ...[[0, 0, 0], [0, 0, 1.36], [0, 0.56, -0.63]].map((at) => [
    rod('iron', [0.092, 0.092, 0.14, 'x', 10], at),
    rod('chrome', [0.061, 0.061, 0.184, 'x', 6], at),
  ]),
];

export const lamps = [
  box('chrome', [0.57, 0.28, 0.16], [0, 0, 0], { cut: 0.062 }),
  box('seam', [0.52, 0.24, 0.09], [0, 0, 0.061], { cut: 0.044 }),
  twin(rod('chrome', [0.115, 0.108, 0.05, 'z', 12], [0.119, 0, 0.107]),
    rod('lamp', [0.085, 0.093, 0.06, 'z', 12], [0.119, 0, 0.124], { glow: true })),
];
