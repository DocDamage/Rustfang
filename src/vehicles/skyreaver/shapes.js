// Outlines that keep coming back on this airframe. Everything is folded; the only curves are where the fire comes out.
import { box, loft, plate, row, tube } from '../../parts/pieces.js';

/** A hull seen from the front: narrow belly, sharp chine, flat deck with a ridge. */
export const keel = (w, low, chine, high, peak = 0.02) => [[-w * 0.5, low], [w * 0.5, low], [w, chine],
  [w * 0.55, high], [0, high + peak], [-w * 0.55, high], [-w, chine]];

/** A rectangle. */
export const slab = (w, low, high) => [[-w, low], [w, low], [w, high], [-w, high]];

/** A curved lame `w` either side, lying along Z from `z0` to `z1` and swelling downward by `belly`. */
export const lame = (color, w, z0, z1, y, belly = 0.05) => loft(color, [[z0, [[-w, y], [-w * 0.6, y - belly],
  [w * 0.6, y - belly], [w, y], [w * 0.6, y - belly + 0.035], [-w * 0.6, y - belly + 0.035]]],
[z1, [[-w * 1.06, y - 0.02], [-w * 0.62, y - belly - 0.025], [w * 0.62, y - belly - 0.025], [w * 1.06, y - 0.02],
  [w * 0.6, y - belly + 0.01], [-w * 0.6, y - belly + 0.01]]]]);

/** Silk lacing across a lame: samurai armour is mostly knots, and so are heat shields. */
export const lacing = (w, z, y, count = 5) => row(count, [(w * 1.7) / count, 0, 0],
  box('cord', [0.03, 0.018, 0.075], [0, y, z], { cut: 0 }));

/** A flat vane `thick` metres through with a bright leading edge. `lead` lists the edge points out of `outline`. */
export const vane = (outline, lead, thick, axis, { color = 'body', edge = 'edge' } = {}) => [
  plate(color, outline, [thick, thick * 0.3, axis]),
  tube(edge, lead.map(([a, b]) => (axis === 'x' ? [0, b, a] : axis === 'y' ? [a, 0, b] : [a, b, 0])), thick * 0.52,
    { sides: 5 }),
];
