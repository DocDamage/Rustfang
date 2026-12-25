// Rounded bodywork: the domes and bulging wings of a 1950s truck.
import { box, loft, plate, row, rod, tube } from '../../parts/pieces.js';

/** A rounded shoulder from [w, low] up to [0, high]. Smaller `full` makes it squarer. */
export const dome = (w, low, high, steps = 7, full = 0.68) => Array.from({ length: steps + 1 }, (_, i) => {
  const a = (i / steps) * (Math.PI / 2);
  return [w * Math.cos(a) ** full, low + (high - low) * Math.sin(a) ** full];
});

/** A whole arch, both shoulders, closed along the bottom. */
export const arch = (w, low, high, steps = 6, full = 0.62) => {
  const right = dome(w, low, high, steps, full);
  return [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
};

/** A smooth value through [z, value] points. */
function through(points) {
  const last = points.length - 1;
  const slope = points.map((_, i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(last, i + 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (z) => {
    let i = 0;
    while (i < last - 1 && points[i + 1][0] <= z) i++;
    const [[z0, a], [z1, b]] = [points[i], points[i + 1]];
    const h = z1 - z0;
    const t = (z - z0) / h;
    return (2 * t ** 3 - 3 * t * t + 1) * a + (t ** 3 - 2 * t * t + t) * h * slope[i]
      + (3 * t * t - 2 * t ** 3) * b + (t ** 3 - t * t) * h * slope[i + 1];
  };
}

/**
 * A bulging wing with its wheel arch cut away, lying along Z. `line` lists [z, top, out] from back to front, `inside`
 * is the flat inner side, and the tyre turns about [hubZ, hubY] with `clear` metres of room.
 */
export function wing({ line, inside, hub: [hubZ, hubY], clear }) {
  const top = through(line.map(([z, y]) => [z, y]));
  const out = through(line.map(([z, , x]) => [z, x]));
  const rim = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 14) * Math.PI;
    return [hubZ - Math.cos(a) * clear, hubY + Math.sin(a) * clear];
  });
  const flat = (from, to) => [0, 0.34, 0.68].map((k) => [from + (to - from) * k, hubY]);
  const [back, front] = [line[0][0], line.at(-1)[0]];
  const under = [...flat(back, hubZ - clear), ...rim, ...flat(front, hubZ + clear).reverse()];
  const high = (z, low) => Math.max(top(z), low + 0.05);
  const inner = under.filter(([z, low]) => top(z) - low > 0.1);
  return [
    loft('body', under.map(([z, low]) => [z, [[inside, low], [out(z) - 0.02, low],
      ...dome(out(z) - inside, low + 0.015, high(z, low)).map(([x, y]) => [inside + x, y])]])),
    // Dark lining under the arch, then a rolled lip.
    loft('seam', rim.slice(1, -1).map(([z, y]) => [z, [[inside + 0.02, y - 0.014], [out(z) - 0.05, y - 0.014],
      [out(z) - 0.05, y + 0.004], [inside + 0.02, y + 0.004]]])),
    tube('shade', rim.filter((_, i) => i % 2 === 0).map(([z, y]) => [out(z) - 0.012, y, z]), 0.024),
    // The inner face is ribbed and bolted, because the robot shows it.
    plate('dark', [...inner.map(([z, low]) => [z, top(z) - 0.035]), ...[...inner].reverse().map(([z, low]) => (
      [z, low + 0.025]))], [0.03, 0.006, 'x'], [inside - 0.012, 0, 0]),
    ...[-0.72, -0.36, 0, 0.36, 0.72].map((k) => {
      const z = hubZ + k * clear;
      const low = hubY + Math.sqrt(1 - k * k) * clear;
      const tall = Math.max(0.05, top(z) - low - 0.05);
      return [box('steel', [0.03, tall, 0.04], [inside - 0.035, low + tall / 2 + 0.02, z]),
        rod('steel', [0.016, 0.016, 0.03, 'x', 6], [inside - 0.05, low + tall / 2 + 0.02, z])];
    }),
    row(2, [0, 0, 0.5], rod('iron', [0.045, 0.045, 0.08, 'x', 8], [inside - 0.04, hubY + clear + 0.02, hubZ])),
  ];
}
