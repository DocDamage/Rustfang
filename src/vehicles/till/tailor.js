// Tailored over a cast-iron boiler. The striped walls roll outward from the hips as coat tails.
import { arc, box, lathe, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { bolt, pair, UP } from '../industrial/chassis.js';

const edge = (color, path, width) => tube(color, path, width, { sides: 6 });

const vest = [
  // The waist narrows just below the bottom button and flares again above the belt.
  lathe('shade', [[0, -0.827], [0.436, -0.821], [0.398, -0.501], [0.471, -0.131],
    [0.561, 0.19], [0.473, 0.31], [0.244, 0.409], [0, 0.41]], 'y', [0, 0, -0.07], { sides: 16 }),
  rod('antique', [0.164, 0.204, 0.296, 'y', 12], [0, 0.412, 0]),
  ring('trim', [0.164, 0.026, 'y', 12], [0, 0.442, 0]),
  rod('shade', [0.186, 0.173, 1.288, 'x', 14], [0, 0.217, 0]),
  twin(
    plate('body', [[-0.018, 0.081], [0.354, 0.15], [0.269, -0.442],
      [0.361, -0.717], [0.131, -0.811], [-0.018, -0.682]], [0.136, 0.018, 'z'],
    [0, 0, 0.407], { turn: [-0.024, 0.183, 0] }),
    edge('gold', [[-0.007, -0.669, 0.49], [0.125, -0.796, 0.47], [0.341, -0.711, 0.45]], 0.014),
    // Folded satin lapel with a raised brass edge.
    plate('lapel', [[0.138, 0.368], [0.486, 0.279], [0.382, 0.155], [0.526, 0.112],
      [0.354, -0.304], [0.344, -0.535], [0.492, -0.808], [0.331, -0.737], [0.233, -0.483],
      [0.26, -0.133], [0.309, 0.103], [0.169, 0.257]], [0.126, 0.016, 'z'],
    [0, 0, 0.405], { turn: [0, 0.09, 0] }),
    edge('gold', [[0.224, 0.346, 0.454], [0.304, 0.1, 0.456], [0.258, -0.378, 0.45],
      [0.314, -0.656, 0.449], [0.48, -0.811, 0.425]], 0.014),
    rod('gold', [0.029, 0.029, 0.037, 'z', 8], [0.372, 0.242, 0.445]),
  ),
  plate('ivory', [[-0.234, 0.358], [0.235, 0.358], [0, -0.13]],
    [0.043, 0.01, 'z'], [0, 0, 0.471]),
  twin(
    box('shade', [0.039, 0.394, 0.035], [0.126, 0.041, 0.49], { turn: [0, 0, -0.751] }),
    box('gold', [0.014, 0.389, 0.028], [0.143, 0.033, 0.503], { turn: [0, 0, -0.751] }),
    plate('ruby', [[0, 0.318], [0.161, 0.399], [0.216, 0.383], [0.224, 0.235],
      [0.181, 0.204], [0.016, 0.257]], [0.108, 0.021, 'z'], [0, 0, 0.526]),
    plate('wine', [[0.059, 0.296], [0.19, 0.335], [0.153, 0.301], [0.186, 0.267]],
      [0.016, 0.003, 'z'], [0, 0, 0.579]),
  ),
  box('gold', [0.127, 0.129, 0.129], [0, 0.301, 0.581], { cut: 0.031 }),
  box('wine', [0.034, 0.528, 0.029], [0, -0.403, 0.49]),
  row(3, [0, 0.183, 0], rod('gold', [0.036, 0.042, 0.048, 'z', 10], [0, -0.405, 0.52])),
  // A watch chain emerging from the second buttonhole.
  ...Array.from({ length: 12 }, (_, i) => {
    const k = i / 11;
    return ring('gold', [0.021, 0.007, 'z', 7], [0.286 * k, -0.394 - k * 0.094 - Math.sin(k * 3.14) * 0.116,
      0.524 - k * 0.067], { turn: [0, i % 2 ? 0.96 : 0, 0] });
  }),
];

const waist = [
  box('shade', [0.818, 0.467, 0.619], [0, 0.128, -0.05], { cut: 0.118 }),
  rod('lapel', [0.451, 0.386, 0.313, 'y', 14], [0, 0.29, -0.028]),
  row(2, [0, 0.112, 0], ring('gold', [0.414, 0.018, 'y', 16], [0, 0.294, -0.028])),
  twin(rod('antique', [0.191, 0.211, 0.17, 'x', 12], [0.332, 0, 0])),
  box('gold', [0.132, 0.132, 0.092], [0, 0.27, 0.401], { turn: [0, 0, 0.785] }),
];

function tail(width, length, inner) {
  // Each gore's long outer edge dips to a sharp point. The lining is the outside of the kiosk.
  const tip = (u) => -length * (0.78 + 0.21 * u + 0.06 * Math.cos(5.7 * u));
  const x = (u) => (u - 0.5) * width;
  const line = Array.from({ length: 8 }, (_, i) => [x(i / 7), tip(i / 7)]);
  const shape = [
    plate('shade', [[-width * 0.45, 0], ...line, [width * 0.45, 0]], [0.076, 0.011, 'z']),
    edge('gold', [[x(0.064), -0.009, 0.045], ...line.map(([a, b]) => [a, b + 0.019, 0.045]),
      [x(0.946), -0.009, 0.045]], 0.016),
    edge('lapel', [[x(0.099), -0.061, -0.049], ...line.map(([a, b]) => [a * 0.926, b + 0.067, -0.049]),
      [x(0.903), -0.061, -0.049]], 0.016),
  ];
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.053) / 4;
    const b = (i + 0.953) / 4;
    shape.push(plate((i + inner) % 2 === 0 ? 'ivory' : 'body', [[x(a) * 0.89, 0],
      [x(a) * 0.919, tip(a) + 0.076], [x(b) * 0.919, tip(b) + 0.076], [x(b) * 0.89, 0]],
    [0.018, 0.004, 'z'], [0, 0, 0.041]));
  }
  return shape;
}

function lames(width, rise) {
  // Curved shells are struck with cream stripes and pinned at the corners.
  const pieces = [];
  const x = width * 0.5;
  for (let i = 0; i < 3; i++) {
    const y = rise * (1 - i);
    const z = [0.011, 0.071, 0.082][i];
    const bevel = 0.036;
    const arch = [[-x, -rise * 0.5], [-x, rise * 0.5 - bevel], [-x + bevel, rise * 0.5],
      [x - bevel, rise * 0.5], [x, rise * 0.5 - bevel], [x, -rise * 0.5]];
    pieces.push(
      box('shade', [width + 0.013, rise + 0.034, 0.127], [0, y, z - 0.031], { cut: 0.017 }),
      plate('body', arch, [0.067, 0.015, 'z'], [0, y, z + 0.04]),
      row(2, [0, rise * 0.897, 0], box('gold', [width, 0.032, 0.042], [0, y, z + 0.071])),
      box('ivory', [0.086, rise * 0.76, 0.018], [0.059, y, z + 0.081]),
      twin(box('antique', [0.019, rise * 0.86, 0.016], [x - 0.026, y, z + 0.076])),
      twin(rod('gold', [0.011, 0.018, 0.027, 'z', 8], [x - 0.113, y, z + 0.087])),
      twin(rod('antique', [0.019, 0.021, 0.026, 'z', 7], [x - 0.062, y, z + 0.087])),
    );
  }
  return pieces;
}

const collar = [
  ...[0.385, 0.469].map((r) => tube('gold', arc(0, 0.136, r, 42, 138).map(([x, y]) =>
    [x, y * 0.71, 0.107]), 0.017)),
  rod('shade', [0.187, 0.154, 0.254, 'y', 12], [0, 0.297, 0]),
];

export const COAT = [
  bolt('waistcoat', vest, [0, 1.012, 0.152], 'chest', [0, 0, 0], { delay: 0.016 }),
  bolt('buckle', waist, [0, 0.55, -0.258], 'pelvis', [0, 0, 0]),
  bolt('collar', collar, [0, 1.098, -0.313], 'chest', [0, 0.155, -0.115]),
  pair('epaulet', lames(0.613, 0.166), [0.616, 2.524, 0.127, -UP, 0, 0],
    'chest', [0.774, 0.225, 0.091, -0.636, 0.663, 0.374], { delay: 0.028 }),
  pair('flank', lames(0.604, 0.196), [0.616, 2.524, -0.462, -UP, 0, 0],
    'pelvis', [0.478, -0.112, 0.206, -0.536, 0.714, 0.097], { delay: 0.154, sway: 0.23 }),
  pair('lining', tail(0.817, 1.901, 0), [0.911, 2.384, 0.349, 0, UP, 0],
    'pelvis', [0.361, 0.296, -0.162, 0.397, -0.218, 0.602], { sway: 0.37, delay: 0.188 }),
  pair('train', tail(0.816, 2.047, 1), [0.911, 2.386, -0.427, 0, UP, 0],
    'pelvis', [0.289, 0.324, -0.398, 0.548, -0.061, 0.356], { sway: 0.52, delay: 0.21 }),
];
