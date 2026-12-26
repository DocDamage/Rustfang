// Two wheels that would sooner be propellers. Axles run along X.
import { band } from '../../parts/fittings.js';
import { box, lathe, orbit, plate, rod, twin } from '../../parts/pieces.js';

export const FRONT = { radius: 0.44, width: 0.2 };
export const REAR = { radius: 0.52, width: 0.3 };

/** Round-shouldered tyre with swept nicks, for something that is on its side half the time. */
const slick = (radius, width, rim, cuts) => {
  const h = width / 2;
  const nick = (side) => orbit(cuts, 'x', box('seam', [h * 0.7, 0.012, radius * 0.05], [h * 0.4 * side,
    radius * 0.985, 0], { cut: 0, turn: [0, 0.9 * side, -0.2 * side] }), side > 0 ? 0 : Math.PI / cuts);
  return [
    lathe('rubber', [[rim, h * 0.8], [radius * 0.8, h], [radius * 0.92, h * 0.82], [radius * 0.985, h * 0.42],
      [radius, 0], [radius * 0.985, -h * 0.42], [radius * 0.92, -h * 0.82], [radius * 0.8, -h], [rim, -h * 0.8]],
    'x', [0, 0, 0], { sides: 30 }), nick(1), nick(-1),
    // One hard teal line round each wall, so that it draws a circle when it turns.
    twin(lathe('haze', [[radius * 0.83, 0.004], [radius * 0.83, -0.004], [radius * 0.8, -0.004], [radius * 0.8, 0.004],
      [radius * 0.83, 0.004]], 'x', [h * 0.98, 0, 0], { sides: 28, glow: true })),
  ];
};

/** Compressor blades instead of spokes, round something that glows. */
const face = (rim, h, blades) => [
  lathe('body', [[rim + 0.014, h * 0.82], [rim + 0.014, h], [rim * 0.94, h * 1.02], [rim * 0.9, h * 0.6]], 'x',
    [0, 0, 0], { sides: 28 }),
  lathe('seam', [[0, h * 0.14], [rim * 0.92, h * 0.14], [rim * 0.92, 0], [0, 0]], 'x', [0, 0, 0], { sides: 22 }),
  orbit(blades, 'x', plate('gun', [[-0.02, rim * 0.34], [0.035, rim * 0.34], [rim * 0.3, rim * 0.9],
    [rim * 0.12, rim * 0.93]], [0.02, 0.006, 'x'], [h * 0.52, 0, 0], { turn: [0, 0, 0] })),
  orbit(blades, 'x', box('steel', [0.03, rim * 0.46, 0.012], [h * 0.4, rim * 0.64, 0.03], { cut: 0 }), 0.12),
  lathe('ink', [[rim * 0.44, h * 0.84], [rim * 0.4, h * 0.94], [rim * 0.3, h * 0.96], [rim * 0.3, h * 0.3],
    [rim * 0.44, h * 0.3]], 'x', [0, 0, 0], { sides: 22 }),
  lathe('core', [[0, h * 0.9], [rim * 0.18, h * 0.88], [rim * 0.3, h * 0.7], [0, h * 0.6]], 'x', [0, 0, 0],
    { sides: 18, glow: true }),
  // Three-armed guard over the light, like a claw round a stone.
  orbit(3, 'x', plate('shade', [[-0.02, -0.02], [0.02, -0.02], [0.035, rim * 0.4], [0.0, rim * 0.5],
    [-0.02, rim * 0.4]], [0.022, 0.006, 'x'], [h * 0.98, 0, 0])),
  rod('chrome', [0.022, 0.026, 0.03, 'x', 8], [h * 1.02, 0, 0]),
  orbit(6, 'x', rod('chrome', [0.01, 0.01, 0.014, 'x', 6], [h * 0.95, rim * 0.36, 0]), 0.5),
];

const wheel = ({ radius, width }, blades, cuts) => {
  const h = width / 2;
  const rim = radius * 0.74;
  return [
    slick(radius, width, rim, cuts),
    lathe('gun', [[rim * 0.92, h * 0.8], [rim * 0.86, h * 0.2], [rim * 0.86, -h * 0.2], [rim * 0.92, -h * 0.8]], 'x',
      [0, 0, 0], { sides: 26 }),
    twin(...face(rim, h, blades).flat()),
  ];
};

/** What the big one is driven by, on the side nobody sees until he turns round. */
const RING_GEAR = [
  band('chrome', 0.245, 0.03, 'x', [REAR.width / 2 + 0.012, 0, 0], 26),
  orbit(24, 'x', box('chrome', [0.02, 0.026, 0.03], [REAR.width / 2 + 0.012, 0.272, 0],
    { taper: [1, 0.4, 0], cut: 0 })),
];

export const RUNNING_PARTS = [
  // On the robot it is the first thing you hit, which is what it is for.
  { name: 'frontWheel', axle: 'front', radius: FRONT.radius, shape: wheel(FRONT, 14, 16),
    car: { p: [0, FRONT.radius, 1.62] },
    bone: 'chest', bot: { p: [0, -0.06, 0.4], r: [0, -Math.PI / 2, 0] }, delay: 0.1 },
  { name: 'rearWheel', axle: 'rear', radius: REAR.radius, shape: [wheel(REAR, 16, 18), RING_GEAR],
    car: { p: [0, REAR.radius, -1.05] },
    bone: 'chest', bot: { p: [0, -0.1, -0.44], r: [0, Math.PI / 2, 0] }, delay: 0.16 },
];
