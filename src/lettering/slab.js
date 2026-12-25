// One stroke of a letter: a slab whose width changes along the way. Always wound the same, so overlaps stay solid.
export function slab(x0, y0, x1, y1, w0, w1) {
  const long = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [dx, dy] = [(x1 - x0) / long, (y1 - y0) / long];
  const [ex, ey] = [dx * w0 * 0.34, dy * w0 * 0.34]; // each runs on a little, which closes the corners
  return [
    [x0 - ex - dy * w0 / 2, y0 - ey + dx * w0 / 2],
    [x0 - ex + dy * w0 / 2, y0 - ey - dx * w0 / 2],
    [x1 + ex + dy * w1 / 2, y1 + ey - dx * w1 / 2],
    [x1 + ex - dy * w1 / 2, y1 + ey + dx * w1 / 2],
  ];
}
