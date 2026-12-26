// A crossed pair of cleavers crowns the toque. The grilles from the kitchen make a smoking moustache.
import { box, plate, ring, rod, row, twin } from '../../parts/pieces.js';

const CLEAVERS = [
  twin(
    box('trim', [0.67, 0.081, 0.075], [0.054, 0.027, 0], { turn: [0, 0, 0.57] }),
    plate('tin', [[0.16, 0.1], [0.324, 0.04], [0.71, 0.285], [0.68, 0.57], [0.28, 0.29]],
      [0.075, 0.012, 'z']),
    plate('tooth', [[0.236, 0.114], [0.324, 0.04], [0.71, 0.285], [0.71, 0.369]],
      [0.02, 0, 'z'], [0, 0, 0.038]),
    rod('trim', [0.045, 0.045, 0.025, 'z', 8], [0.578, 0.419, 0.038])),
  ring('mustard', [0.092, 0.028, 'z', 10], [0, 0, 0.087]),
  rod('ember', [0.064, 0.064, 0.094, 'z', 10], [0, 0, 0.037], { glow: true }),
];

const STOVE = [
  box('trim', [0.358, 0.173, 0.077], [0, 0, 0], { cut: 0.035 }),
  row(5, [0.052, 0, 0], box('ember', [0.025, 0.103, 0.022], [0, 0, 0.042], { glow: true })),
  twin(plate('tooth', [[0.106, 0.126], [0.29, 0.058], [0.495, 0.225], [0.47, 0.051], [0.293, -0.064], [0.14, 0]],
    [0.054, 0.008, 'z'], [0, 0, -0.025], { turn: [0, 0.5, 0] }),
    rod('mustard', [0.046, 0.046, 0.147, 'z', 8], [0.151, 0.053, -0.045])),
];

const SHIELD = [0, 1, 2].flatMap((i) => {
  const y = 0.235 - 0.222 * i;
  const z = 0.079 - 0.06 * i;
  return [
    box(i === 0 ? 'body' : 'trim', [0.91, 0.282, 0.11], [0, y, z], { cut: 0.033, taper: [0.89, 1, 0] }),
    box('tooth', [0.882, 0.054, 0.043], [0, y - 0.089, z + 0.051]),
    row(6, [0.074, 0, 0], box('iron', [0.048, 0.102, 0.026], [0, y + 0.017, z + 0.053], { turn: [0, 0, 0.35] })),
    twin(rod('mustard', [0.039, 0.05, 0.04, 'z', 6], [0.318, y + 0.017, z + 0.055])),
  ];
});

export const ARMOR = [
  { name: 'cleaverSign', shape: CLEAVERS, car: { p: [0, 4.344, 1.883] },
    bone: 'head', bot: { p: [0, 0.633, 0.425], r: [-0.07, 0, 0] }, delay: 0.22 },
  { name: 'stoveGrille', shape: STOVE, car: { p: [0, 1.22, 2.861] },
    bone: 'head', bot: { p: [0, 0.043, 0.652] }, delay: 0.16 },
  { name: 'heatShield', mirror: true, shape: SHIELD, car: { p: [0.582, 2.147, -2.73], r: [0, 3.142, 0] },
    bone: 'upperArm', bot: { p: [0.355, 0.005, 0.609], r: [-0.39, 0.49, 0.17] }, delay: 0.09 },
  // A single bar above the windscreen holds both sides of the apron.
  { name: 'kilnApron', shape: [
    box('trim', [1.538, 0.079, 0.082], [0, 0.07, -0.062]),
    twin(
      row(3, [0, -0.158, -0.052], box('tin', [0.533, 0.192, 0.085], [0.536, 0, 0], { cut: 0.018 })),
      row(3, [0, -0.158, -0.052], box('shade', [0.536, 0.073, 0.027], [0.536, -0.043, 0.045])),
      row(3, [0, -0.158, -0.052], rod('mustard', [0.027, 0.037, 0.028, 'z', 6], [0.37, 0.033, 0.05])),
      row(3, [0, -0.158, -0.052], rod('mustard', [0.027, 0.037, 0.028, 'z', 6], [0.705, 0.033, 0.05]))),
  ], car: { p: [0, 2.48, 2.548], r: [-0.74, 0, 0] },
    bone: 'pelvis', bot: { p: [0, -0.54, 1.071], r: [-0.34, 0, 0] }, delay: 0.08 },
];
