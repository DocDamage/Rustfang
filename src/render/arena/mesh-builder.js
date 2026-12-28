// Collects painted quads in world space, flat or smoothly shaded, for one arena piece.
import { BufferAttribute, BufferGeometry, Color } from 'three';
import { surfacePoint } from '../../arena/surface.js';
import { TILE } from './arena-atlas.js';

const color = new Color();

function normalOf(a, b, d) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const size = Math.hypot(...n) || 1;
  return n.map((k) => k / size);
}

// Large seating bowls and fences can have millions of components. Keep the
// working set in typed pages instead of growing five boxed arrays in tandem.
// Small meshes stay on a short, ordinary array until the first page fills.
function stream(ArrayType) {
  const pages = [];
  let tail = [];
  return {
    get length() { return pages.length * 3072 + tail.length; },
    push(...values) {
      tail.push(...values);
      // Each attribute is written in groups of 3, 6 or 8 values.
      if (tail.length === 3072) {
        pages.push(new ArrayType(tail));
        tail = [];
      }
    },
    pack() {
      if (!pages.length) return new ArrayType(tail);
      const result = new ArrayType(this.length);
      pages.forEach((page, i) => result.set(page, i * 3072));
      result.set(tail, pages.length * 3072);
      return result;
    },
  };
}
export function createMeshBuilder() {
  const data = { position: stream(Float32Array), normal: stream(Float32Array),
    color: stream(Float32Array), uv: stream(Float32Array) };
  const index = stream(Uint32Array);

  const builder = {
    /** Corners run anticlockwise from the lower left as seen from the front. */
    quad(corners, hex, { shade = 1, uv = TILE.plain, normals = null } = {}) {
      const [a, b, , d] = corners;
      const face = normals ? null : normalOf(a, b, d);
      const first = data.position.length / 3;
      color.setHex(hex).multiplyScalar(shade);
      corners.forEach((p, i) => {
        data.position.push(p[0], p[1], p[2]);
        data.normal.push(...(normals ? normals[i] : face));
        data.color.push(color.r, color.g, color.b);
      });
      data.uv.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]);
      index.push(first, first + 1, first + 2, first, first + 2, first + 3);
      return builder;
    },

    /**
     * Covers a stretch of a curve with a grid. `paint(row, col)` returns [hex, options] for each cell or null to skip.
     * `back` draws the far side of the sheet.
     */
    sheet(c, { rows, cols, s0 = 0, s1 = 1, t0 = -1, t1 = 1, lift = 0.04, back = false, paint }) {
      const at = (i, j) => surfacePoint(c, s0 + ((s1 - s0) * i) / rows, t1 + ((t0 - t1) * j) / cols, lift);
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const cell = paint(i, j);
          if (!cell) continue;
          const corners = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
          if (back) corners.reverse();
          const way = back ? -1 : 1;
          const normals = corners.map((p) => [p[3] * way, p[4] * way, p[5] * way]);
          builder.quad(corners, cell[0], { ...cell[1], normals });
        }
      }
      return builder;
    },

    /** The edge of a sheet at t = 1 or -1: a strip from the surface down to `low`, or to its underside when null. */
    edge(c, t, { rows, low = null, thick = 0.9, hex, shade = 1, uv = TILE.plain, s0 = 0, s1 = 1 }) {
      for (let i = 0; i < rows; i++) {
        const top = [surfacePoint(c, s0 + ((s1 - s0) * i) / rows, t), surfacePoint(c,
        s0 + ((s1 - s0) * (i + 1)) / rows, t)];
        const under = low === null
          ? [surfacePoint(c, s0 + ((s1 - s0) * i) / rows, t, -thick), surfacePoint(c,
          s0 + ((s1 - s0) * (i + 1)) / rows, t, -thick)]
          : top.map(([x, , z]) => [x, low, z]);
        const corners = t > 0 ? [under[1], under[0], top[0], top[1]] : [under[0], under[1], top[1], top[0]];
        builder.quad(corners, hex, { shade, uv });
      }
      return builder;
    },

    build() {
      const geo = new BufferGeometry();
      for (const [name, values] of Object.entries(data)) {
        geo.setAttribute(name, new BufferAttribute(values.pack(), name === 'uv' ? 2 : 3));
      }
      geo.setIndex(new BufferAttribute(index.pack(), 1));
      return geo;
    },
  };
  return builder;
}
