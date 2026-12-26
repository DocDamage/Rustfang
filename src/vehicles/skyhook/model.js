// The triangular outer jib splits along its spine. Its lattice ends fold over each elbow, while
// the three sections of the center pipe meet at the right wrist as a naginata.
import { RIG_SKYHOOK } from '../../config/rigs/skyhook.js';
import { box, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { axle, bolt, chassis, finish, pair, UP } from '../industrial/chassis.js';
import { coach, lames, mask } from '../industrial/plating.js';

const trigon = {
  car: [0, 1.897, 1.61, -UP, 0, 0],
  shape: [
    twin(
      tube('trim', [[0.205, 0, 0], [0.107, 0.39, 0], [0, 0.773, 0]], 0.036),
      plate('chrome', [[0, -0.064], [0.382, 0.057], [0.611, 0.279],
        [0.404, 0.181], [0.274, 0.074], [0, 0.036]], [0.067, 0.008, 'z']),
      tube('trim', [[0.131, 0.215, 0], [0.006, 0.355, 0], [0.085, 0.449, 0]], 0.023),
    ),
    rod('gold', [0.081, 0.089, 0.11, 'z', 6]),
  ],
};

const cableEnd = [
  row(3, [0.094, 0, 0], rod('seam', [0.014, 0.014, 0.68, 'y', 6], [0, -0.34, 0])),
  box('trim', [0.384, 0.387, 0.221], [0, -0.684, 0], { cut: 0.056 }),
  row(2, [0, 0.147, 0], box('shade', [0.393, 0.071, 0.238], [0, -0.679, 0], { turn: [0, 0, 0.418] })),
  tube('iron', [[0, -0.85, 0], [0, -0.967, 0], [-0.078, -1.032, 0], [0, -1.179, 0],
    [0.137, -1.169, 0], [0.191, -1.031, 0]], 0.042),
];
const pulley = [
  box('trim', [0.742, 0.483, 0.324], [0, 0, 0], { cut: 0.06 }),
  row(4, [0.095, 0, 0], ring('rubber', [0.216, 0.045, 'x', 13], [0, 0, 0.129])),
  rod('steel', [0.144, 0.144, 0.792, 'x', 12]),
];
const edge = [
  plate('chrome', [[1.89, -0.11], [2.012, 0.136], [2.319, 0.244], [2.714, 0.206], [2.932, 0.032],
    [3.173, -0.358], [2.814, -0.166], [2.578, -0.107], [2.228, -0.135]],
  [0.081, 0.013, 'x']),
  plate('shade', [[1.91, -0.097], [2.091, 0.069], [2.4, 0.134], [2.702, 0.093],
    [3.015, -0.221], [2.798, -0.143], [2.413, -0.093]], [0.094, 0.009, 'x']),
  rod('trim', [0.103, 0.116, 0.126, 'z', 10], [0, 0, 1.989]),
];
const turret = { turret: true };
const barrel = { turret: 'gun' };
// All three sections have to meet at the same point even as the wrist rolls.
const staff = (distance) => {
  const pitch = -0.375;
  const yaw = -1.263;
  const z = distance * Math.cos(yaw);
  return [distance * Math.sin(yaw), -0.241 - z * Math.sin(pitch), z * Math.cos(pitch), pitch, yaw, 0.451];
};
const pipe = [
  bolt('telescopicShaft', [
    rod('steel', [0.069, 0.101, 1.998, 'z', 10]),
    row(4, [0, 0, 0.638], rod('trim', [0.106, 0.107, 0.09, 'z', 10])),
  ], [0, 2.211, 0.42], 'handR', staff(0), barrel),
  bolt('tailPipe', [
    rod('shade', [0.112, 0.123, 1.18, 'z', 10]),
    row(2, [0, 0, 1], rod('trim', [0.137, 0.137, 0.112, 'z', 10])),
  ], [0, 2.211, -1.161], 'handR', staff(-1.559), barrel),
  bolt('bladePipe', [
    rod('chrome', [0.061, 0.069, 1.093, 'z', 10]),
    row(2, [0, 0, 0.883], rod('trim', [0.087, 0.089, 0.109, 'z', 10])),
  ], [0, 2.211, 1.954], 'handR', staff(1.53), barrel),
  bolt('crescent', edge, [0, 2.211, -0.068], 'handR', staff(0), barrel),
  bolt('pulley', pulley, [0, 2.211, 2.786], 'chest', [0, -0.196, -0.576, 0, Math.PI, 0], barrel),
  bolt('hook', cableEnd, [0, 2.211, 3.005], 'pelvis', [0.034, -0.01, -0.686],
    { ...barrel, sway: 0.373, loose: true }),
];

function truss(name, z, bone, bot) {
  return pair(name, [
    row(2, [0, 0.431, 0], box('body', [0.108, 0.089, 1.397])),
    ...Array.from({ length: 4 }, (_, i) => box('body', [0.073, 0.06, 0.52],
      [0, 0, (i - 1.5) * 0.329], { turn: [i % 2 ? 0.917 : -0.917, 0, 0] })),
    row(2, [0, 0, 1.326], box('trim', [0.126, 0.512, 0.071])),
  ], [0.236, 2.211, z], bone, bot, barrel);
}

const lifting = [
  pair('crossbeam', [
    box('body', [0.273, 0.404, 1.061], [0, 0, 0], { cut: 0.06 }),
    row(3, [0, 0, 0.268], box('shade', [0.287, 0.203, 0.084], [0, 0, 0], { turn: [-0.402, 0, 0] })),
    box('trim', [0.289, 0.087, 0.971], [0, 0.164, 0]),
  ], [0.63, 1.254, 0.902], 'calf', [0.036, -0.586, 0.195, UP, 0, 0]),
  pair('mastPivot', [
    box('trim', [0.165, 0.861, 0.592], [0, 0, 0], { cut: 0.053 }),
    rod('shade', [0.201, 0.227, 0.202, 'x', 12], [0, 0.164, 0]),
    rod('steel', [0.098, 0.098, 0.249, 'x', 6], [0, 0.164, 0]),
  ], [0.363, 1.96, -0.807], 'upperArm', [0.16, -0.304, -0.081], turret),
  pair('outriggerFoot', [
    box('trim', [0.152, 0.718, 0.229], [0, 0, 0], { cut: 0.029 }),
    rod('steel', [0.085, 0.085, 0.246, 'y', 10], [0, -0.389, 0]),
    rod('iron', [0.157, 0.179, 0.098, 'y', 12], [0, -0.512, 0]),
  ], [0.963, 0.829, 0.613], 'foot', [0.321, 0.411, -0.398, 0.148, 0, 0]),
  truss('lowerTruss', -0.87, 'chest', [0.497, 0.04, -0.45, UP, 0, 0]),
  truss('midTruss', 0.519, 'foreArm', [0.239, -0.503, 0, UP, 0, 0]),
  truss('reachTruss', 1.914, 'calf', [0.311, -0.581, 0, UP, 0, 0]),
  bolt('slewRing', [
    rod('shade', [0.756, 0.73, 0.347, 'y', 18]),
    row(2, [0, 0.251, 0], ring('trim', [0.711, 0.066, 'y', 16])),
  ], [0, 1.384, -0.84], 'pelvis', [0, 0.157, 0], turret),
  bolt('slewCab', [
    box('body', [0.683, 0.71, 0.874], [0, 0, 0], { cut: 0.044 }),
    box('glass', [0.692, 0.412, 0.91], [0, 0.062, 0], { cut: 0.044, taper: [1, 0.79, -0.077] }),
    box('trim', [0.724, 0.073, 0.88], [0, 0.352, 0]),
    box('iron', [0.11, 0.683, 0.131], [0.298, -0.039, -0.024]),
  ], [0.727, 1.934, -0.801], 'chest', [0, 0.21, -0.626, 0, Math.PI, 0], turret),
  pair('counterweight', [
    row(4, [0, 0.174, 0], box('shade', [0.754, 0.166, 0.799], [0, 0, 0], { cut: 0.028 })),
    row(4, [0, 0.174, 0], box('trim', [0.216, 0.143, 0.832], [0.108, 0, 0],
      { turn: [0, 0, 0.438] })),
  ], [0.38, 1.838, -1.927], 'pelvis', [0.774, -0.242, -0.24, 0, 2.302, 0.182], turret),
  pair('outrigger', [
    box('trim', [0.139, 0.489, 0.184], [0, 0.143, 0]),
    rod('chrome', [0.053, 0.061, 0.471, 'y', 9], [0, -0.233, 0]),
    rod('dark', [0.097, 0.154, 0.098, 'y', 10], [0, -0.481, 0]),
    rod('iron', [0.061, 0.061, 0.234, 'x', 8], [0, 0.279, 0]),
  ], [0.963, 0.769, -2.512], 'calf', [0.206, -0.74, -0.31, 0.213, 0, 0.183]),
];

const axles = [
  axle('frontWheel', 0.358, 0.27, 0.784, 1.91, 'thigh', [0.333, -0.513, -0.413], true),
  axle('secondWheel', 0.358, 0.27, 0.784, 1.129, 'thigh', [0.237, 0.068, -0.627], true),
  axle('thirdWheel', 0.358, 0.27, 0.784, 0.109, 'chest', [0.731, 0.244, -0.784]),
  axle('fourthWheel', 0.358, 0.27, 0.784, -0.67, 'chest', [0.726, -0.475, -0.724]),
  axle('fifthWheel', 0.358, 0.27, 0.784, -1.429, 'calf', [0.18, -0.306, -0.465]),
  axle('rearWheel', 0.358, 0.27, 0.784, -2.188, 'foot', [0.137, 0.103, -0.513]),
];

export const MODEL = finish([0x93bad0, 0x242e40, 0xff7711, 0xffca56],
  chassis(RIG_SKYHOOK, 0.38, true), mask([0, 1.02, 1.736], trigon, 0.847),
  coach(2.462, 1.291, 1.626, 'body'), pipe, lifting, axles, [
    lames('sode', [0.838, 0.827, 0.339, -UP, 0, 0], 'upperArm', [0.368, -0.322, 0.006, 2.175, 1.254, -2.833],
      0.824, 0.76, 'body', 'trim'),
    lames('skirt', [0.732, 0.934, -1.213, -UP, 0, 0], 'pelvis', [0.288, -0.379, 0.439, -0.237, 0.236, 0],
      0.622, 0.87, 'body', 'trim', { sway: 0.333 }),
    pair('chassis', [
      box('shade', [0.415, 0.28, 3.43], [0, 0, 0], { cut: 0.04 }),
      row(7, [0, 0, 0.46], box('trim', [0.045, 0.049, 0.136], [0.2, 0.038, 0])),
    ], [0.719, 0.889, -0.86], 'chest', [0.316, -0.534, -0.682, UP, 0.189, 0.189]),
  ]);
