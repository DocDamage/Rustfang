// Shop stock: the working shapes this truck uses by the hundred, kept light because there are so many of them.
import { box as bevelled, lathe, rod as turned, tube as bent, twin } from '../../parts/pieces.js';

const SLIM = 0.075; // bevels on anything thinner than this are too small to see
const BOLT = 0.031; // below this a round bar is a bolt head, and square ones will do

/** A box that only gets bevelled edges when it is thick enough to show them. */
export const box = (color, size, at, extra = {}) => (
  bevelled(color, size, at, Math.min(...size) < SLIM && !(extra.cut > 0.012) ? { ...extra, cut: 0 } : extra));

/** A round bar with no more sides than its size deserves. */
export const rod = (color, [top, bottom, long, axis, sides = 12], at, extra) => {
  const wide = Math.max(top, bottom);
  const enough = wide < BOLT ? (long < 0.08 ? 4 : 5) : wide < 0.07 ? 8 : sides;
  return turned(color, [top, bottom, long, axis, Math.min(sides, enough)], at, extra);
};

/** A bent pipe or cable, likewise. */
export const tube = (color, points, radius, extra) => bent(color, points, radius,
  { sides: radius < 0.03 ? 5 : 6, ...extra });

/** A strap round a pipe or bottle, `wide` along `axis`. */
export const band = (color, radius, wide, axis, at, sides = 16) => rod(color, [radius, radius, wide, axis, sides], at);

/** A bolted joint across a limb that lies along Z. */
export const pivot = (radius, wide, z) => [
  rod('iron', [radius, radius, wide * 0.8, 'x', 14], [0, 0, z]),
  twin(lathe('steel', [[0, 0.05], [radius * 0.5, 0.045], [radius * 0.62, 0.015], [radius * 1.05, 0.0],
    [radius * 1.05, -wide * 0.14]], 'x', [wide / 2, 0, z], { sides: 14 })),
];

/** A hydraulic ram along Z: fat cylinder, polished rod. */
export const piston = (x, y, from, to, radius) => {
  const middle = from + (to - from) * 0.55;
  return [
    rod('iron', [radius, radius, middle - from, 'z', 10], [x, y, (from + middle) / 2]),
    rod('steel', [radius * 1.2, radius * 1.2, 0.04, 'z', 10], [x, y, middle - 0.02]),
    rod('chrome', [radius * 0.52, radius * 0.52, to - middle, 'z', 8], [x, y, (middle + to) / 2]),
  ];
};

/** A ribbed sleeve from `from` to `to` along `axis`, with `folds` ridges between radius `low` and `high`. */
export const bellows = (color, [low, high], [from, to], folds, axis, at, sides = 12) => {
  const step = (to - from) / (folds * 2);
  const profile = Array.from({ length: folds * 2 + 1 }, (_, i) => [i % 2 ? high : low, to - i * step]);
  return lathe(color, [[0, to], ...profile, [0, from]], axis, at, { sides });
};
