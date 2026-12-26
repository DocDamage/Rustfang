// Four wheels: slim in front, and at the back the reason nobody has read his number plate up close. Axles run along X.
import { band } from '../../parts/fittings.js';
import { box, lathe, orbit, plate, rod } from '../../parts/pieces.js';
import { drum } from '../../parts/wheels.js';

const FRONT = { radius: 0.42, width: 0.27, spokes: 8 };
const REAR = { radius: 0.5, width: 0.46, spokes: 8 };

/** Street rubber with a red line round it, and a bronze eight-spoke that stays out of the way of the brakes. */
const wheel = ({ radius, width, spokes }) => {
  const h = width / 2;
  const rim = radius * 0.68;
  const groove = (side) => orbit(20, 'x', box('seam', [h * 0.5, 0.012, radius * 0.05], [h * 0.5 * side, radius, 0],
    { cut: 0, turn: [0, 0.6 * side, 0] }), side > 0 ? 0 : Math.PI / 20);
  return [
    lathe('rubber', [[rim, h * 0.86], [radius * 0.78, h], [radius * 0.93, h * 0.94], [radius, h * 0.68],
      [radius + 0.004, 0], [radius, -h * 0.68], [radius * 0.93, -h * 0.94], [radius * 0.78, -h], [rim, -h * 0.86]],
    'x', [0, 0, 0], { sides: 28 }),
    groove(1), groove(-1), rod('seam', [radius + 0.007, radius + 0.007, 0.014, 'x', 28], [h * 0.16, 0, 0]),
    rod('seam', [radius + 0.007, radius + 0.007, 0.014, 'x', 28], [-h * 0.16, 0, 0]),
    band('silk', radius * 0.83, 0.02, 'x', [h * 0.985, 0, 0], 28),
    lathe('bronze', [[rim + 0.012, h * 0.86], [rim + 0.012, h * 1.02], [rim * 0.92, h * 1.02], [rim * 0.84, h * 0.3],
      [rim * 0.84, -h * 0.9], [rim + 0.012, -h * 0.9]], 'x', [0, 0, 0], { sides: 28 }),
    lathe('seam', [[0, h * 0.1], [rim * 0.88, h * 0.1], [rim * 0.88, 0], [0, 0]], 'x', [0, 0, 0], { sides: 20 }),
    // Slotted disc, and a red caliper holding on to it.
    lathe('steel', [[rim * 0.4, h * 0.26], [rim * 0.78, h * 0.26], [rim * 0.78, h * 0.16], [rim * 0.4, h * 0.16],
      [rim * 0.4, h * 0.26]], 'x', [0, 0, 0], { sides: 24 }),
    box('silk', [h * 0.2, rim * 0.3, rim * 0.6], [h * 0.28, rim * 0.58, 0], { cut: 0.012 }),
    orbit(spokes, 'x', plate('bronze', [[-0.018, rim * 0.16], [0.018, rim * 0.16], [0.03, rim * 0.9],
      [0.012, rim * 0.94], [-0.012, rim * 0.94], [-0.03, rim * 0.9]], [0.04, 0.008, 'x'], [h * 0.68, 0, 0])),
    lathe('bronze', [[0, h * 0.92], [rim * 0.14, h * 0.9], [rim * 0.2, h * 0.8], [rim * 0.28, h * 0.76],
      [rim * 0.3, h * 0.4], [0, h * 0.4]], 'x', [0, 0, 0], { sides: 16 }),
    lathe('shade', [[0, h * 1.02], [rim * 0.1, h], [rim * 0.12, h * 0.86], [0, h * 0.86]], 'x', [0, 0, 0],
      { sides: 6 }),
    orbit(5, 'x', rod('chrome', [0.013, 0.013, 0.022, 'x', 6], [h * 0.79, rim * 0.22, 0]), 0.3),
    drum(rim, h),
  ];
};

export const RUNNING_PARTS = [
  { name: 'frontWheel', mirror: true, axle: 'front', radius: FRONT.radius, shape: wheel(FRONT),
    car: { p: [0.8, FRONT.radius, 1.6] },
    bone: 'calf', bot: { p: [0.27, -0.6, -0.14] }, delay: 0.22 },
  { name: 'rearWheel', mirror: true, axle: 'rear', radius: REAR.radius, shape: wheel(REAR),
    car: { p: [0.84, REAR.radius, -1.35] },
    bone: 'pelvis', bot: { p: [0.6, -0.02, -0.52], r: [0, 0.95, 0.12] },
    gear: { bone: 'foot', p: [0.02, 0.14, -0.62], r: [0, 0, 0] }, delay: 0.16 },
];
