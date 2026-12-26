// A pair of white gloves, one red ticket and a concealed blade in the trim of the front posts.
import { arc, box, plate, ring, rod, row, tube, twin } from '../../parts/pieces.js';
import { letters } from '../../parts/letters.js';
import { bolt, UP } from '../industrial/chassis.js';

function glove(side) {
  return [
    box('ivory', [0.306, 0.274, 0.242], [0, 0, -0.003], { cut: 0.064 }),
    ring('linen', [0.128, 0.024, 'y', 11], [0, 0.113, 0]),
    ...Array.from({ length: 4 }, (_, i) => {
      const x = (i - 1.5) * 0.073;
      const y = Math.abs(x) * 0.257;
      return [
        box('ivory', [0.071, 0.105, 0.162], [x, y - 0.119, 0.057], { cut: 0.024 }),
        box('trim', [0.071, 0.122, 0.081], [x, y - 0.037, 0.127], { cut: 0.021, turn: [0.34, 0, 0] }),
        box('ivory', [0.064, 0.074, 0.088], [x, y + 0.036, 0.112], { cut: 0.024, turn: [-0.4, 0, 0] }),
      ];
    }),
    tube('ivory', [[side * 0.107, 0.084, -0.031], [side * 0.168, 0.058, 0.052],
      [side * 0.157, 0.056, 0.141], [side * 0.089, 0.06, 0.157]], 0.058),
    rod('gold', [0.039, 0.041, 0.05, 'z', 7], [side * 0.109, 0.033, -0.096]),
  ];
}

const ticket = [
  plate('ruby', [[-0.281, -0.124], [-0.281, -0.029], [-0.253, 0], [-0.281, 0.029], [-0.281, 0.124],
    [0.281, 0.124], [0.281, 0.029], [0.253, 0], [0.281, -0.029], [0.281, -0.124]], [0.027, 0.004, 'z']),
  box('ivory', [0.462, 0.203, 0.032]),
  box('ruby', [0.446, 0.184, 0.036]),
  box('ivory', [0.429, 0.169, 0.04]),
  letters('body', 'ONE', 0.112, [0, 0, 0.024]),
  twin(
    row(6, [0, 0.03, 0], box('ruby', [0.009, 0.015, 0.047], [0.141, 0, 0])),
    rod('body', [0.027, 0.027, 0.047, 'z', 4], [0.178, 0, 0]),
  ),
];

const handle = [
  rod('shade', [0.056, 0.051, 0.603, 'z', 12], [0, 0, -0.027]),
  row(11, [0, 0, 0.046], ring('antique', [0.053, 0.009, 'z', 9], [0, 0, -0.048])),
  rod('antique', [0.141, 0.171, 0.048, 'z', 16], [0, 0, 0.231]),
  ring('gold', [0.159, 0.022, 'z', 16], [0, 0, 0.231]),
  rod('gold', [0.053, 0.089, 0.102, 'z', 10], [0, 0, 0.295]),
  tube('gold', arc(0.131, -0.312, 0.131, 180, 396, 15).map(([x, z]) => [x, 0, z]), 0.044),
  rod('ruby', [0.047, 0.047, 0.063, 'y', 9], [0.239, 0, -0.238]),
];

// Split down the two gilded rails. Each half sits in the same wrist coordinate system when drawn.
const blade = [
  plate('chrome', [[-0.052, 0], [0.052, 0], [0.043, 1.147], [-0.043, 1.147]], [0.028, 0.006, 'y']),
  rod('glint', [0.012, 0.016, 1.147, 'z', 6], [-0.048, 0, 0.573], { glow: true }),
  rod('gold', [0.009, 0.018, 1.147, 'z', 6], [0.046, 0, 0.573]),
];
const point = [
  plate('chrome', [[-0.043, 0], [0.043, 0], [0.068, 0.743], [0.131, 1.147],
    [0.013, 0.967], [-0.02, 0.774]], [0.026, 0.006, 'y']),
  tube('glint', [[-0.043, 0, 0], [-0.02, 0, 0.774], [0.013, 0, 0.967], [0.131, 0, 1.147]],
    0.012, { glow: true }),
  tube('gold', [[0.043, 0, 0], [0.068, 0, 0.743], [0.131, 0, 1.147]], 0.009),
];
const wrist = (d) => [
  d * Math.sin(-0.234), -0.165 - d * Math.cos(-0.234) * Math.sin(1.825),
  d * Math.cos(-0.234) * Math.cos(1.825), 1.825, -0.234, 0.754,
];

export const INVITATION = [
  bolt('handL', glove(1), [0.566, 1.311, 0.862, -UP, 0, 0], 'handL', [0, -0.165, 0]),
  bolt('handR', glove(-1), [-0.566, 1.311, 0.862, -UP, 0, 0], 'handR', [0, -0.165, 0]),
  bolt('ticket', ticket, [0.646, 1.532, 0.988, 0, -0.178, 0.211],
    'handL', [0.246, -0.277, -0.047, 1.627, -0.268, -0.87]),
  bolt('cane', handle, [-0.57, 1.29, 0.881, 0, UP, 0], 'handR', wrist(0)),
  bolt('steel', blade, [-0.904, 1.173, 0.83, -UP, 0, 0], 'handR', wrist(0.296)),
  bolt('kiss', point, [0.904, 1.173, 0.83, -UP, 0, 0], 'handR', wrist(1.443)),
];
