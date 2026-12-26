// Street-side louvers split into layered sode, the lower skirts attach to the hip joints.
import { box, plate, rod, row, scaled, tube, twin } from '../../parts/pieces.js';
import { bolt, pair, UP } from './chassis.js';

export function lames(name, car, bone, home, width, height, color, edge, extra = {}) {
  const n = 3;
  const step = height / n;
  const w = width / 2;
  const plates = Array.from({ length: n }, (_, index) => {
    const y = step * (1 - index);
    const z = 0.053 * index;
    const turn = [-0.16, 0, 0];
    return [
      box('shade', [width + 0.034, step + 0.054, 0.127], [0, y, z - 0.062], { turn, cut: 0.023 }),
      box(color, [width, step, 0.094], [0, y, z], { turn, cut: 0.021 }),
      box(edge, [width, 0.045, 0.05], [0, y - step / 2, z + 0.044], { turn, cut: 0.01 }),
      twin(rod('chrome', [0.018, 0.022, 0.04, 'z', 6], [w - 0.065, y + 0.024, z + 0.05])),
    ];
  });
  if (name === 'sode') {
    // An arch over the shoulder bridges the exposed hinge without locking the arm to the chest.
    plates.push(
      box('shade', [width * 0.91, height * 0.41, 0.365], [0, 0.099, -0.187], { cut: 0.059 }),
      box(edge, [width, 0.084, 0.375], [0, height / 2, -0.134], { cut: 0.023 }),
      twin(
        box(color, [0.061, height * 0.918, 0.194], [w - 0.022, 0, -0.084], { turn: [-0.147, 0, 0] }),
        row(3, [0, step, -0.053], rod('trim', [0.029, 0.028, 0.043, 'x', 6], [w, -0.019, -0.034])),
      ),
    );
  }
  return pair(name, plates, car, bone, home, extra);
}

export function mask(at, crown, size = 1) {
  const shell = [
    rod('shade', [0.32, 0.28, 0.47, 'y', 10], [0, 0.28, 0]),
    rod('body', [0.19, 0.36, 0.23, 'y', 12], [0, 0.53, 0]),
    rod('trim', [0.37, 0.394, 0.054, 'y', 12], [0, 0.42, 0]),
    twin(
      plate('shade', [[0.24, -0.12], [0.46, -0.12], [0.29, 0.39], [0.18, 0.38]],
        [0.48, 0.018, 'z'], [0, 0.06, -0.04]),
      row(2, [0.047, -0.15, 0], box('body', [0.075, 0.16, 0.54], [0.36, 0.17, -0.04],
        { turn: [0, 0, 0.34] })),
      box('eye', [0.204, 0.067, 0.066], [0.111, 0.305, 0.309], { glow: true, turn: [0, 0.25, 0.22] }),
      box('trim', [0.088, 0.2, 0.094], [0.21, 0.142, 0.23], { turn: [0, 0, -0.51] }),
    ),
    box('steel', [0.315, 0.22, 0.2], [0, 0.136, 0.265], { cut: 0.047, taper: [1.28, 1, 0] }),
    row(5, [0.049, 0, 0], box('seam', [0.03, 0.113, 0.04], [0, 0.126, 0.361])),
    box('trim', [0.06, 0.14, 0.09], [0, 0.25, 0.348], { cut: 0.016 }),
  ];
  return [
    bolt('helmet', scaled(size, shell), at, 'head', [0, 0, 0], { delay: 0.15 }),
    bolt('maedate', crown.shape, crown.car, 'head', [0, size * 0.46, size * 0.26], { delay: 0.23 }),
  ];
}

export function coach(front, y, width, visor) {
  const w = width / 2;
  return [
    bolt('windscreen', [
      box('body', [width, 1.04, 0.32], [0, 0, 0], { cut: 0.065 }),
      box(visor, [width + 0.01, 0.58, 0.26], [0, 0.23, 0.064], { cut: 0.052 }),
      twin(
        box('glass', [w - 0.111, 0.453, 0.084], [w / 2 - 0.01, 0.23, 0.202], { cut: 0.018 }),
        box('steel', [0.04, 0.387, 0.019], [w * 0.754, 0.229, 0.243], { turn: [0, 0, -0.412] }),
        box('seam', [w * 0.56, 0.032, 0.042], [w * 0.51, 0.109, 0.247], { turn: [0, 0, -0.39] }),
        box('iron', [0.34, 0.21, 0.12], [w - 0.23, -0.265, 0.18], { cut: 0.027 }),
        box('lamp', [0.26, 0.137, 0.055], [w - 0.23, -0.265, 0.235], { glow: true }),
      ),
      box('seam', [0.72, 0.39, 0.12], [0, -0.26, 0.18], { cut: 0.04 }),
      row(4, [0, 0.08, 0], box('steel', [0.66, 0.04, 0.064], [0, -0.26, 0.23])),
    ], [0, y, front], 'chest', [0, 0.1, 0.452, -0.09, 0, 0], { delay: 0.06 }),
    pair('door', [
      box('body', [0.184, 0.98, 0.79], [0, 0, 0], { cut: 0.03 }),
      box(visor, [0.19, 0.555, 0.791], [0, 0.24, 0], { cut: 0.03 }),
      box('glass', [0.072, 0.438, 0.628], [0.08, 0.232, 0.017], { cut: 0.02 }),
      box('steel', [0.082, 0.03, 0.14], [0.1, -0.145, -0.24]),
      tube('steel', [[0.09, 0.29, 0.34], [0.21, 0.29, 0.37], [0.21, 0.08, 0.37]], 0.018),
      box('dark', [0.11, 0.235, 0.08], [0.21, 0.185, 0.37], { cut: 0.024 }),
    ], [w - 0.091, y, front - 0.565], 'thigh', [0.299, -0.41, -0.053, 0, 0.12, 0.21]),
    pair('bumper', [
      box('shade', [w, 0.269, 0.28], [0, 0, 0], { cut: 0.046 }),
      row(3, [w * 0.26, 0, 0], box('hazard', [0.125, 0.252, 0.032], [0, 0, 0.139],
        { turn: [0, 0, 0.51] })),
    ], [w / 2, y - 0.63, front + 0.101], 'calf', [0.01, -0.58, 0.299, 0, 0, UP]),
  ];
}
