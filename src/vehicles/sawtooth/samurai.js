// The bike lends the teeth. All the weight on the sword side comes from the sidecar.
import { box, plate, rod, row, twin } from '../../parts/pieces.js';

const FIN = [
  plate('stripe', [[-0.05, 0.02], [0.05, -0.1], [0.38, 0.19], [0.34, 0.18], [0.5, 0.49], [0.17, 0.18]],
    [0.065, 0.009, 'z']),
  plate('body', [[0, 0.02], [0.06, -0.04], [0.26, 0.13], [0.2, 0.12], [0.48, 0.46]],
    [0.02, 0, 'z'], [0, 0, 0.038]),
  row(3, [0.07, 0.064, 0], plate('chrome', [[0, 0], [0.074, 0.01], [0.025, 0.069]],
    [0.035, 0, 'z'], [0.225, 0.028, 0])),
  rod('chrome', [0.046, 0.05, 0.11, 'z', 6], [0.04, 0.015, 0]),
];

// Slits down the horn grille. The chin ends in a single hooked tooth.
const VISOR = [
  plate('stripe', [[-0.18, 0.06], [0, 0.013], [0.18, 0.06], [0.104, -0.17], [0, -0.27], [-0.104, -0.17]],
    [0.065, 0.012, 'z']),
  twin(box('body', [0.035, 0.2, 0.063], [0.13, -0.03, 0.015], { turn: [0, 0, -0.34] }),
    row(3, [0.009, 0.048, 0], box('steel', [0.098, 0.021, 0.025], [0.058, -0.078, 0.035], { turn: [0, 0, 0.3] }))),
  plate('belly', [[-0.07, -0.12], [0, -0.18], [0.07, -0.12], [0, -0.33]], [0.045, 0.004, 'z'], [0, 0, 0.03]),
];

const SCUTES = [0, 1, 2].flatMap((i) => {
  const y = 0.12 - i * 0.16;
  const z = 0.045 - i * 0.044;
  return [
    plate(i === 1 ? 'stripe' : 'body', [[-0.33, 0.11], [0.21, 0.09], [0.29, -0.09], [-0.23, -0.11], [-0.43, -0.25]],
      [0.073, 0.012, 'z'], [0, y, z]),
    row(4, [0.095, 0, 0], rod('chrome', [0.023, 0.024, 0.026, 'z', 6], [-0.04, y, z + 0.04])),
    box('belly', [0.48, 0.022, 0.02], [-0.018, y - 0.05, z + 0.04]),
  ];
});

export const ARMOR = [
  { name: 'forkBlade', mirror: true, shape: FIN, car: { p: [0.18, 1.15, 0.92], r: [0.26, 1.53, 0] },
    bone: 'head', bot: { p: [0.075, 0.43, 0.2], r: [0, 0.24, 0] }, delay: 0.24 },
  { name: 'hornGrille', shape: VISOR, car: { p: [0, 0.82, 1.106] },
    bone: 'head', bot: { p: [0, 0.07, 0.234] }, delay: 0.12 },
  { name: 'chainSkirt', mirror: true, shape: [
    row(3, [0, -0.122, -0.034], box('stripe', [0.32, 0.145, 0.056], [0, 0, 0], { taper: [0.85, 1, 0] })),
    row(3, [0, -0.122, -0.034], box('body', [0.32, 0.04, 0.03], [0, -0.043, 0.028])),
    twin(row(3, [0, -0.122, -0.034], rod('chrome', [0.019, 0.02, 0.016, 'z', 6], [0.086, 0.012, 0.03]))),
  ], car: { p: [0.266, 0.78, -0.53], r: [0, 1.57, 0.3] },
    bone: 'pelvis', bot: { p: [0.203, -0.23, 0.347], r: [-0.52, 0.19, 0.13] }, delay: 0.17 },
];

export const SCABBARD = [
  { name: 'sidecarScales', shape: SCUTES, car: { p: [-0.75, 0.84, -0.46], r: [0, -1.57, -0.22] },
    bone: 'upperArmR', bot: { p: [-0.35, -0.01, 0.27], r: [-0.16, -0.62, -0.14] }, delay: 0.08 },
];
