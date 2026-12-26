import { RIG } from '../../config/rigs/prismwrit.js';
import { arc, box, plate, rod, row, twin } from '../../parts/pieces.js';
import { build, frame, pair, part, Q } from '../polar/frame.js';
import { GIMBALS } from './gimbals.js';

const skeleton = frame(RIG, 0.203, 1.38, {
  upper: [0.331, 1.909, -0.08], fore: [0.367, 1.642, 0.021], thigh: [0.712, 0.256, -0.598],
  calf: [0.712, 0.257, 0.529], hands: [0.364, 1.833, 0.534, Q],
  hips: [0, 1.65, -0.312], spine: [0, 1.893, 0.068], head: [0, 1.639, 0.252],
});

const jewel = [
  plate('trim', [[-0.31, 0.201], [0, 0.31], [0.31, 0.201], [0, -0.45]], [0.215, 0.014, 'z']),
  plate('body', [[-0.292, 0.188], [0, 0.287], [0.234, 0.192], [0.082, -0.105], [0, -0.402]],
    [0.065, 0.004, 'z'], [0, 0, 0.109]),
  plate('edge', [[-0.284, 0.184], [0, 0.276], [0.007, -0.349]], [0.028, 0, 'z'], [0, 0, 0.148]),
];

function shard(x, height, width, depth) {
  return [
    plate('body', [[0, 0], [x * 0.5 - width, height * 0.62], [x, height], [x * 0.67 + width, height * 0.53]],
      [0.114, 0.011, 'z'], [0, 0, depth]),
    plate('trim', [[0, 0], [x, height], [x * 0.67 + width, height * 0.53]], [0.024, 0, 'z'], [0, 0, depth + 0.059]),
  ];
}

const cockpit = [
  part('canopy', [
    box('shade', [1.14, 0.759, 1.139], [0, 0, 0], { taper: [0.68, 0.71, -0.087], cut: 0.167 }),
    box('glass', [0.985, 0.488, 0.829], [0, 0.193, 0.213], { taper: [0.718, 0.737, -0.205], cut: 0.093 }),
    twin(box('trim', [0.059, 0.487, 0.189], [0.344, 0.178, 0.459], { turn: [-0.57, 0, 0.203] })),
    box('light', [0.419, 0.069, 0.112], [0, 0, 0.612], { glow: true }),
  ], [0, 1.926, 0], 'chest', [0, 0.13, -0.054, 0.106], 0.041),
  pair('cheek', [
    plate('body', [[-0.563, 0.107], [0.407, 0.2], [0.609, -0.033], [0.21, -0.195], [-0.384, -0.105]],
      [0.169, 0.018, 'x']),
    plate('trim', [[-0.361, -0.077], [0.577, -0.029], [0.265, -0.156]],
      [0.03, 0, 'x'], [0.079, 0, 0]),
    rod('steel', [0.15, 0.143, 0.053, 'x', 8], [0.057, 0, -0.334]),
    rod('light', [0.073, 0.079, 0.016, 'x', 7], [0.09, 0, -0.334], { glow: true }),
  ], [0.603, 1.892, 0.13, 0.22], 'chest', [0.407, 0.216, 0.478, -1.04, 1.39, 0.12], 0.084),
  part('lens', jewel, [0, 1.662, 0.639, -0.3], 'chest', [0, 0.137, 0.583, -0.201], 0.082),
  part('shatteredCrown', [
    ...shard(0.146, 0.847, 0.125, 0.064), ...shard(0.59, 0.656, 0.101, -0.012),
    ...shard(-0.452, 0.752, 0.129, -0.023), ...shard(-0.621, 0.324, 0.075, 0.057),
    rod('light', [0.034, 0.07, 0.287, 'y', 5], [0, 0.128, 0.135], { glow: true }),
  ], [0, 3.345, 1.018, -0.494, 0.046], 'head', [0, 0.319, 0.362, -0.19], 0.13),
];

const runner = [
  rod('dark', [0.195, 0.194, 0.285, 'x', 12]),
  rod('steel', [0.153, 0.153, 0.314, 'x', 12]),
  rod('shade', [0.09, 0.11, 0.337, 'x', 8]),
  row(2, [0, 0.121, 0], box('light', [0.059, 0.028, 0.05], [0.163, 0, 0], { glow: true })),
];

function sickle(side, length, angle) {
  const curve = (colour, a, b, thick, span) => plate(colour,
    [...arc(0, length, a, -90, -90 + span), ...arc(0, length, b, -90 + span, -90)], [thick, 0, 'x']);
  const tip = length * Math.sin(angle * Math.PI / 180);
  const lift = length * (1 - Math.cos(angle * Math.PI / 180));
  return part('sickle' + (side > 0 ? 'L' : 'R'), [
    rod('dark', [0.072, 0.071, 0.59, 'z', 8], [0, 0, -0.29]),
    rod('trim', [0.169, 0.143, 0.104, 'z', 9]),
    curve('shade', length + 0.087, length - 0.131, 0.117, angle),
    curve('light', length - 0.015, length - 0.07, 0.131, angle),
    curve('body', length + 0.123, length + 0.031, 0.132, angle),
    plate('edge', [[tip - 0.15, lift], [tip + 0.29, lift + 0.424], [tip + 0.108, lift - 0.055]],
      [0.088, 0.007, 'x']),
  ], [0.961 * side, 0.202, -0.521], side > 0 ? 'handL' : 'handR',
  [0.207 * side, -0.501, -0.026, 1.58, 0.663 * side, 0.33 * side], 0.23);
}

const stabilizers = [
  pair('skate', runner, [0.713, 0.198, 0.14], 'calf', [0.26, -0.039, 0.08], 0.124,
    { axle: 'front', radius: 0.198 }),
  pair('idler', runner, [0.713, 0.198, -0.936], 'foot', [0.206, 0, 0], 0.191,
    { axle: 'rear', radius: 0.198 }),
  pair('skidHeel', [
    plate('body', [[-0.535, -0.116], [-0.401, 0.123], [0.497, 0.086], [0.395, -0.116]], [0.214, 0.014, 'x']),
    box('trim', [0.21, 0.055, 0.76], [0, -0.097, 0.031]),
  ], [0.76, 0.239, -0.4], 'calf', [0.043, -0.253, 0.269, 1.19, -0.209, Q], 0.15),
  pair('skidToe', [
    box('shade', [0.332, 0.191, 1.074], [0, -0.045, 0.107], { cut: 0.045, taper: [0.75, 0.74, -0.078] }),
    plate('body', [[-0.333, -0.068], [-0.175, 0.174], [0.217, 0.152], [0.709, -0.088]],
      [0.227, 0.01, 'x']),
    plate('trim', [[0.18, 0.14], [0.74, -0.115], [0.306, -0.1]], [0.239, 0, 'x']),
  ], [0.712, 0.174, 0.805], 'foot', [0, -0.066, 0.061], 0.21),
  sickle(-1, 1.84, 44), sickle(1, 1.52, 53),
];

export const MODEL = build([0xc798ed, 0x38243d, 0x7a3683, 0xf2d7ff, 0xff21be, 0x5d2863],
  skeleton, cockpit, GIMBALS, stabilizers);
