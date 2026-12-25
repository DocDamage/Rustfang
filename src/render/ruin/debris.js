// Heaps of broken building, put together from tumbled blocks.
import { Euler, Vector3 } from 'three';
import { LOOK } from '../../config/look.js';
import { UV } from '../atlas/atlas.js';

const euler = new Euler();
const corner = new Vector3();
const SIDES = [[1, 3, 7, 5], [4, 6, 2, 0], [2, 6, 7, 3], [4, 0, 1, 5], [0, 2, 3, 1], [5, 7, 6, 4]];

/** A block turned any way. `size` is half its width, height and depth. */
export function block(q, [x, y, z], [w, h, d], [rx, ry, rz], hex, shade = 1, uv = null) {
  euler.set(rx, ry, rz);
  const points = Array.from({ length: 8 }, (_, i) => {
    corner.set(i & 1 ? w : -w, i & 2 ? h : -h, i & 4 ? d : -d).applyEuler(euler);
    return [corner.x + x, corner.y + y, corner.z + z];
  });
  SIDES.forEach((side, i) => q.quad(...side.map((n) => points[n]), hex,
    shade * (i === 2 ? 1.1 : i === 3 ? 0.6 : 0.9), uv));
}

/** What is left of a small building: nothing taller than a kerb or two, so cars can drive across. */
export function heap(q, { x0, x1, z0, z1 }, hex, rng, base = 0.15) {
  q.tiles(x0, z0, x1, z1, base + 0.03, 4, hex, 0.62, UV.extra('gravel'));
  const count = Math.round(((x1 - x0) * (z1 - z0)) / 1.7);
  for (let i = 0; i < count; i++) {
    const [x, z] = [rng.range(x0 + 0.4, x1 - 0.4), rng.range(z0 + 0.4, z1 - 0.4)];
    const flat = rng.next() < 0.4;
    const w = flat ? rng.range(0.6, 1.5) : rng.range(0.18, 0.5);
    const h = flat ? rng.range(0.05, 0.1) : rng.range(0.14, 0.34);
    const pick = rng.next();
    const tint = pick < 0.55 ? hex : pick < 0.8 ? LOOK.pavement : pick < 0.92 ? 0x6a5344 : LOOK.metalDark;
    block(q, [x, base + h * 0.7, z], [w, h, w * rng.range(0.5, 1)],
      [rng.range(-0.16, 0.16), rng.range(0, 3), rng.range(-0.16, 0.16)], tint, rng.range(0.75, 1.15),
      flat && pick < 0.3 ? UV.window(1, 3) : null);
  }
  // Stubs of the outer walls.
  for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]]) {
    const long = Math.hypot(bx - ax, bz - az);
    for (let at = 0.5; at < long; at += rng.range(0.9, 1.7)) {
      if (rng.next() < 0.35) continue;
      const u = at / long;
      const h = rng.range(0.1, 0.3);
      block(q, [ax + (bx - ax) * u, base + h, az + (bz - az) * u], [bx === ax ? 0.2 : 0.6, h, bx === ax ? 0.6 : 0.2],
        [0, rng.range(-0.1, 0.1), 0], hex, rng.range(0.85, 1.2));
    }
  }
}
