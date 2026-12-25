// Wheels, and the gas burners that drive him. Same format as sides.js. Axles run along X.
import { lathe, orbit, shifted } from '../../parts/pieces.js';
import { tyre } from '../../parts/wheels.js';
import { inside, onBall } from './place.js';
import { band, box, rod, tube } from './stock.js';

/** A commercial steel wheel with hand holes, dished by `dish`, and a pie tin for a hubcap. */
const steelWheel = (radius, h, dish) => {
  const rim = radius * 0.62;
  return [
    lathe('cream', [[rim + 0.014, h * 0.8], [rim + 0.014, h * 1.03], [rim * 0.94, h * 1.03], [rim * 0.88, dish],
      [rim * 0.6, dish + 0.03], [rim * 0.3, dish + 0.03], [rim * 0.3, dish - 0.03], [rim * 0.88, dish - 0.05],
      [rim * 0.88, -h * 0.9], [rim + 0.01, -h * 0.9]], 'x', [0, 0, 0], { sides: 20 }),
    orbit(8, 'x', rod('seam', [0.032, 0.032, 0.02, 'x', 6], [dish + 0.016, rim * 0.74, 0])),
    // Nuts, hub and pie tin.
    orbit(8, 'x', rod('steel', [0.018, 0.018, 0.04, 'x', 5], [dish + 0.045, rim * 0.5, 0]), 0.39),
    lathe('chrome', [[0, dish + 0.11], [rim * 0.24, dish + 0.11], [rim * 0.28, dish + 0.13], [rim * 0.38, dish + 0.03],
      [0, dish + 0.03]], 'x', [0, 0, 0], { sides: 14 }),
    orbit(6, 'x', box('body', [0.014, rim * 0.16, rim * 0.05], [dish + 0.115, rim * 0.12, 0], { cut: 0 })),
    // Brake drum, seen from behind.
    rod('iron', [rim * 0.8, rim * 0.8, 0.04, 'x', 14], [-h * 0.7, 0, 0]),
    orbit(6, 'x', box('dark', [0.03, 0.09, 0.03], [-h * 0.84, rim * 0.5, 0])),
  ];
};

const FRONT_WHEEL = [tyre(0.48, 0.32, 0.3, 18), steelWheel(0.48, 0.16, 0.06)];

/** The inner twin: just rubber and tread, since the outer one hides its walls. */
const innerTyre = (radius, h) => [
  lathe('rubber', [[0.3, h], [radius * 0.92, h], [radius, h * 0.6], [radius, -h * 0.6], [radius * 0.92, -h], [0.3, -h]],
    'x', [0, 0, 0], { sides: 20 }),
  [1, -1].map((side) => orbit(14, 'x', box('dark', [h * 0.7, 0.03, 0.1], [h * 0.42 * side, radius, 0],
    { turn: [0, 0.35 * side, 0] }), side * 0.11)),
];

// Two tyres on one hub, the way anything this heavy has to be.
const DUALS = [
  shifted([0.17, 0, 0], tyre(0.48, 0.28, 0.3, 18)), shifted([-0.17, 0, 0], innerTyre(0.48, 0.14)),
  steelWheel(0.48, 0.3, 0.1),
];

const BURNER = [
  lathe('iron', [[0.12, 0.2], [0.21, 0.17], [0.22, 0.03], [0.16, -0.12], [0.14, -0.22], [0.08, -0.22], [0.12, -0.02]],
    'z',
    [0, 0, 0], { sides: 14 }),
  // Petals round the ring, a pan stand over it and jets underneath.
  orbit(10, 'z', box('steel', [0.1, 0.022, 0.2], [0, 0.2, 0.11], { turn: [0.14, 0, 0], cut: 0.006 })),
  orbit(5, 'z', box('iron', [0.024, 0.15, 0.03], [0, 0.13, 0.215], { cut: 0.006 })),
  orbit(8, 'z', rod('brass', [0.014, 0.02, 0.05, 'z', 5], [0.1, 0, 0.1])),
  lathe('ember', [[0, 0.07], [0.07, 0.05], [0.115, 0.0], [0, -0.02]], 'z', [0, 0, 0], { glow: true }),
  band('copper', 0.19, 0.04, 'z', [0, 0, -0.1]), rod('steel', [0.09, 0.09, 0.12, 'z', 12], [0, 0, -0.26]),
  orbit(3, 'z', tube('copper', [[0, 0.17, -0.1], [0, 0.235, -0.02], [0, 0.225, 0.08]], 0.014, { sides: 5 })),
  tube('copper', [[0, 0, -0.3], [0, 0.06, -0.38], [0.0, 0.18, -0.34], [0.0, 0.2, -0.2]], 0.034),
];

export const RUNNING_PARTS = [
  { name: 'frontWheel', mirror: true, axle: 'front', radius: 0.48, shape: FRONT_WHEEL, car: { p: [0.9, 0.48, 2.0] },
    bone: 'foreArm', bot: { p: [0, 0.02, -0.42] }, gear: inside([0.6, 0.2, 0.2]), delay: 0.1 },
  { name: 'rearWheel', mirror: true, axle: 'rear', radius: 0.48, shape: DUALS, car: { p: [0.82, 0.48, -1.5] },
    bone: 'calf', bot: { p: [0.4, -0.3, -0.06] }, gear: onBall('x', 90, 0, { radius: 1.16 }), delay: 0.2 },
  { name: 'jet', mirror: true, shape: BURNER, car: { p: [0.86, 0.62, -2.72], r: [0, Math.PI, 0] },
    bone: 'chest', bot: { p: [0.5, -0.99, -0.92], r: [1.26, 0.05, 3.13] },
    gear: inside([0.5, -0.5, -0.4]), delay: 0.18 },
];
