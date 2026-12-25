// What shows where something used to be: a torn elbow, and the bare end of an axle.
import { box, plate, rod, tube } from '../parts/pieces.js';

const RAGGED = [[-0.13, 0.1], [0.12, 0.12], [0.14, -0.02], [0.08, -0.06], [0.06, -0.15], [0.01, -0.05], [-0.04, -0.12],
  [-0.08, -0.03], [-0.14, -0.06]];

const elbow = [
  rod('iron', [0.1, 0.1, 0.24, 'x', 14]), plate('kPlate', RAGGED, [0.03, 0.004, 'z'], [0, 0, 0.09],
    { turn: [0.15, 0, 0] }),
  plate('kPlate', RAGGED.map(([x, y]) => [-x, y * 0.8]), [0.03, 0.004, 'z'], [0, 0, -0.09], { turn: [-0.15, 0, 0] }),
  tube('cable', [[0.04, 0, 0.03], [0.07, -0.12, 0.05], [0.12, -0.16, 0.12]], 0.014),
  tube('kRed', [[-0.03, 0, 0], [-0.06, -0.14, -0.02], [-0.02, -0.25, 0.04]], 0.012),
  tube('rubber', [[0, 0, -0.04], [0.01, -0.13, -0.08], [0.06, -0.21, -0.06]], 0.018),
  rod('ember', [0.012, 0.012, 0.02, 'y', 8], [-0.02, -0.265, 0.04], { glow: true }),
  rod('ember', [0.012, 0.012, 0.02, 'x', 8], [0.12, -0.16, 0.13], { glow: true }),
];

const hub = [
  rod('iron', [0.11, 0.11, 0.12, 'x', 16]), rod('steel', [0.16, 0.16, 0.025, 'x', 18], [0.03, 0, 0]),
  rod('kRust', [0.045, 0.045, 0.26, 'x', 10], [0.1, 0, 0]),
    box('ember', [0.02, 0.05, 0.05], [0.235, 0, 0], { glow: true }),
  ...[0, 1.26, 2.5, 3.77].map((a) => rod('chrome', [0.014, 0.014, 0.05, 'x', 6],
    [0.06, Math.cos(a) * 0.1, Math.sin(a) * 0.1])),
];

export const stumps = ({ lostWheels, elbow: car }) => ({ pieces: [
  { name: 'stump-arm', when: 'arm', way: 1, shape: elbow, car: { p: car, r: [0, 0, 0] }, bone: 'foreArmL',
    bot: { p: [0, 0, 0] } },
  ...[1, -1].map((way) => ({ name: `stump-wheel${way}`, when: 'wheel', way, shape: hub, on: lostWheels[way][0] })),
] });
