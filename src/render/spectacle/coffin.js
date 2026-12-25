// Pallbearer's stock: coffins, their lids, nails, and the hearses of everyone who has already had one.
import { box, lathe, plate, ring, rod, twin } from '../../parts/pieces.js';

const SHAPE = [[-0.85, -3], [0.85, -3], [1.5, 1.7], [0.95, 3], [-0.95, 3], [-1.5, 1.7]];
const inset = (k) => SHAPE.map(([x, y]) => [x * k, y * (k + 0.04)]);
const DEEP = 1.5;

/** One side of the box, standing on the line between two corners of the outline. */
function side([ax, ay], [bx, by]) {
  const long = Math.hypot(bx - ax, by - ay);
  return box('wood', [long + 0.1, 0.12, DEEP], [(ax + bx) / 2, (ay + by) / 2, 0], {
    turn: [0, 0, Math.atan2(by - ay, bx - ax)], cut: 0.02 });
}

const sides = SHAPE.map((from, i) => side(from, SHAPE[(i + 1) % SHAPE.length]));
const handle = (y) => twin(ring('brass', [0.2, 0.05, 'x', 14], [1.46, y, 0]),
  box('brass', [0.06, 0.5, 0.16], [1.38, y + 0.16, 0]));

const cross = [box('brass', [0.16, 1.9, 0.08], [0, 0.9, 0.12]), box('brass', [0.9, 0.16, 0.08], [0, 1.3, 0.12])];

/** Standing on its foot and open to the front. The middle of it is the middle of the box. */
export const COFFIN_BOX = [
  plate('wood', SHAPE, [0.14, 0.03, 'z'], [0, 0, -DEEP / 2]), ...sides,
  plate('velvet', inset(0.93), [0.1, 0, 'z'], [0, 0, -DEEP / 2 + 0.12]),
  box('bone', [1.3, 0.7, 0.24], [0, 2.1, -DEEP / 2 + 0.26], { cut: 0.1 }), // a pillow
  ...handle(0.4), ...handle(-1.4),
];

export const COFFIN_LID = [
  plate('wood', inset(1.05), [0.16, 0.05, 'z'], [0, 0, 0]), plate('wood', inset(0.8), [0.14, 0.05, 'z'], [0, 0, 0.12]),
  ...cross.map((piece) => ({ ...piece, at: [piece.at[0], piece.at[1], 0.24] })),
  box('brass', [0.8, 0.36, 0.05], [0, -1.2, 0.22]),
];

export const NAIL = [rod('steel', [0.05, 0.02, 0.9, 'z', 8], [0, 0, 0]), rod('steel', [0.16, 0.16, 0.08, 'z', 12],
  [0, 0, 0.45])];

const glowing = { glow: true };
/** A bedsheet with a grudge. Faces along z. */
export const GHOST = [
  lathe('ghost', [[0.02, 1.15], [0.42, 1.02], [0.62, 0.7], [0.66, 0.2], [0.58, -0.5], [0.42, -1.2], [0.2, -1.9],
    [0.02, -2.5]], 'y', [0, 0, 0], glowing),
  ...twin(lathe('ghostDark', [[0.01, 0.2], [0.15, 0.08], [0.15, -0.1], [0.01, -0.22]], 'y', [0.23, 0.62, 0.54],
    glowing)),
  lathe('ghostDark', [[0.01, 0.3], [0.19, 0.1], [0.19, -0.14], [0.01, -0.34]], 'y', [0, 0.02, 0.56], glowing),
  ...twin(rod('ghost', [0.07, 0.2, 1.3, 'z', 8], [0.62, 0.15, 0.75], { turn: [0.1, -0.12, 0], ...glowing }),
    ...[-0.1, 0, 0.1].map((x) => rod('ghost', [0.02, 0.04, 0.4, 'z', 5], [0.7 + x, 0.2 + Math.abs(x), 1.5],
      { turn: [-0.3, x * 3, 0], ...glowing }))),
];

const BODY = [[-3.6, 0.6], [3.3, 0.6], [3.7, 1.0], [3.5, 1.5], [1.6, 1.75], [0.9, 2.7], [-3.2, 2.85], [-3.7, 2.2]];
/** Side on, nose along z. Whatever it is made of, you can see it is a hearse. */
export const GHOST_HEARSE = [
  plate('ghost', BODY, [2.2, 0.2, 'x'], [0, 0, 0], glowing),
  ...twin(
    plate('ghostDark', [[-3.1, 1.75], [-0.7, 1.75], [-0.7, 2.5], [-3.0, 2.6]], [0.06, 0, 'x'], [1.12, 0, 0], glowing),
    plate('ghostDark', [[-0.4, 1.75], [1.3, 1.75], [0.75, 2.5], [-0.4, 2.5]], [0.06, 0, 'x'], [1.12, 0, 0], glowing),
    plate('ghost', [[-2.0, 1.75], [-1.7, 1.75], [-1.7, 2.55], [-2.0, 2.55]], [0.1, 0, 'x'], [1.12, 0, 0], glowing),
    ring('ghostDark', [0.55, 0.2, 'x', 16], [1.05, 0.6, 2.4], glowing),
    ring('ghostDark', [0.55, 0.2, 'x', 16], [1.05, 0.6, -2.4], glowing),
    lathe('white', [[0.02, 0.1], [0.26, 0.06], [0.3, -0.08]], 'z', [0.72, 1.2, 3.62], glowing),
    plate('ghost', [[-3.9, 2.1], [-2.6, 2.3], [-3.9, 3.1]], [0.1, 0, 'x'], [1.0, 0, 0], glowing),
  ),
  plate('ghostDark', [[-0.55, 0.85], [0.55, 0.85], [0.45, 1.4], [-0.45, 1.4]], [0.06, 0, 'z'], [0, 0, 3.66], glowing),
  plate('white', [[-0.9, 1.85], [0.9, 1.85], [0.7, 2.5], [-0.7, 2.5]], [0.05, 0, 'z'], [0, 0, 1.3], {
    turn: [-0.62, 0, 0], ...glowing }),
];
