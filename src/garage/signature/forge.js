// Workshop patterns in local space. A weapon points up the y axis, the cutting edge toward +x.
import { arc, box, lathe, orbit, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';

const edge = (points, color = 'chrome') => plate(color, points, [0.09, 0.009, 'z']);
const lamp = (color, wide, high, x, y) => box(color, [wide, high, 0.028], [x, y, 0.08], { glow: true });
const pole = (len) => [
  rod('iron', [0.062, 0.065, len, 'y', 10], [0, len / 2 - 0.3, 0]),
  row(6, [0, 0.08, 0], ring('kRope', [0.066, 0.015, 'y', 10])),
  ring('brass', [0.075, 0.025, 'y', 12], [0, len - 0.33, 0]),
];
const sword = (len, w, bend) => [
  pole(0.74), box('brass', [w * 3, 0.08, 0.24], [0, 0.38, 0], { cut: 0.03 }),
  edge([[-w, 0.4], [w, 0.4], [w - bend * 0.3, len * 0.76], [-bend, len], [-bend - w, len - 0.25]]),
  box('body', [w * 0.7, len * 0.54, 0.03], [-w * 0.46, len * 0.54, 0.048], { turn: [0, 0, bend * 0.3] }),
];
const rotor = (n, r, glow) => [
  ring('steel', [r, 0.066, 'z', 16]), ring(glow, [r - 0.085, 0.018, 'z', 16], [0, 0, 0.05], { glow: true }),
  rod('iron', [0.1, 0.12, 0.16, 'z', 8]),
  orbit(n, 'z', box('body', [r * 0.34, r * 0.72, 0.08], [0, r * 0.5, 0], { turn: [0.3, 0, 0.4] })),
];
const slats = (n, w, h, hue) => Array.from({ length: n }, (_, i) => {
  const y = -h * i;
  const z = i * 0.05;
  return [
    box(i % 2 ? hue : 'iron', [w, h + 0.03, 0.09], [0, y, z], { cut: 0.016 }),
    box('brass', [w, 0.025, 0.03], [0, y - h * 0.4, z + 0.05]),
    twin(rod('chrome', [0.025, 0.025, 0.04, 'z', 7], [w * 0.38, y, z + 0.05])),
  ];
});

export const SHAPES = {
  kusari: [rotor(7, 0.33, 'amber'), orbit(10, 'z', box('chrome', [0.08, 0.18, 0.04], [0, 0.4, 0],
    { taper: [0.15, 0.6, 0], turn: [0, 0, 0.6] }))],
  daikatana: [sword(1.82, 0.14, 0.08),
    row(12, [0, 0.1, 0], box('iron', [0.12, 0.05, 0.11], [0.13, 1, 0], { turn: [0, 0, 0.35] }))],
  scent: [slats(3, 0.32, 0.16, 'body'), twin(lamp('kRed', 0.065, 0.18, 0.08, 0.03))],
  gate: [edge([[-0.24, -0.74], [0.24, -0.74], [0.44, 0.4], [0.26, 0.72], [-0.26, 0.72], [-0.44, 0.4]], 'body'),
    slats(4, 0.52, 0.15, 'dark'), lamp('kCyan', 0.12, 0.36, 0, 0.37)],
  bell: [lathe('brass', [[0, 0.27], [0.18, 0.2], [0.25, -0.19], [0.33, -0.24], [0.29, -0.3], [0.2, 0.09]]),
    ring('iron', [0.12, 0.036, 'z', 10], [0, 0.29, 0]), rod('iron', [0.05, 0.07, 0.6, 'y', 8], [0, -0.08, 0])],
  shroud: slats(6, 0.52, 0.21, 'body'),
  boom: [pole(1.6), tube('chrome', arc(0.19, 1.3, 0.19, 180, -74).map(([x, y]) => [x, y, 0]), 0.072)],
  anchor: [rotor(4, 0.28, 'kCyan'), orbit(9, 'z', ring('iron', [0.11, 0.04, 'z', 9], [0, 0.34, 0]))],
  weight: [box('dark', [0.5, 0.54, 0.38], [0, -0.2, 0], { cut: 0.06 }), slats(3, 0.55, 0.17, 'kHazard'),
    ring('steel', [0.14, 0.045, 'x', 10], [0, 0.13, 0])],
  menpo: [edge([[-0.3, 0.16], [0.26, 0.16], [0.18, -0.1], [-0.16, -0.14]], 'iron'),
    row(5, [0.085, 0, 0], rod('kBone', [0.045, 0.01, 0.24, 'y', 5], [0, -0.02, 0.07]))],
  scrap: [rotor(5, 0.38, 'kLime'), orbit(6, 'z', box('kRust', [0.21, 0.13, 0.24], [0, 0.39, 0]))],
  purge: [rod('brass', [0.15, 0.24, 0.58, 'y', 10]), row(5, [0, 0.11, 0], ring('iron', [0.2, 0.04, 'y', 10]))],
  kiln: [rotor(9, 0.43, 'kFire'), row(4, [0.14, 0, 0], box('seam', [0.05, 0.6, 0.1], [0, 0, 0.12]))],
  tongs: [pole(1), twin(edge([[0, 0.56], [0.28, 0.97], [0.11, 1.35], [0.16, 1], [0, 0.78]], 'brass'))],
  griddle: [box('iron', [0.7, 0.86, 0.14], [0, 0, 0], { cut: 0.06 }),
    row(6, [0.1, 0, 0], lamp('kFire', 0.04, 0.68, 0, 0))],
  breaker: [edge([[0, 0], [0.43, 0.3], [0.52, 0.95], [0.27, 0.48], [-0.15, 0.22]], 'kBone'),
    tube('iron', [[0, 0, 0], [0.41, 0.36, 0], [0.5, 0.78, 0]], 0.07)],
  fault: [twin(rod('chrome', [0.084, 0.084, 0.88, 'y', 12], [0.13, 0, 0]),
    rod('body', [0.12, 0.13, 0.45, 'y', 10], [0.13, -0.21, 0]))],
  spine: [slats(6, 0.38, 0.15, 'steel'), ring('kHazard', [0.2, 0.054, 'z', 10], [0, -0.88, 0.27])],
  kama: [pole(0.8), edge([[0, 0.25], [0.56, 0.3], [0.77, 0.06], [0.61, 0.46], [-0.15, 0.55]])],
  tanto: [sword(1.1, 0.1, 0.03), lamp('kCyan', 0.04, 0.4, 0.02, 0.64)],
  lattice: [slats(3, 0.28, 0.12, 'steel'), row(3, [0.1, 0, 0], lamp('kCyan', 0.036, 0.54, 0, 0.22))],
  tengu: [0, 1, 2].map((i) => box('body', [0.12, 0.86 - i * 0.1, 0.065], [0.18 + i * 0.13, 0.36 - i * 0.1, 0],
    { turn: [0, 0, -0.45 - i * 0.34], taper: [0.16, 0.4, 0] })),
  naginata: [pole(1.6), edge([[-0.1, 1.25], [0.11, 1.25], [0.09, 1.95], [-0.36, 2.44], [-0.12, 1.86]])],
  updraft: [rotor(6, 0.22, 'kCyan'), slats(2, 0.44, 0.12, 'body')],
  banner: [pole(1.82), edge([[0, 0.45], [0.68, 0.22], [0.68, 1.47], [0, 1.47]], 'body'),
    lamp('amber', 0.4, 0.14, 0.36, 1.14), lamp('amber', 0.12, 0.5, 0.36, 0.96)],
  nodachi: [sword(2.3, 0.21, 0.04), row(4, [0, 0.21, 0], lamp('kRed', 0.2, 0.072, 0, 1.16))],
  bulwark: [slats(5, 0.78, 0.26, 'kHazard'), twin(rod('iron', [0.088, 0.08, 1.34, 'y', 7], [0.35, -0.53, 0]))],
  iaido: [sword(1.88, 0.09, 0.18), ring('kRed', [0.12, 0.028, 'y', 12], [0, 0.3, 0])],
  gyro: [rotor(12, 0.32, 'kRed'), ring('kMirror', [0.39, 0.025, 'z', 16])],
  feint: [slats(4, 0.46, 0.095, 'dark'), lamp('kRed', 0.46, 0.05, 0, 0.08)],
  halo: [rotor(13, 0.5, 'kFire'), ring('brass', [0.59, 0.04, 'z', 20])],
  javelin: [pole(2.1), edge([[0, 1.65], [0.19, 1.87], [0, 2.54], [-0.19, 1.87]], 'kCyan')],
  phase: [rotor(3, 0.18, 'kPink'), twin(box('brass', [0.11, 0.62, 0.12], [0.23, 0, 0]))],
};
