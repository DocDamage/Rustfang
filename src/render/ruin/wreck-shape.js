// The fallen tower as scenery: its own walls lying on their backs with the windows looking at the sky.
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';
import { cutUV, UV } from '../atlas/atlas.js';
import { createQuadBuilder } from '../quad-builder.js';
import { block } from './debris.js';

const TILE = 3.7;
const WHITE = 0xffffff;

/** One storey of wall lying face up between four corners, given as (u, v) => [x, y, z]. */
function lyingBay(q, at, u0, u1, v0, v1, style, hex, rng) {
  const lift = rng.range(0.02, 0.16);
  const p = (u, v, up = 0) => {
    const [x, y, z] = at(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v);
    return [x, y + lift + up, z];
  };
  const wall = UV.wall(style);
  const [a, b, c, d] = [0.16, 0.22, 0.84, 0.8];
  const part = (l, m, r, t) => q.quad(p(l, m), p(r, m), p(r, t), p(l, t), hex, 1.05, cutUV(wall, l, m, r, t));
  part(0, 0, a, 1);
  part(c, 0, 1, 1);
  part(a, 0, c, b);
  part(a, d, c, 1);
  q.quad(p(a, b, -0.12), p(c, b, -0.12), p(c, d, -0.12), p(a, d, -0.12),
    WHITE, 0.95, UV.window(style, rng.next() < 0.8 ? 3 : 0));
  q.quad(p(a, b, 0.07), p(c, b, 0.07), p(c, b + 0.06, 0.07), p(a, b + 0.06, 0.07), hex, 1.3);
}

function lyingWall(q, at, long, wide, style, hex, rng) {
  const across = Math.max(1, Math.round(long / TILE));
  const deep = Math.max(1, Math.round(wide / TILE));
  for (let i = 0; i < across; i++) {
    for (let k = 0; k < deep; k++) {
      lyingBay(q, at, i / across, (i + 1) / across, k / deep, (k + 1) / deep, style, hex, rng);
    }
  }
}

/** Torn floors showing along a side: slab, gap, slab, with steel poking out. */
function tornSide(q, [ax, az], [bx, bz], y0, y1, out, hex, rng) {
  const layers = Math.max(1, Math.round((y1 - y0) / 1.2));
  const long = Math.hypot(bx - ax, bz - az);
  const [dx, dz] = [(bx - ax) / long, (bz - az) / long];
  const count = Math.max(2, Math.round(long / 2.3));
  for (let n = 0; n < layers; n++) {
    const y = y0 + ((n + 0.5) / layers) * (y1 - y0);
    for (let i = 0; i < count; i++) {
      const at = ((i + 0.5) / count) * long;
      const push = rng.range(-0.25, 0.2);
      const [x, z] = [ax + dx * at + out[0] * push, az + dz * at + out[1] * push];
      const turn = Math.atan2(-dz, dx) + rng.range(-0.09, 0.09);
      block(q, [x, y, z], [long / count / 2 + 0.1, ((y1 - y0) / layers) * 0.36, 0.55], [rng.range(-0.08, 0.08), turn,
        rng.range(-0.07, 0.07)], n % 2 ? hex : LOOK.pavement, rng.range(0.75, 1.1));
      if (rng.next() < 0.4) {
        block(q, [x + out[0] * 0.9, y + 0.2, z + out[1] * 0.9], [0.03, 0.03, 0.7],
          [rng.range(-0.5, 0.5), Math.atan2(out[0], out[1]) + rng.range(-0.5, 0.5), 0], LOOK.metalDark);
      }
    }
  }
  q.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], 0x26222c, 1);
  q.quad([bx, y0, bz], [ax, y0, az], [ax, y1, az], [bx, y1, bz], 0x26222c, 1);
}

/** Builds { blocks, ramps } from the tower's plan as one geometry. */
export function buildWreck({ blocks, ramps }, style) {
  const q = createQuadBuilder();
  const rng = createRng(4242);
  const hex = LOOK.walls[style];
  for (const b of blocks) {
    // Corners run so that the wall faces up.
    lyingWall(q, (u, v) => [b.x0 + (b.x1 - b.x0) * u, b.y1, b.z1 - (b.z1 - b.z0) * v], b.x1 - b.x0, b.z1 - b.z0,
      style, hex, rng);
    tornSide(q, [b.x0, b.z0], [b.x1, b.z0], b.y0, b.y1, [0, -1], hex, rng);
    tornSide(q, [b.x0, b.z1], [b.x1, b.z1], b.y0, b.y1, [0, 1], hex, rng);
    tornSide(q, [b.x0, b.z0], [b.x0, b.z1], b.y0, b.y1, [-1, 0], hex, rng);
    tornSide(q, [b.x1, b.z0], [b.x1, b.z1], b.y0, b.y1, [1, 0], hex, rng);
  }
  for (const r of ramps) {
    const alongX = r.rise[0] === 'x';
    const up = r.rise[1] === '+';
    const height = (x, z) => {
      const t = alongX ? (x - r.x0) / (r.x1 - r.x0) : (z - r.z0) / (r.z1 - r.z0);
      return r.y0 + (r.y1 - r.y0) * (up ? t : 1 - t);
    };
    lyingWall(q, (u, v) => {
      const [x, z] = [r.x0 + (r.x1 - r.x0) * u, r.z1 - (r.z1 - r.z0) * v];
      return [x, height(x, z), z];
    }, r.x1 - r.x0, r.z1 - r.z0, style, hex, rng);
    for (let i = 0; i < 26; i++) {
      const [x, z] = [rng.range(r.x0, r.x1), rng.range(r.z0, r.z1)];
      const s = rng.range(0.15, 0.4);
      block(q, [x, height(x, z) + s * 0.4, z], [s, s * 0.7, s], [rng.range(-1, 1), rng.range(0, 3), 0],
        rng.next() < 0.6 ? hex : LOOK.pavement, rng.range(0.8, 1.2));
    }
    // The two ends of the slope.
    for (const end of [0, 1]) {
      const [a, b] = alongX ? [[r.x0, end ? r.z1 : r.z0], [r.x1, end ? r.z1 : r.z0]]
        : [[end ? r.x1 : r.x0, r.z0], [end ? r.x1 : r.x0, r.z1]];
      const [ya, yb] = [height(...a), height(...b)];
      q.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], 0x3a343d, 1);
      q.quad([b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], ya, a[1]], [b[0], yb, b[1]], 0x3a343d, 1);
    }
  }
  return q.build();
}
