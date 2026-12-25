// Helpers for round and slanting things made of flat quads.

const TURN = Math.PI * 2;

/** A point on a circle, `share` of the way round, anticlockwise as seen from above. */
export const around = (x, z, r, share) => [x + Math.sin(share * TURN) * r, z + Math.cos(share * TURN) * r];

/** The outside of a cylinder or cone. `paint(i)` gives [hex, shade, uv] for each of its `n` sides. */
export function band(q, x, z, r0, r1, y0, y1, n, paint) {
  for (let i = 0; i < n; i++) {
    const [ax, az] = around(x, z, r0, i / n);
    const [bx, bz] = around(x, z, r0, (i + 1) / n);
    const [cx, cz] = around(x, z, r1, (i + 1) / n);
    const [dx, dz] = around(x, z, r1, i / n);
    q.quad([ax, y0, az], [bx, y0, bz], [cx, y1, cz], [dx, y1, dz], ...paint(i));
  }
}

/** A flat disc facing up, or down. `n` must be even. */
export function lid(q, x, z, r, y, n, hex, shade = 1, up = true) {
  for (let i = 0; i < n; i += 2) {
    const [a, b, c] = [i, i + 1, i + 2].map((k) => {
      const [px, pz] = around(x, z, r, k / n);
      return [px, y, pz];
    });
    if (up) q.quad([x, y, z], a, b, c, hex, shade);
    else q.quad([x, y, z], c, b, a, hex, shade);
  }
}

/** A square rod between two points. */
export function rod(q, a, b, wide, hex, shade = 1) {
  const way = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const long = Math.hypot(...way) || 1;
  const d = way.map((k) => k / long);
  const side = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = cross(d, side);
  const v = cross(d, u);
  const at = (p, i, k) => p.map((c, n) => c + (u[n] * i + v[n] * k) * wide);
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  corners.forEach(([i, k], n) => {
    const [i2, k2] = corners[(n + 1) % 4];
    q.quad(at(a, i, k), at(a, i2, k2), at(b, i2, k2), at(b, i, k), hex, shade * (n % 2 ? 0.86 : 1));
  });
}

function cross(a, b) {
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const long = Math.hypot(...n) || 1;
  return n.map((k) => k / long);
}
