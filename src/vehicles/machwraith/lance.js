// The spear. It rides along the frame, point first, and it is the only thing on him that is older than he is.
import { band, coils } from '../../parts/fittings.js';
import { box, lathe, loft, orbit, plate, rod, row, tube, twin } from '../../parts/pieces.js';

const UP = Math.PI / 2;

/** Runs along Z with the grip at the origin. The blade is a frame of steel round a line of light. */
const LANCE = [
  rod('ink', [0.026, 0.026, 2.1, 'z', 10], [0, 0, 0.1]),
  // Lacquer bands, the wrapped grip, and a counterweight that is a small turbine.
  ...[-0.86, -0.62, 0.42, 0.6, 0.78].map((z) => band('shade', 0.026, 0.04, 'z', [0, 0, z], 12)),
  coils('cord', 0.034, -0.2, 0.22, 12, 0.007, 'z', [0, 0, 0], 10),
  lathe('gun', [[0.02, -0.92], [0.05, -0.95], [0.058, -1.06], [0.04, -1.14], [0, -1.14]], 'z', [0, 0, 0],
    { sides: 14 }),
  orbit(5, 'z', plate('body', [[-1.12, 0.05], [-0.96, 0.05], [-1.02, 0.11], [-1.16, 0.13]], [0.012, 0.003, 'x'])),
  lathe('core', [[0, -1.14], [0.03, -1.145], [0.03, -1.15], [0, -1.15]], 'z', [0, 0, 0], { sides: 10, glow: true }),
  // Collar: two short horns, so that whatever goes on the end stays there.
  lathe('chrome', [[0.026, 1.0], [0.05, 1.04], [0.062, 1.12], [0.05, 1.18], [0.03, 1.2]], 'z', [0, 0, 0],
    { sides: 14 }),
  lathe('core', [[0.05, 1.1], [0.066, 1.11], [0.05, 1.12]], 'z', [0, 0, 0], { sides: 14, glow: true }),
  twin(plate('body', [[0.03, 1.08], [0.12, 1.12], [0.17, 1.24], [0.15, 1.32], [0.11, 1.22], [0.03, 1.18]],
    [0.03, 0.01, 'y'])),
  // Blade.
  twin(plate('chrome', [[0.018, 1.16], [0.066, 1.26], [0.05, 1.6], [0.0, 2.02], [0.0, 1.9], [0.018, 1.6]],
    [0.022, 0.008, 'y'])),
  box('core', [0.03, 0.014, 0.7], [0, 0, 1.53], { cut: 0, glow: true, taper: [1, 1, 0] }),
  row(3, [0, 0, 0.16], box('ink', [0.05, 0.026, 0.02], [0, 0, 1.42], { cut: 0 })),
  loft('chrome', [[1.86, [[-0.018, -0.012], [0.018, -0.012], [0.018, 0.012], [-0.018, 0.012]]],
    [2.1, [[-0.002, -0.002], [0.002, -0.002], [0.002, 0.002], [-0.002, 0.002]]]]),
  // The current gets there along the outside.
  tube('cable', [[0.03, 0.02, -0.9], [0.036, 0.02, -0.3]], 0.008, { sides: 5 }),
  tube('cable', [[0.036, 0.02, 0.3], [0.034, 0.03, 0.7], [0.04, 0.03, 1.04]], 0.008, { sides: 5 }),
  tube('cloth', [[0, -0.04, 0.96], [0.03, -0.14, 0.86], [-0.01, -0.22, 0.72], [0.03, -0.28, 0.56]], 0.018,
    { sides: 5 }),
];

export const LANCE_PARTS = [
  { name: 'lance', shape: LANCE, car: { p: [-0.32, 1.02, 0.34] },
    bone: 'foreArmR', bot: { p: [0, -1.0, 0], r: [UP - 0.3, 0, 0] }, delay: 0.26 },
];
