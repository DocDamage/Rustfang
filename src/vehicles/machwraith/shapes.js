// The cross sections this bodywork keeps coming back to. The wind has been over all of it.
import { box, loft, plate, rod, row, twin } from '../../parts/pieces.js';

/** A blade seen from the front: narrow floor, hard waterline, and a ridge along the top. */
export const keel = (w, low, mid, high) => [[-w * 0.45, low], [w * 0.45, low], [w, mid], [w * 0.62, mid + (high - mid)
  * 0.72], [w * 0.16, high], [-w * 0.16, high], [-w * 0.62, mid + (high - mid) * 0.72], [-w, mid]];

/** The left half of the same, flat along the middle. */
export const half = (w, low, mid, high) => [[0, low], [w * 0.5, low], [w, mid], [w * 0.62, mid + (high - mid) * 0.72],
  [w * 0.14, high], [0, high]];

/** A scale of armour, bowed outward: `w` wide, `t` thick, pointed at the front if `tip` is small. */
export const scale = (w, t) => [[-w, 0], [w, 0], [w * 0.86, t * 0.6], [w * 0.4, t], [-w * 0.4, t],
  [-w * 0.86, t * 0.6]];

/** Lacquered plates laced one over the next, from z = 0 outward. `rows` lists [half width, colour]. */
export const lamellar = (rows, step, thick = 0.05) => rows.flatMap(([w, color], i) => [
  loft(color, [[-step * 0.62, scale(w * 0.97, thick * 0.7)], [step * 0.5, scale(w, thick)],
    [step * 0.62, scale(w * 0.96, thick * 0.5)]], [0, thick * 0.16 * (rows.length - i), i * step]),
  row(Math.max(2, Math.round(w * 16)), [0.062, 0, 0], box('cord', [0.016, 0.012, step * 0.42],
    [0, thick * (1 + 0.16 * (rows.length - i)), i * step - step * 0.26], { cut: 0 })),
]);

/** Slots cut in a panel, for heat to come out of. */
export const vents = (count, step, size, at, turn) => row(count, step, box('seam', size, at, { cut: 0, turn }));

/** A fastener in each corner of a rectangle lying across x. */
export const pins = (x, y, z, high, long) => twin([-1, 1].flatMap((a) => [-1, 1].map((b) => (
  rod('chrome', [0.011, 0.011, 0.016, 'x', 6], [x, y + a * high, z + b * long])))));

/** A swept blade of a fin, lying across x. */
export const fin = (color, root, tall, sweep, thick, at = [0, 0, 0]) => plate(color, [[-root * 0.5, 0], [root * 0.5, 0],
  [root * 0.12 - sweep * 0.6, tall * 0.8], [-root * 0.3 - sweep, tall], [-root * 0.42 - sweep * 0.7, tall * 0.6]],
[thick, thick * 0.35, 'x'], at);
