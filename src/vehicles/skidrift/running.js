// Three wheels: two with knives on, and one that does all the work. Axles run along X.
import { band } from '../../parts/fittings.js';
import { box, lathe, orbit, plate, rod, twin } from '../../parts/pieces.js';
import { drum } from '../../parts/wheels.js';

const FRONT = { radius: 0.44, width: 0.26 };
const REAR = { radius: 0.58, width: 0.52 };

/** Slicks with a few grooves cut in, because somebody insisted. */
const slick = (radius, width, rim, cuts) => {
  const h = width / 2;
  const nick = (side) => orbit(cuts, 'x', box('seam', [h * 0.62, 0.012, radius * 0.07], [h * 0.42 * side, radius, 0],
    { cut: 0, turn: [0, 0.75 * side, 0] }), side > 0 ? 0 : Math.PI / cuts);
  return [
    lathe('rubber', [[rim, h * 0.84], [radius * 0.76, h], [radius * 0.92, h * 0.94], [radius, h * 0.6],
      [radius + 0.006, 0], [radius, -h * 0.6], [radius * 0.92, -h * 0.94], [radius * 0.76, -h], [rim, -h * 0.84]],
    'x', [0, 0, 0], { sides: 28 }),
    nick(1), nick(-1),
    lathe('rubber', [[radius * 0.9, 0.005], [radius * 0.9, -0.004], [radius * 0.7, -0.004], [radius * 0.7, 0.005],
      [radius * 0.9, 0.005]], 'x', [h, 0, 0], { sides: 30, decal: 'tyre' }),
  ];
};

/** Three scythes on the hub, swept back so that they do not catch on anything he wants to keep. */
const SCYTHE = plate('chrome', [[-0.05, 0.05], [0.06, 0.05], [0.13, 0.2], [0.12, 0.4], [0.03, 0.53], [0.05, 0.36],
  [0.0, 0.2]], [0.022, 0.008, 'x'], [FRONT.width / 2 + 0.075, 0, 0]);

const frontWheel = ({ radius, width }) => {
  const h = width / 2;
  const rim = radius * 0.7;
  return [
    slick(radius, width, rim, 16),
    lathe('shade', [[rim + 0.014, h * 0.86], [rim + 0.014, h * 1.0], [rim * 0.93, h * 1.0], [rim * 0.88, h * 0.4],
      [rim * 0.88, -h * 0.9], [rim + 0.012, -h * 0.9]], 'x', [0, 0, 0], { sides: 26 }),
    lathe('seam', [[0, h * 0.1], [rim * 0.9, h * 0.1], [rim * 0.9, 0], [0, 0]], 'x', [0, 0, 0], { sides: 20 }),
    // Drilled brake disc behind split spokes.
    lathe('steel', [[rim * 0.44, h * 0.3], [rim * 0.8, h * 0.3], [rim * 0.8, h * 0.18], [rim * 0.44, h * 0.18],
      [rim * 0.44, h * 0.3]], 'x', [0, 0, 0], { sides: 24 }),
    orbit(12, 'x', rod('seam', [0.012, 0.012, 0.006, 'x', 6], [h * 0.31, rim * 0.62, 0])),
    orbit(6, 'x', plate('gun', [[-0.035, rim * 0.18], [0.035, rim * 0.18], [0.075, rim * 0.92], [0.035, rim * 0.92],
      [0, rim * 0.45], [-0.035, rim * 0.92], [-0.075, rim * 0.92]], [0.035, 0.008, 'x'], [h * 0.72, 0, 0])),
    band('body', rim * 0.93, 0.028, 'x', [h * 0.98, 0, 0], 24),
    orbit(3, 'x', SCYTHE),
    orbit(3, 'x', box('shade', [0.03, 0.09, 0.08], [h + 0.09, 0.1, 0.01], { cut: 0.01 })),
    lathe('chrome', [[0, h + 0.17], [0.022, h + 0.15], [0.05, h + 0.1], [0.075, h + 0.04], [0.08, h * 0.3],
      [0, h * 0.3]], 'x', [0, 0, 0], { sides: 14 }),
    drum(rim, h),
  ];
};

/** The big one: a turbine-spoked disc one side, a sprocket the size of a dinner plate on the other. */
const rearWheel = ({ radius, width }) => {
  const h = width / 2;
  const rim = radius * 0.68;
  return [
    slick(radius, width, rim, 18),
    twin(lathe('body', [[rim + 0.016, h * 0.84], [rim + 0.016, h], [rim * 0.9, h], [rim * 0.84, h * 0.5]], 'x',
      [0, 0, 0], { sides: 28 })),
    lathe('gun', [[rim * 0.9, h * 0.9], [rim * 0.86, h * 0.3], [rim * 0.86, -h * 0.3], [rim * 0.9, -h * 0.9]], 'x',
      [0, 0, 0], { sides: 26 }),
    lathe('seam', [[0, h * 0.36], [rim * 0.88, h * 0.36], [rim * 0.88, -h * 0.36], [0, -h * 0.36]], 'x', [0, 0, 0],
      { sides: 22 }),
    orbit(9, 'x', plate('shade', [[-0.02, rim * 0.24], [0.05, rim * 0.24], [rim * 0.38, rim * 0.86],
      [rim * 0.2, rim * 0.92]], [0.045, 0.01, 'x'], [h * 0.62, 0, 0])),
    lathe('gun', [[0, h * 0.95], [rim * 0.12, h * 0.94], [rim * 0.2, h * 0.84], [rim * 0.32, h * 0.8],
      [rim * 0.34, h * 0.4], [0, h * 0.4]], 'x', [0, 0, 0], { sides: 18 }),
    lathe('body', [[0, h + 0.03], [rim * 0.09, h + 0.02], [rim * 0.13, h * 0.9], [0, h * 0.9]], 'x', [0, 0, 0],
      { sides: 6 }),
    orbit(5, 'x', rod('chrome', [0.018, 0.018, 0.03, 'x', 6], [h * 0.84, rim * 0.25, 0])),
    // Far side.
    lathe('chrome', [[rim * 0.62, -h * 0.72], [rim * 0.62, -h * 0.62], [rim * 0.4, -h * 0.62], [rim * 0.4, -h * 0.72],
      [rim * 0.62, -h * 0.72]], 'x', [0, 0, 0], { sides: 24 }),
    orbit(20, 'x', box('chrome', [0.024, 0.04, 0.034], [-h * 0.67, rim * 0.64, 0], { taper: [1, 0.4, 0], cut: 0 })),
    orbit(5, 'x', box('gun', [0.04, rim * 0.42, 0.06], [-h * 0.62, rim * 0.3, 0], { cut: 0.008 })),
    rod('steel', [0.07, 0.07, 0.1, 'x', 10], [-h * 0.8, 0, 0]),
  ];
};

export const RUNNING_PARTS = [
  // A shield on each shoulder. They still turn, and the knives turn with them.
  { name: 'frontWheel', mirror: true, axle: 'front', radius: FRONT.radius, shape: frontWheel(FRONT),
    car: { p: [0.86, FRONT.radius, 1.18] },
    bone: 'upperArm', bot: { p: [0.27, 0.0, 0], r: [0, 0, 0.2] }, delay: 0.08 },
  { name: 'rearWheel', axle: 'rear', radius: REAR.radius, shape: rearWheel(REAR), car: { p: [0, REAR.radius, -1.3] },
    bone: 'chest', bot: { p: [0, 0.12, -0.72], r: [0, Math.PI / 2, 0] }, delay: 0.16 },
];
