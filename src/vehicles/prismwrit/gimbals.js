// The tire armour runs round a stationary axis. Each arc has its own hinge in the two end poses.
import { arc, box, orbit, plate, ring, rod } from '../../parts/pieces.js';
import { pair, Q } from '../polar/frame.js';

function segment(radius, angle, width, gauge, colour) {
  const edge = (r, start, end) => arc(0, -radius, r, start, end, 5);
  return plate(colour, [...edge(radius + gauge, 90 - angle, 90 + angle),
    ...edge(radius - gauge, 90 + angle, 90 - angle)], [width, 0.008, 'x']);
}

const car = (x, r, angle) => [x, 1.877 + r * Math.cos(angle), r * Math.sin(angle), angle];

const rim = [
  segment(1.654, 15, 0.53, 0.127, 'rubber'),
  segment(1.657, 14.85, 0.554, 0.065, 'trim'),
  segment(1.659, 13.95, 0.578, 0.028, 'light'),
  plate('body', [[-0.476, 0.064], [-0.224, 0.233], [0.397, 0.216], [0.227, 0.069],
    [0.044, -0.093], [-0.369, -0.109]], [0.092, 0.011, 'x'], [0.308, 0, 0]),
  plate('trim', [[-0.369, -0.1], [-0.117, 0.14], [0.355, 0.207], [0.049, -0.092]],
    [0.02, 0, 'x'], [0.352, 0, 0]),
  plate('body', [[-0.256, -0.363], [0.29, -0.16], [0.233, 0.348], [-0.3, 0.41]],
    [0.076, 0.011, 'y'], [0, 0.154, 0]),
  plate('edge', [[-0.25, -0.339], [0.182, 0.179], [-0.258, 0.37]], [0.012, 0, 'y'], [0, 0.195, 0]),
  rod('steel', [0.036, 0.035, 0.025, 'x', 6], [0.368, 0.013, -0.29]),
];

// The four upper arcs on each side enclose a spinning gyro shield. The rest cascade down the waist.
function pauldron(i) {
  const angle = 1.345 - i * 0.894;
  return ['chest', [1.147 + 0.956 * Math.cos(angle), 0.481 + 0.956 * Math.sin(angle), -0.594,
    -Q, -angle, -Q]];
}

const outer = [
  ...Array.from({ length: 4 }, (_, i) => pauldron(i)),
  ['pelvis', [0.782, -0.073, 0.118, Q, 0.07, -0.91]],
  ['pelvis', [0.835, -0.287, 0.126, Q, 0.14, -1.01]],
  ['pelvis', [0.915, -0.523, 0.148, Q, 0.113, -1.1]],
  ['pelvis', [0.297, -0.341, -0.494, Q, 0.12, 0.36]],
  ['upperArm', [0.277, -0.075, 0.089, 0.12, 0, -0.48]],
  ['upperArm', [0.315, -0.285, 0.087, 0.11, 0, -0.62]],
  ['upperArm', [0.392, -0.471, 0.075, 0.1, 0, -0.76]],
  ['thigh', [0.06, -0.374, 0.331, Q, 0.178, 0.18]],
];

const inner = [
  segment(1.255, 22.5, 0.126, 0.097, 'iron'),
  segment(1.255, 21.7, 0.153, 0.066, 'edge'),
  plate('shade', [[-0.426, -0.064], [0.266, 0.013], [0.382, -0.057], [-0.284, -0.136]],
    [0.046, 0.005, 'x'], [0.068, 0, 0]),
  rod('trim', [0.072, 0.075, 0.213, 'x', 7], [0, -0.034, 0.278]),
];

const guards = [
  ['foreArm', [0.212, -0.404, 0, Q, 0, -Q]],
  ['foreArm', [0.151, -0.591, 0.124, Q, 0, -0.67]],
  ['calf', [0.204, -0.463, 0, Q, 0, -Q]],
  ['calf', [0.14, -0.553, 0.129, Q, 0, -0.67]],
  ['chest', [0.5, 0.055, -0.509, Q, -0.89, 0.26]],
  ['chest', [0.831, 0.32, -0.561, 0.12, Q, 0.47]],
  ['pelvis', [0.468, -0.026, -0.034, 0.07, -0.34, -0.8]],
  ['pelvis', [0.463, -0.206, 0.055, 0.11, -0.32, -1.06]],
];

export const GIMBALS = [
  ...outer.map(([bone, bot], i) => pair('scale' + i, rim, car(0.275, 1.654, (i + 0.5) * Math.PI / 6),
    bone, bot, 0.06 + (i % 6) * 0.032)),
  ...guards.map(([bone, bot], i) => pair('rail' + i, inner, car(0.532, 1.255, (i + 0.5) * Math.PI / 4),
    bone, bot, 0.066 + (i % 3) * 0.066)),
  pair('rotor', [
    ring('dark', [0.891, 0.068, 'x', 28]),
    ring('trim', [0.883, 0.034, 'x', 26], [0.067, 0, 0]),
    orbit(6, 'x', box('light', [0.047, 0.029, 0.279], [0.101, 0.879, 0], { glow: true })),
    orbit(6, 'x', rod('edge', [0.039, 0.046, 0.173, 'x', 7], [0.029, 0.889, 0.224])),
  ], [0.63, 1.877, 0], 'chest', [1.147, 0.481, -0.594, 0, -Q, 0], 0.103, { whirl: ['x', 0.18] }),
  pair('spoke', [
    box('dark', [0.192, 1.112, 0.148]),
    box('chrome', [0.134, 1.147, 0.068], [0.095, 0, 0]),
    rod('steel', [0.132, 0.129, 0.328, 'x', 9], [0, 0.412, 0]),
  ], [0.459, 0.795, 0], 'chest', [0.781, 0.41, -0.481, 0.1, 0, 1.19], 0.059),
];
