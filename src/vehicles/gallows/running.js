// Wheels, exhaust stacks and the jets in their mouths. Same format as nose.js. Axles run along X.
import { box, lathe, orbit, rod, row, tube } from '../../parts/pieces.js';
import { drum, tyre } from '../../parts/wheels.js';
import { band } from '../../parts/fittings.js';
import { sides } from './sides.js';

const UP = Math.PI / 2;

/** The rim's barrel. Its outline is closed, because an open one is taken for a solid and shows no inside. */
const barrel = (rim, h) => lathe('cream', [[rim + 0.012, h * 1.03], [rim + 0.012, -h * 0.9], [rim * 0.84, -h * 0.9],
  [rim * 0.86, h * 0.6], [rim * 0.92, h * 1.03], [rim + 0.012, h * 1.03]], 'x', [0, 0, 0], { sides: 20 });

/** A pressed-steel truck wheel in cream. `dish` pushes the centre in or out. */
function truckWheel(radius, width, dish) {
  const h = width / 2;
  const rim = radius * 0.62;
  const face = h * dish;
  return [
    tyre(radius, width, rim, 17),
    barrel(rim, h),
    lathe('cream', [[0, face + 0.02], [rim * 0.4, face + 0.02], [rim * 0.62, face - 0.02], [rim * 0.87, face + 0.02],
      [rim * 0.87, face - 0.03], [0, face - 0.03]], 'x', [0, 0, 0], { sides: 18 }),
    // Hand holes, a ring of nuts and a dented hubcap.
    orbit(5, 'x', rod('seam', [rim * 0.15, rim * 0.15, 0.03, 'x', 8], [face - 0.008, rim * 0.66, 0])),
    orbit(6, 'x', box('steel', [0.035, 0.032, 0.032], [face + 0.03, rim * 0.4, 0], { cut: 0 }), 0.2),
    lathe('chrome', [[0, 0.075], [rim * 0.1, 0.07], [rim * 0.24, 0.045], [rim * 0.3, 0.01], [rim * 0.3, 0], [0, 0]],
      'x', [face + 0.015, 0, 0], { sides: 14 }),
    lathe('body', [[0, 0.084], [rim * 0.1, 0.078], [rim * 0.1, 0.06], [0, 0.06]], 'x', [face + 0.015, 0, 0],
      { sides: 12 }),
    drum(rim, h),
  ];
}

/** The inner wheel of a pair: nobody sees its face on the truck, so it is plain steel. */
const innerWheel = (radius, width) => {
  const h = width / 2;
  const rim = radius * 0.62;
  return [
    lathe('rubber', [[rim, h * 0.8], [radius * 0.72, h], [radius * 0.92, h * 0.95], [radius, h * 0.6],
      [radius, -h * 0.6], [radius * 0.92, -h * 0.95], [radius * 0.72, -h], [rim, -h * 0.8]], 'x', [0, 0, 0],
      { sides: 22 }),
    ...[1, -1].map((side) => orbit(16, 'x', box('dark', [h * 0.8, 0.022, 0.1], [h * 0.46 * side, radius, 0],
      { cut: 0, turn: [0, 0.4 * side, 0] }), side * 0.1)),
    barrel(rim, h),
    lathe('steel', [[0, 0.05], [rim * 0.5, 0.05], [rim * 0.66, 0.0], [rim, 0.03], [rim, -0.03], [0, -0.03]], 'x',
      [h * 0.2, 0, 0], { sides: 18 }),
    orbit(5, 'x', rod('seam', [rim * 0.15, rim * 0.15, 0.05, 'x', 8], [h * 0.2, rim * 0.74, 0])),
    orbit(6, 'x', box('chrome', [0.03, 0.035, 0.035], [h * 0.2 + 0.055, rim * 0.36, 0], { cut: 0 })),
    band('yellow', radius * 0.8, 0.012, 'x', [h * 0.98, 0, 0], 20),
  ];
};

const STACK = [
  rod('chrome', [0.07, 0.07, 1.5, 'z', 16]),
  // Perforated heat shield, clamps and the elbow that comes up through the running gear.
  lathe('steel', [[0.075, -0.42], [0.1, -0.4], [0.1, 0.36], [0.075, 0.38]], 'z', [0, 0, 0], { sides: 16 }),
  ...[-0.3, -0.15, 0, 0.15, 0.3].map((z, n) => orbit(4, 'z', box('seam', [0.03, 0.012, 0.075],
    [0, 0.099, z], { cut: 0 }), n % 2 ? 0 : Math.PI / 4)),
  row(3, [0, 0, 0.38], band('chrome', 0.1, 0.05, 'z', [0, 0, -0.02])),
  row(2, [0, 0, 0.6], box('iron', [0.05, 0.14, 0.05], [0, -0.12, 0.0])),
  tube('copper', [[0, 0, -0.7], [0, -0.01, -0.82], [0, -0.08, -0.9], [0, -0.2, -0.93]], 0.066, { sides: 9 }),
  band('steel', 0.07, 0.05, 'z', [0, 0, -0.72]),
];

/** The mouth of a stack: a slash-cut tip with a flapper lid and a fire inside. */
const JET = [
  lathe('chrome', [[0.074, -0.16], [0.09, -0.1], [0.115, 0.06], [0.125, 0.16], [0.11, 0.165], [0.1, 0.06],
    [0.07, -0.08], [0.06, -0.16]], 'z', [0, 0, 0], { sides: 18 }),
  lathe('ember', [[0, 0.02], [0.05, 0.0], [0.082, -0.04], [0, -0.06]], 'z', [0, 0, 0], { glow: true }),
  band('copper', 0.094, 0.04, 'z', [0, 0, -0.04]), band('steel', 0.12, 0.03, 'z', [0, 0, 0.13]),
  // Lid on a hinge, propped open.
  rod('chrome', [0.115, 0.115, 0.014, 'z', 16], [0, -0.17, 0.24], { turn: [1.05, 0, 0] }),
  rod('iron', [0.018, 0.018, 0.12, 'x', 8], [0, -0.13, 0.15]), box('iron', [0.04, 0.1, 0.02], [0, -0.15, 0.2],
    { turn: [0.5, 0, 0] }),
  rod('iron', [0.03, 0.03, 0.06, 'y', 8], [0, -0.225, 0.13]),
  orbit(6, 'z', rod('steel', [0.012, 0.012, 0.03, 'z', 6], [0, 0.086, -0.12])),
];

export const RUNNING_PARTS = [
  // The left wheel stays in its wing and rides on that shoulder; the crane has taken the other one's place.
  ...sides({ name: 'frontWheel', axle: 'front', radius: 0.47, shape: truckWheel(0.47, 0.28, 0.35),
    car: { p: [0.83, 0.47, 1.7] }, delay: 0.12,
    left: { bone: 'upperArmL', bot: { p: [0.24, -0.1, 0] } },
    right: { bone: 'chest', bot: { p: [-0.5, -0.4, -0.72], r: [0, -UP, 0] } } }),
  { name: 'dualOuter', mirror: true, axle: 'rear', radius: 0.47, shape: truckWheel(0.47, 0.23, -0.4),
    car: { p: [0.93, 0.47, -1.62] },
    bone: 'calf', bot: { p: [0.34, -0.6, -0.06] }, delay: 0.24 },
  { name: 'dualInner', mirror: true, axle: 'rear', radius: 0.47, shape: innerWheel(0.47, 0.23),
    car: { p: [0.67, 0.47, -1.62] },
    bone: 'pelvis', bot: { p: [0.62, -0.04, -0.4], r: [0, 0.6, 0] }, delay: 0.2 },
  { name: 'spare', shape: truckWheel(0.42, 0.22, 0.3), car: { p: [0, 1.16, -2.02], r: [0, 0, UP] },
    bone: 'chest', bot: { p: [0, -0.72, 0.36], r: [0, -UP, 0] }, delay: 0.18 },
  // The stacks stand up behind his shoulders and cough fire.
  { name: 'stack', mirror: true, shape: STACK, car: { p: [0.72, 1.5, -0.3], r: [-UP, 0, 0] },
    bone: 'chest', bot: { p: [0.34, 0.4, -0.78], r: [-UP - 0.2, 0.12, 0] }, delay: 0.14 },
  { name: 'jet', mirror: true, shape: JET, car: { p: [0.72, 2.36, -0.3], r: [-UP - 0.2, 0, 0] },
    bone: 'chest', bot: { p: [0.42, 1.24, -0.95], r: [-UP - 0.35, 0.12, 0] }, delay: 0.16 },
];
