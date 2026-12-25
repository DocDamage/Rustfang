// Collects flat coloured quads into one indexed geometry.
import { BufferAttribute, BufferGeometry, Color } from 'three';

const color = new Color();
const PLAIN = [0.004, 0.004]; // a texel that is always blank

export function createQuadBuilder() {
  const positions = [];
  const normals = [];
  const colors = [];
  const uvs = [];
  const index = [];
  const marks = []; // pieces that can be changed one by one after building

  const builder = {
    /** Runs `draw` and remembers what it made: { kind, first, count, x, y, z, ...extra }. */
    tag(kind, draw, extra = {}) {
      const first = positions.length / 3;
      draw();
      const count = positions.length / 3 - first;
      const middle = [0, 0, 0];
      for (let i = first * 3; i < positions.length; i++) middle[i % 3] += positions[i] / count;
      marks.push({ kind, first, count, x: middle[0], y: middle[1], z: middle[2], ...extra });
    },
    /** Corners run anticlockwise as seen from the front. `uv` is [u0, v0, u1, v1], or null for plain. */
    quad(a, b, c, d, hex, shade = 1, uv = null) {
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const vx = d[0] - a[0];
      const vy = d[1] - a[1];
      const vz = d[2] - a[2];
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const size = Math.hypot(nx, ny, nz) || 1;
      color.setHex(hex).multiplyScalar(shade);
      const first = positions.length / 3;
      for (const p of [a, b, c, d]) {
        positions.push(p[0], p[1], p[2]);
        normals.push(nx / size, ny / size, nz / size);
        colors.push(color.r, color.g, color.b);
      }
      if (uv) uvs.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]);
      else uvs.push(...PLAIN, ...PLAIN, ...PLAIN, ...PLAIN);
      index.push(first, first + 1, first + 2, first, first + 2, first + 3);
      return builder;
    },
    floor(x0, z0, x1, z1, y, hex, shade = 1, uv = null) {
      return builder.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], hex, shade, uv);
    },
    /** A floor covered by whole texture tiles of roughly `size` metres. */
    tiles(x0, z0, x1, z1, y, size, hex, shade, uv) {
      const across = Math.max(1, Math.round((x1 - x0) / size));
      const deep = Math.max(1, Math.round((z1 - z0) / size));
      const w = (x1 - x0) / across;
      const d = (z1 - z0) / deep;
      for (let i = 0; i < across; i++) {
        for (let j = 0; j < deep; j++) {
          builder.floor(x0 + i * w, z0 + j * d, x0 + (i + 1) * w, z0 + (j + 1) * d, y, hex, shade, uv);
        }
      }
      return builder;
    },
    /** A plain box with an optional underside. `uv` covers its sides. */
    box(b, hex, shade = 1, bottom = false, uv = null) {
      const { x0, x1, y0, y1, z0, z1 } = b;
      builder.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex, shade, uv);
      builder.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex, shade, uv);
      builder.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], hex, shade, uv);
      builder.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], hex, shade, uv);
      builder.floor(x0, z0, x1, z1, y1, hex, shade * 1.08);
      if (bottom) builder.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex, shade * 0.7);
      return builder;
    },
    /** `spare` empty quads go at the end, for cutting holes later. */
    build(spare = 0) {
      const used = positions.length / 3;
      for (let i = 0; i < spare; i++) {
        for (let k = 0; k < 4; k++) {
          positions.push(0, 0, 0);
          normals.push(0, 1, 0);
          colors.push(1, 1, 1);
          uvs.push(...PLAIN);
        }
        const first = used + i * 4;
        index.push(first, first + 1, first + 2, first, first + 2, first + 3);
      }
      const geo = new BufferGeometry();
      const set = (name, data, size) => geo.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
      set('position', positions, 3);
      set('normal', normals, 3);
      set('color', colors, 3);
      set('uv', uvs, 2);
      geo.userData.marks = marks;
      geo.userData.spare = { first: used, next: used, end: used + spare * 4 };
      geo.setIndex(new BufferAttribute(new Uint32Array(index), 1));
      return geo;
    },
  };
  return builder;
}
