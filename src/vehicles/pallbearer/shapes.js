// Shapes this hearse repeats: pointed chapel arches, swept mudguards, and long strips of cloth and coachwork.
import { box, loft, plate, ring, rod, tube } from '../../parts/pieces.js';

/** Up the right side of a pointed arch and down the left, as [x, y]. */
export function pointedArch(half, base, spring, apex, steps = 5) {
  const side = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (i / steps) * (Math.PI / 3);
    return [half * (2 * Math.cos(angle) - 1), spring + ((apex - spring) * Math.sin(angle)) / Math.sin(Math.PI / 3)];
  });
  const right = [[half, base], ...side];
  return [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}

/** The frame between two arches, open at the foot. Both are given as pointedArch arguments. */
export const archBand = (outer, inner) => [...pointedArch(...outer), ...pointedArch(...inner).reverse()];

export function oval(rx, ry, sides = 10, lift = 0) {
  return Array.from({ length: sides }, (_, i) => {
    const angle = ((i + 0.5) / sides) * Math.PI * 2;
    return [Math.cos(angle) * rx, Math.sin(angle) * ry + lift];
  });
}

/**
 * A mudguard with a dark lining. `stations` lists [z, crown height, inner edge, outer edge, lip depth] in the car's
 * own space and `origin` is where the part sits on the car.
 */
export function mudguard(stations, [ox, oy, oz]) {
  const skin = ([z, y, a, b, lip]) => {
    const at = (k, drop) => [a + (b - a) * k - ox, y - drop - oy];
    return [z - oz, [at(0, 0.07), at(0, 0.01), at(0.28, -0.035), at(0.6, -0.03), at(0.86, 0.02), at(1, 0.09),
      at(1, Math.max(lip, 0.1)), at(0.88, Math.max(lip, 0.1)), at(0.84, 0.09), at(0.6, 0.04), at(0.28, 0.035)]];
  };
  const lining = ([z, y, a, b, lip]) => {
    const at = (k, drop) => [a + (b - a) * k - ox, y - drop - oy];
    const low = Math.max(lip - 0.02, 0.1);
    return [z - oz, [at(0.05, 0.1), at(0.05, 0.05), at(0.6, 0.035), at(0.8, 0.07), at(0.86, low), at(0.8, low),
      at(0.74, 0.12), at(0.5, 0.09)]];
  };
  const along = (k, drop) => stations.map(([z, y, a, b, lip]) => [a + (b - a) * k - ox,
    y - oy - (drop === 'lip' ? Math.max(lip, 0.1) : drop), z - oz]);
  return [
    loft('body', stations.map(skin)), loft('seam', stations.map(lining)),
    tube('chrome', along(0.98, 'lip'), 0.016, { sides: 4 }), tube('black', along(0.42, -0.034), 0.016, { sides: 3 }),
  ];
}

/** Pleated cloth from z = 0 to its torn hem. `torn` lists how far each rag hangs past `long`. Outside faces -Y. */
export function drape(color, { top, hem, long, folds, deep = 0.03, torn }) {
  const width = (z) => top + (hem - top) * (z / long);
  const pleats = (z) => {
    const line = Array.from({ length: folds * 2 + 1 }, (_, i) => (
      [(i / (folds * 2) - 0.5) * width(z), (i % 2 ? deep : -deep) * (0.55 + (0.45 * z) / long)]));
    return [...line.map(([x, y]) => [x, y - 0.009]), ...line.map(([x, y]) => [x, y + 0.012]).reverse()];
  };
  const rag = (extra, i) => {
    const wide = hem / torn.length;
    const left = -hem / 2 + wide * i;
    const cut = (a, b, y) => [[left + wide * a, y - 0.012], [left + wide * b, y - 0.012], [left + wide * b, y + 0.012],
      [left + wide * a, y + 0.012]];
    const lean = i % 2 ? 0.2 : -0.12;
    return loft(color, [[long - 0.04, cut(0, 1, 0)], [long + extra * 0.5, cut(0.08, 0.86, 0.012)],
      [long + extra * 0.8, cut(0.26 + lean, 0.66 + lean, -0.012)], [long + extra, cut(0.46 + lean, 0.5 + lean, 0)]]);
  };
  return [loft(color, [0, long * 0.33, long * 0.66, long].map((z) => [z, pleats(z)])), torn.map(rag)];
}

/** A pointed end for a coachwork strip, like the dagged edge of a funeral canopy. */
export const dag = (color, x, wide, from, long, y = 0) => [
  plate(color, [[x - wide / 2, from - 0.03], [x + wide / 2, from - 0.03], [x + wide / 2, from + long * 0.35],
    [x, from + long], [x - wide / 2, from + long * 0.35]], [0.03, 0.007, 'y'], [0, y, 0]),
  rod('chrome', [0.014, 0.014, 0.05, 'y', 6], [x, y, from + long * 0.35]),
];

/** A piano hinge across a strip. */
export const pianoHinge = (wide, z, y) => [
  rod('chrome', [0.013, 0.013, wide, 'x', 5], [0, y, z]),
  ...[-0.32, 0, 0.32].map((k) => rod('steel', [0.02, 0.02, wide * 0.17, 'x', 5], [wide * k, y, z])),
];

/** Brass rings along the head of a curtain. */
export const curtainRings = (wide, count) => Array.from({ length: count }, (_, i) => (
  ring('brass', [0.035, 0.007, 'x', 6], [((i + 0.5) / count - 0.5) * wide, 0, -0.02])));

/** A stitched repair. */
export const patch = (color, wide, long, at, turn = 0) => [
  box(color, [wide, 0.012, long], at, { cut: 0, turn: [0, turn, 0] }),
  ...[-1, 1].flatMap((side) => [-0.3, 0, 0.3].map((k) => box('cream', [0.04, 0.02, 0.01],
    [at[0] + (wide / 2) * side, at[1], at[2] + long * k], { cut: 0 }))),
];
