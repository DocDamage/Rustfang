// The cutter's two semicircular guards peel off with the forearms. Its spiral spindle locks into
// the right wrist and mates with the trailing screw. The toothed crown lifts above the oni mask.
import { RIG_GRAVEWORM } from '../../config/rigs/graveworm.js';
import { arc, box, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { TRACK_PARTS } from '../warbringer/tracks.js';
import { bolt, chassis, finish, pair, UP } from '../industrial/chassis.js';
import { lames, mask } from '../industrial/plating.js';

const horn = [
  ...arc(0, 0.432, 0.542, -90, 26), ...arc(0.081, 0.402, 0.349, 43, -104),
];
const crown = {
  car: [0, 1.946, 0.526, -UP, 0, 0],
  shape: [
    twin(plate('trim', horn, [0.144, 0.015, 'z']),
      box('brass', [0.137, 0.183, 0.176], [0.422, 0.294, 0], { turn: [0, 0, 0.268] }),
      rod('chrome', [0.042, 0.042, 0.195, 'z', 6], [0.422, 0.294, 0])),
    plate('body', [[-0.064, -0.102], [0.071, -0.102], [0.101, 0.202], [0.014, 0.43],
      [-0.096, 0.229]], [0.082, 0.008, 'z'], [0, 0, 0.085]),
    rod('brass', [0.047, 0.053, 0.072, 'z', 6], [0, 0.108, 0.152]),
  ],
};

const segment = (inner, outer, from, to, pieces = 6) =>
  [...arc(0, 0, outer, from, to, pieces), ...arc(0, 0, inner, to, from, pieces)];
const shell = [
  plate('shade', segment(0.713, 1.012, -89.8, 89.8, 16), [0.431, 0.032, 'z']),
  ...Array.from({ length: 6 }, (_, i) => {
    const a = i * 30 - 90;
    return [
      plate(i % 2 ? 'body' : 'trim', segment(0.773, 1.055, a + 1, a + 29),
        [0.464, 0.028, 'z'], [0, 0, 0.025]),
      plate(i % 2 ? 'eye' : 'iron', segment(0.825, 0.923, a + 5, a + 24),
        [0.043, 0.007, 'z'], [0, 0, 0.263], { glow: Boolean(i % 2) }),
    ];
  }),
  plate('iron', segment(0.68, 0.803, -89, 89, 11), [0.413, 0.011, 'z'], [0, 0, 0.089]),
];
const rotor = [
  rod('dark', [0.722, 0.693, 0.249, 'z', 16]),
  ring('trim', [0.714, 0.039, 'z', 16], [0, 0, 0.13]),
  ...Array.from({ length: 11 }, (_, i) => {
    const spin = ['z', i * Math.PI * 2 / 11];
    return [
      plate('steel', [[0.143, 0.135], [0.149, 0.341], [-0.118, 0.625],
        [-0.279, 0.578], [-0.36, 0.473], [-0.083, 0.216]], [0.129, 0.019, 'z'], [0, 0, 0.188], { spin }),
      box('trim', [0.144, 0.076, 0.044], [-0.188, 0.546, 0.257], { turn: [0, 0, 0.54], spin }),
    ];
  }),
  rod('brass', [0.231, 0.295, 0.132, 'z', 12], [0, 0, 0.246]),
  rod('iron', [0.057, 0.217, 0.262, 'z', 10], [0, 0, 0.426]),
];

function screw(scale, length) {
  const pitch = length / 3;
  const helix = Array.from({ length: 40 }, (_, i) => {
    const a = i * Math.PI * 6 / 39;
    const r = scale * (1 - 0.879 * i / 39);
    return [r * Math.cos(a), r * Math.sin(a), pitch * i / 13];
  });
  return [
    rod('shade', [0.047, scale, length, 'z', 14], [0, 0, length / 2]),
    tube('trim', helix, scale * 0.188, { sides: 5 }),
    rod('steel', [0.004, scale * 0.24, 0.221, 'z', 10], [0, 0, length]),
  ];
}

const cutter = [
  pair('cutterGuard', shell, [0, 1.138, 1.766], 'foreArm', [0.091, -0.729, 0.035, 1.846, 0.054, 0.05]),
  bolt('rotor', rotor, [0, 1.138, 1.866], 'chest', [0, 0.585, -0.674, 0, Math.PI, 0],
    { whirl: ['z', 0.523] }),
  bolt('spindle', [
    rod('steel', [0.122, 0.121, 2.051, 'z', 12]),
    row(6, [0, 0, 0.368], rod('trim', [0.157, 0.159, 0.09, 'z', 9])),
  ], [0, 1.146, 0.559], 'handR', [0, -0.195, 0, -0.291, -1.149, 0.767]),
  bolt('tip', screw(0.392, 1.652), [0, 1.453, -1.311, 0, Math.PI, 0],
    'handR', [-0.923, -0.076, 0.397, -0.291, -1.149, 0.767],
    { whirl: ['z', 0.863] }),
  bolt('tailScrew', screw(0.264, 0.898), [0, 1.531, -0.498, 0, Math.PI, 0],
    'handR', [0.929, -0.315, -0.399, 2.851, 1.149, 2.375], { whirl: ['z', 0.821] }),
  bolt('bit', screw(0.361, 1.06), [0, 1.273, 0.22], 'handL', [0, -0.364, 0, UP, 0, 0],
    { whirl: ['z', 0.778] }),
];

const plating = [
  pair('mandibles', [
    box('body', [0.341, 0.678, 0.392], [0, 0, 0], { cut: 0.058 }),
    box('trim', [0.357, 0.227, 0.433], [0, 0.16, 0], { turn: [0.299, 0, 0] }),
    row(2, [0, 0.337, 0], rod('steel', [0.069, 0.071, 0.387, 'x', 6])),
  ], [0.787, 1.271, -1.631], 'chest', [0.171, 0.132, 0.468, 0, 0, 0.27]),
  pair('vents', [
    box('shade', [0.471, 0.783, 0.671], [0, 0, 0], { cut: 0.075 }),
    box('body', [0.5, 0.621, 0.657], [0, 0, 0], { cut: 0.044 }),
    box('dark', [0.036, 0.483, 0.468], [0.258, 0, 0]),
    row(3, [0, 0, 0.119], box('eye', [0.028, 0.331, 0.061], [0.283, 0, 0], { glow: true })),
  ], [0.811, 1.473, 0.011], 'chest', [0.501, 0.03, 0.438, 0, -UP, 0]),
  pair('sideRail', [
    tube('trim', [[0, 0, -0.445], [0, 0.224, -0.405], [0, 0.225, 0.421], [0, 0, 0.449]], 0.042),
    box('iron', [0.341, 0.255, 1.047], [0, -0.085, 0], { cut: 0.054 }),
    row(4, [0, 0, 0.239], box('trim', [0.059, 0.159, 0.144], [0.158, -0.073, 0], { turn: [0.416, 0, 0] })),
  ], [0.937, 1.49, -1.148], 'calf', [0, -0.487, 0.226, UP, 0, 0]),
  pair('pauldron', [
    box('shade', [0.63, 0.42, 1.13], [0, 0, 0], { cut: 0.088 }),
    box('trim', [0.514, 0.269, 1.208], [0, 0.01, 0], { cut: 0.053, taper: [0.72, 0.918, 0] }),
    box('dark', [0.671, 0.202, 0.495], [0, 0, 0.056]),
    row(4, [0, 0, 0.1], box('eye', [0.024, 0.107, 0.054], [0.336, 0, 0.062],
      { turn: [0.371, 0, 0], glow: true })),
  ], [0.99, 0.98, -0.283], 'upperArm', [0.085, 0.037, 0, 0, 0, 0.237]),
  lames('sode', [0.966, 1.441, 0.885, 0, UP, 0], 'upperArm', [0.152, -0.238, -0.492, 2.336, 0.938, 3.081],
    0.967, 0.83, 'body', 'copper'),
  lames('skirt', [1.137, 1.172, -1.295, 0, UP, 0], 'pelvis', [0.374, -0.321, 0.496, -0.302, 0.433, 0],
    0.73, 0.904, 'body', 'trim', { sway: 0.281 }),
  bolt('tabard', [
    plate('trim', [[-0.172, 0.084], [0.174, 0.084], [0.26, -0.778], [0.107, -0.705],
      [0.039, -0.962], [-0.239, -0.8]], [0.046, 0.009, 'z']),
    plate('shade', segment(0.093, 0.151, -60, 208, 10), [0.018, 0.003, 'z'], [0, -0.406, 0.03]),
  ], [0, 1.08, -1.889, 0, Math.PI, 0], 'pelvis', [0, -0.072, 0.714, -0.179, 0, 0], { sway: 0.351 }),
];

export const MODEL = finish([0xa34228, 0x362727, 0xda9343, 0xdbff15],
  chassis(RIG_GRAVEWORM, 0.41, false, true), mask([0, 1.432, 0.508], crown),
  TRACK_PARTS, plating, cutter);
