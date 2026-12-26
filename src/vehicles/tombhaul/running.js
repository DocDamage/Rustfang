// Tyres taller than most people, on wheels to match. Same format as nose.js. Axles run along X.
import { band } from '../../parts/fittings.js';
import { box, lathe, orbit, rod } from '../../parts/pieces.js';
import { drum } from '../../parts/wheels.js';

export const BIG_WHEEL = { radius: 0.88, width: 0.66 };

/** Paddles, not tread: two rows of chevrons that dig. */
const paddles = (radius, h, side) => orbit(13, 'x', box('rubber', [h * 0.98, 0.13, 0.13],
  [h * 0.48 * side, radius - 0.01, 0], { turn: [0, 0.5 * side, 0], taper: [0.92, 0.7, 0], cut: 0.018 }),
side > 0 ? 0 : Math.PI / 13);

function bigWheel({ radius, width }) {
  const h = width / 2;
  const rim = radius * 0.52;
  const lug = radius - 0.05;
  return [
    lathe('rubber', [[rim, h * 0.82], [radius * 0.66, h], [radius * 0.84, h * 0.98], [lug * 0.98, h * 0.82],
      [lug, h * 0.5],
      [lug, -h * 0.5], [lug * 0.98, -h * 0.82], [radius * 0.84, -h * 0.98], [radius * 0.66, -h], [rim, -h * 0.82]], 'x',
    [0, 0, 0], { sides: 26 }),
    paddles(radius, h, 1), paddles(radius, h, -1),
    // Shoulder blocks down the walls, and white letters.
    orbit(13, 'x', box('dark', [0.05, 0.17, 0.12], [h * 0.96, radius * 0.86, 0], { cut: 0.012 }), 0.12),
    lathe('rubber', [[radius * 0.81, 0.006], [radius * 0.81, -0.004], [radius * 0.58, -0.004], [radius * 0.58, 0.006],
      [radius * 0.81, 0.006]], 'x', [h * 1.0, 0, 0], { sides: 30, decal: 'tyre' }),
    // Bone-white rim, deep dish, orange bead lock.
    lathe('bone', [[rim + 0.015, h * 0.86], [rim + 0.015, h * 0.96], [rim * 0.93, h * 0.96], [rim * 0.84, h * 0.3],
      [rim * 0.84, -h * 0.9], [rim + 0.012, -h * 0.9]], 'x', [0, 0, 0], { sides: 24 }),
    band('hot', rim * 0.93, 0.05, 'x', [h * 0.95, 0, 0], 24),
    orbit(12, 'x', rod('steel', [0.022, 0.022, 0.03, 'x', 6], [h * 0.99, rim * 0.985, 0])),
    // Five finger bones for spokes, meeting at a planetary hub.
    lathe('seam', [[0, h * 0.12], [rim * 0.86, h * 0.12], [rim * 0.86, 0], [0, 0]], 'x', [0, 0, 0], { sides: 18 }),
    orbit(5, 'x', box('bone', [0.09, rim * 0.62, 0.09], [h * 0.4, rim * 0.5, 0], { cut: 0.025 })),
    orbit(5, 'x', box('bone', [0.11, 0.1, 0.15], [h * 0.4, rim * 0.76, 0], { cut: 0.035 })),
    orbit(5, 'x', box('steel', [0.05, rim * 0.5, 0.05], [h * 0.26, rim * 0.5, 0], { cut: 0 }), Math.PI / 5),
    lathe('steel', [[0, h * 0.86], [rim * 0.14, h * 0.84], [rim * 0.24, h * 0.7], [rim * 0.33, h * 0.66],
      [rim * 0.36, h * 0.2],
      [0, h * 0.2]], 'x', [0, 0, 0], { sides: 18 }),
    lathe('hot', [[0, 0.05], [rim * 0.1, 0.045], [rim * 0.16, 0], [0, 0]], 'x', [h * 0.85, 0, 0], { sides: 12 }),
    orbit(6, 'x', rod('chrome', [0.02, 0.02, 0.04, 'x', 6], [h * 0.7, rim * 0.27, 0])),
    drum(rim, h),
  ];
}

const { radius } = BIG_WHEEL;

export const RUNNING_PARTS = [
  // Shoulders, and they still turn.
  { name: 'frontWheel', mirror: true, axle: 'front', radius, shape: bigWheel(BIG_WHEEL),
    car: { p: [1.2, radius, 1.55] },
    bone: 'upperArm', bot: { p: [0.36, -0.02, -0.04], r: [0, 0, 0.16] }, delay: 0.1 },
  // And a hump.
  { name: 'rearWheel', mirror: true, axle: 'rear', radius, shape: bigWheel(BIG_WHEEL), car: { p: [1.2, radius, -1.55] },
    bone: 'chest', bot: { p: [0.72, 0.18, -0.98], r: [0, Math.PI / 2 + 0.38, 0] }, delay: 0.2 },
];
