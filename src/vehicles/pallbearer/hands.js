// Skeleton hands. They hang down -Y with the palm facing -X and the thumb to the front, as a left hand would.
import { box, lathe, rod, row } from '../../parts/pieces.js';

/** A jointed finger from `from`. Each step is [angle from straight down toward the palm, length]. */
function finger(from, splay, steps, thick) {
  let [x, y] = [0, 0];
  const place = (a, b) => [from[0] + a, from[1] + b * Math.cos(splay), from[2] + b * Math.sin(splay)];
  return steps.flatMap(([angle, long], i) => {
    const [dx, dy] = [-Math.sin(angle), -Math.cos(angle)];
    const [x0, y0] = [x, y];
    x += dx * long;
    y += dy * long;
    const middle = place((x0 + x) / 2, (y0 + y) / 2);
    const turn = [splay, 0, -angle];
    const knuckle = rod('steel', [thick * 1.35, thick * 1.35, thick * 2.5, 'z', 9], place(x0, y0),
      { turn: [splay, 0, 0] });
    // The last joint is a long claw.
    if (i === steps.length - 1) {
      return [knuckle, lathe('body', [[0, long * 0.5], [thick * 1.1, long * 0.46], [thick * 0.95, long * 0.1],
        [thick * 0.5, -long * 0.3], [0, -long * 0.56]], 'y', middle, { turn, sides: 7 })];
    }
    return [knuckle, rod('body', [thick * 0.95, thick * 0.7, long, 'y', 8], middle, { turn }),
      box('iron', [thick * 0.7, long * 0.7, thick * 0.8], [middle[0] + thick * 0.75, middle[1], middle[2]],
        { turn, cut: 0 })];
  });
}

const PALM = [
  rod('iron', [0.075, 0.085, 0.14, 'y', 12], [0, 0.03, 0]), rod('chrome', [0.095, 0.095, 0.03, 'y', 14], [0, -0.02, 0]),
  box('steel', [0.1, 0.18, 0.24], [0.0, -0.12, 0], { taper: [1, 0.7, 0], cut: 0.025 }),
  box('body', [0.05, 0.2, 0.25], [0.06, -0.13, 0], { taper: [0.8, 0.66, 0], cut: 0.018 }),
  row(4, [0, 0, 0.062], box('shade', [0.02, 0.17, 0.02], [0.088, -0.13, 0], { cut: 0.006 })),
  row(2, [0, 0, 0.1], rod('chrome', [0.014, 0.014, 0.02, 'x', 6], [0.088, -0.05, 0])),
];

const SPREAD = [[-0.1, 0.16], [-0.035, 0.05], [0.035, -0.06], [0.1, -0.18]];

/** Long fingers half curled, ready to take hold of somebody. */
export const CLAW = [
  PALM,
  ...SPREAD.map(([z, splay], i) => finger([0.02, -0.21, z], splay,
    [[0.12 + i * 0.05, 0.2], [0.5 + i * 0.06, 0.18 - Math.abs(i - 1.5) * 0.012], [0.95 + i * 0.05, 0.27]], 0.03)),
  finger([-0.02, -0.08, 0.12], -0.75, [[0.35, 0.16], [0.7, 0.15], [1.0, 0.2]], 0.032),
];

/** Fingers wrapped round a shaft that runs along Z, 0.2 m below the wrist. */
export const GRASP = [
  PALM,
  ...SPREAD.map(([z]) => finger([0.055, -0.13, z], 0, [[0.05, 0.13], [1.25, 0.15], [2.75, 0.12], [3.5, 0.11]], 0.03)),
  finger([-0.02, -0.06, 0.13], -0.2, [[0.8, 0.12], [-0.1, 0.13], [-1.2, 0.13]], 0.032),
];

/** The same pieces for the other side of the body. */
export const otherSide = (pieces) => pieces.flat(4).map((piece) => ({ ...piece, flip: !piece.flip }));
