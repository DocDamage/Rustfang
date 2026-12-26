import { box, plate, rod, row, twin } from '../../parts/pieces.js';
import { pair, part, Q, wheel } from '../road/frame.js';

const panel = [
  box('shade', [0.221, 0.91, 1.62], [0, 0, 0], { cut: 0.065 }),
  row(3, [0, 0.117, 0], box('iron', [0.032, 0.057, 1.466], [-0.11, 0.054, 0])),
  box('body', [0.13, 0.802, 1.56], [0.066, 0, 0], { cut: 0.04 }),
  box('trim', [0.07, 0.229, 1.57], [0.116, -0.273, 0], { cut: 0.021 }),
  box('stripe', [0.026, 0.13, 1.608], [0.147, -0.19, 0]),
  box('shade', [0.032, 0.25, 0.91], [0.126, 0.216, 0.055], { cut: 0.013 }),
  row(4, [0, 0.055, 0], box('steel', [0.045, 0.025, 0.38], [0.139, 0.216, 0.135])),
  ...[-1, 1].map((s) => [
    box('trim', [0.043, 0.838, 0.087], [0.145, 0, s * 0.698]),
    row(3, [0, 0.32, 0], rod('iron', [0.021, 0.021, 0.034, 'x', 6], [0.169, 0, s * 0.698])),
  ]),
];

const roof = [
  box('shade', [0.69, 0.143, 1.53], [0, 0, 0], { cut: 0.044 }),
  row(6, [0, 0, 0.235], box('body', [0.677, 0.08, 0.196], [0, 0.066, 0], { cut: 0.018 })),
  box('stripe', [0.036, 0.037, 1.378], [0.29, 0.11, 0]),
];

export const modules = [
  ...[1.316, -0.618, -2.562].map((z, i) => pair('truck' + i, [
    box('shade', [0.321, 0.216, 1.57], [0, 0, 0], { cut: 0.049 }),
    box('iron', [0.11, 0.103, 1.46], [0.139, 0, 0]),
    row(3, [0, 0, 0.474], box('steel', [0.073, 0.117, 0.18], [0.17, -0.026, 0])),
  ], [0.598, 0.446, z], ['foreArm', 'calf', 'thigh'][i], [0, -0.46, i === 2 ? 0.164 : -0.138],
  { bot: [Q, 0, 0] })),
  pair('cab', panel, [0.681, 0.96, 1.316], 'upperArm', [0.17, 0.02, 0.291],
    { bot: [0.024, -1.31, 0.167], delay: 0.082 }),
  pair('coach', panel, [0.681, 0.96, -0.618], 'calf', [0.252, -0.46, -0.056],
    { bot: [Q - 0.06, -0.18, 0.033] }),
  pair('caboose', panel, [0.681, 0.96, -2.562], 'chest', [0.8, 0.233, -0.417],
    { bot: [0.26, Q, -0.464] }),
  pair('sunroof', roof, [0.35, 1.424, 1.316], 'pelvis', [0.493, -0.37, -0.369],
    { bot: [-Q - 0.28, -0.76, 0.32] }),
  pair('roof', roof, [0.35, 1.424, -0.618], 'pelvis', [0.338, -0.337, 0.365],
    { bot: [Q - 0.423, 0.32, -0.146] }),
  pair('tailRoof', roof, [0.35, 1.424, -2.562], 'upperArm', [0.132, 0.236, 0.064],
    { bot: [0, Q, -0.57] }),
  ...[1.316, -0.618, -2.562].flatMap((z, i) => [
    part('block' + i, [
      box('shade', [1.216, 0.545, 0.83], [0, 0, 0], { cut: 0.064 }),
      twin(box('body', [0.185, 0.486, 0.777], [0.548, 0, 0], { cut: 0.057 })),
      row(5, [0, 0.089, 0], box('iron', [0.886, 0.046, 0.052], [0, 0, -0.41])),
    ], [0, 0.98, z - 0.345], i === 2 ? 'pelvis' : 'chest',
    [[0, 0.13, -0.48], [0, -0.36, -0.36], [0, -0.12, -0.36]][i]),
    part('signal' + i, [
      box('seam', [0.44, 0.198, 0.155], [0, 0, 0], { cut: 0.024 }),
      row(2, [0.192, 0, 0], box('signal', [0.16, 0.091, 0.182], [0, 0, 0], { glow: true })),
    ], [0, 1.583, z + 0.278], i === 0 ? 'chest' : 'pelvis',
    [[0, 0.3, -0.962], [0, 0.04, -0.788], [0, 0.136, 0.378]][i]),
  ]),
];

const axleNames = ['frontWheel', 'pilot', 'cabWheel', 'middleWheel', 'idler', 'trailer', 'tag', 'rearWheel', 'skate'];
export const bogies = axleNames.map((name, i) => {
  const set = Math.floor(i / 3);
  const n = (i % 3) - 1;
  const z = [1.316, -0.618, -2.562][set] - n * 0.474;
  // Front and back trucks become the inner and outer rows of rollers on a skate.
  const foot = [set === 0 ? 0.241 : -0.175, -0.119, 0.117 - n * 0.466];
  const leg = [-0.163, -0.11 - (n + 1) * 0.42, -0.133];
  const gear = set === 1 ? { bone: 'foot', p: [0.033, -0.119, foot[2]] } : undefined;
  return wheel(name, 0.221, 0.197, 0.65, z, set === 1 ? 'calf' : 'foot', set === 1 ? leg : foot,
    { axle: set === 0 ? 'front' : 'rear', spokes: 4, gear });
});

// Hollow locking collars carry the power couplings. Each half is drawn from an actual trailer gap.
export const staff = [0.35, -1.589].map((z, i) => {
  const side = i === 0 ? 1 : -1;
  return part('coupler' + i, [
    rod('steel', [0.075, 0.075, 2.03, 'y', 10]),
    row(6, [0, 0.352, 0], rod('shade', [0.09, 0.09, 0.16, 'y', 10])),
    row(4, [0, 0.352, 0], rod('stripe', [0.096, 0.096, 0.067, 'y', 10])),
    rod('brass', [0.13, 0.13, 0.17, 'y', 10], [0, 0.144 * side, 0]),
    rod('iron', [0.125, 0.125, 0.25, 'x', 10], [0, 0.144 * side, 0]),
    plate('chrome', [[-0.125, 1], [-0.09, 1.58], [0, 1.805], [0.09, 1.58], [0.125, 1]]
      .map(([x, y]) => [x, y * side]), [0.123, 0.014, 'z']),
    row(3, [0, 0.164, 0], box('signal', [0.11, 0.14, 0.136], [0, 1.33 * side, 0], { glow: true })),
  ], [0, 0.48, z], 'grip', [0, 1.016 * side, 0], { car: [Q, 0, 0], delay: 0.24 });
});

export const struts = [0.35, -1.589].map((z, i) => pair('joint' + i, [
  rod('iron', [0.19, 0.19, 0.48, 'z', 10]),
  row(4, [0, 0, 0.082], rod('brass', [0.201, 0.201, 0.044, 'z', 10])),
  rod('steel', [0.131, 0.131, 0.46, 'y', 10], [0, 0, 0]),
], [0.434, 0.843, z], i ? 'calf' : 'foreArm', [0, -0.28, 0.132], { bot: [Q, 0, 0] }));
