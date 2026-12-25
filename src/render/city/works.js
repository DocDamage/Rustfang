// Civil engineering: the canal's walls and bridges, the flood wall, and the towers that hold up the big wheel.
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';
import { UV } from '../atlas/atlas.js';
import { createFace, SIDES, wallOf } from '../building/face.js';
import { rod } from './round.js';

const SLIME = 0x4d5a3c;
const WET = 0x4a4750;

function eachFace(q, b, draw) {
  for (const side of SIDES) {
    const { plane, from, to } = wallOf(b, side);
    draw(createFace(q, side, plane, from, to), side);
  }
}

/** Concrete panels between ribs, wet at the bottom, with a line of slime. */
export function quay(q, b) {
  const deep = -b.y0;
  const rng = createRng(Math.round(b.x0 * 31 + b.z0 * 7 + 9000));
  eachFace(q, b, (f) => {
    const n = Math.max(1, Math.round(f.length / 4));
    const wide = f.length / n;
    for (let i = 0; i < n; i++) {
      const [a0, a1] = [i * wide, (i + 1) * wide];
      f.panel(a0, b.y0 + deep * 0.32, a1, 0, 0, LOOK.pavement, rng.range(0.78, 0.94), UV.wall(0));
      f.panel(a0, b.y0, a1, b.y0 + deep * 0.32, 0, WET, rng.range(0.8, 1));
      f.panel(a0, b.y0 + deep * 0.3, a1, b.y0 + deep * (0.33 + rng.range(0, 0.06)), 0.03, SLIME);
      if (wide > 2) f.slab(a0 - 0.25, b.y0, a0 + 0.25, -0.1, 0, 0.3, LOOK.pavement, 0.7);
      if (rng.next() < 0.3 && wide > 2) {
        f.slab(a0 + 1.2, b.y0 + deep * 0.42, a0 + 2.4, b.y0 + deep * 0.6, 0, 0.35, LOOK.metalDark);
        f.panel(a0 + 1.3, b.y0 + deep * 0.43, a0 + 2.3, b.y0 + deep * 0.59, 0.36, 0x17131c);
        f.panel(a0 + 1.5, b.y0, a0 + 2.1, b.y0 + deep * 0.42, 0.05, SLIME, 0.8);
      }
    }
    f.slab(0, -0.4, f.length, 0.02, 0, 0.18, LOOK.pavement, 1.15);
  });
  const long = Math.max(b.x1 - b.x0, b.z1 - b.z0);
  if (long > 3) q.tiles(b.x0, b.z0, b.x1, b.z1, 0.03, 2, 0xffffff, 0.9, UV.extra('hazard'));
}

/** A road over the canal. */
export function deck(q, b) {
  eachFace(q, b, (f) => {
    f.panel(0, b.y0, f.length, b.y1, 0, LOOK.bridge, 0.75);
    f.slab(0, b.y0, f.length, b.y0 + 0.2, 0, 0.14, LOOK.bridge, 1.2);
    f.slab(0, b.y1 - 0.2, f.length, b.y1, 0, 0.1, LOOK.bridge, 1.25);
    for (let a = 0.6; a < f.length; a += 1.8) f.slab(a, b.y0 + 0.2, a + 0.16, b.y1 - 0.2, 0, 0.1, LOOK.bridge, 1.1);
  });
  q.tiles(b.x0, b.z0, b.x1, b.z1, b.y1, 4, LOOK.asphalt, 1.1, UV.extra('gravel'));
  const alongX = b.x1 - b.x0 < 23 && b.z1 - b.z0 < 23; // the edges that hang over the drop are striped
  if (alongX) {
    for (const z of [b.z0, b.z1 - 0.8]) q.tiles(b.x0, z, b.x1, z + 0.8, b.y1 + 0.012, 1.6, 0xffffff, 0.9,
      UV.extra('hazard'));
  }
  q.quad([b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y0, b.z1], 0x3a343d);
}

/** Fourteen metres of concrete, put up in a hurry, between the city and the sea. */
export function flood(q, b) {
  const rng = createRng(Math.round(b.x0 * 3 + b.z0 * 5 + 7000));
  eachFace(q, b, (f) => {
    if (f.length < 10) {
      f.panel(0, b.y0, f.length, b.y1, 0, LOOK.pavement, 0.8);
      return;
    }
    const n = Math.round(f.length / 9);
    const wide = f.length / n;
    for (let i = 0; i < n; i++) {
      const [a0, a1] = [i * wide, (i + 1) * wide];
      const shade = rng.range(0.82, 1);
      f.panel(a0, b.y0, a1, 0, 0, WET, 0.8);
      for (const [low, high] of [[0, 4.6], [4.6, 9.2], [9.2, b.y1]]) {
        f.panel(a0, low, a1, high, 0, LOOK.pavement, shade * rng.range(0.94, 1.05), UV.wall(low ? 2 : 0));
        f.slab(a0, high - 0.12, a1, high + 0.1, 0, 0.12, LOOK.pavement, 0.7);
      }
      f.slab(a0 - 0.6, b.y0, a0 + 0.6, b.y1 - 1.6, 0, 1.1, LOOK.pavement, 0.95);
      f.slope(a0 - 0.6, a0 + 0.6, b.y1 - 0.4, b.y1 - 1.6, 0, 1.1, LOOK.pavement, 1.15);
      // Water finds its way in all the same.
      for (let k = 0; k < 3; k++) {
        const a = rng.range(a0 + 0.9, a1 - 1.3);
        f.panel(a, 0, a + rng.range(0.2, 0.7), rng.range(3, 11), 0.02, WET, 0.9);
      }
      const roll = rng.next();
      if (roll < 0.3) f.panel(a0 + 2, 0.5, a0 + 5, 3.4, 0.04, LOOK.pavement, 1.1, UV.extra('graffiti'));
      else if (roll < 0.5) f.panel(a0 + 2.4, 0.9, a0 + 4.6, 3.1, 0.04, LOOK.pavement, 1.1, UV.extra('posters'));
    }
  });
  q.floor(b.x0, b.z0, b.x1, b.z1, b.y1, LOOK.pavement, 1.15);
}

/** Lattice steel, on a foot of concrete. */
export function pylon(q, b) {
  const { x0, x1, z0, z1, y0, y1 } = b;
  if (y0 > 1) { // the axle between the two
    q.box(b, LOOK.metalDark, 1.2, true);
    return;
  }
  q.box({ x0: x0 - 0.3, x1: x1 + 0.3, z0: z0 - 0.3, z1: z1 + 0.3, y0, y1: 1.4 }, LOOK.pavement, 0.95);
  q.box({ x0: x0 + 0.7, x1: x1 - 0.7, z0: z0 + 0.7, z1: z1 - 0.7, y0, y1 }, 0x2b2731);
  const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const floors = Math.round((y1 - y0) / 2.6);
  for (let k = 0; k < floors; k++) {
    const [low, high] = [y0 + ((y1 - y0) * k) / floors, y0 + ((y1 - y0) * (k + 1)) / floors];
    corners.forEach(([x, z], i) => {
      const [nx, nz] = corners[(i + 1) % 4];
      rod(q, [x, low, z], [x, high, z], 0.18, k % 2 ? 0xd8cca6 : 0x4f7a78);
      rod(q, [x, high, z], [nx, high, nz], 0.11, 0x4f7a78, 0.9);
      rod(q, [x, low, z], [nx, high, nz], 0.07, LOOK.metal);
      rod(q, [nx, low, nz], [x, high, z], 0.07, LOOK.metal, 0.9);
    });
  }
  q.box({ x0: x0 - 0.2, x1: x1 + 0.2, z0: z0 - 0.2, z1: z1 + 0.2, y0: y1 - 0.3, y1 }, 0x4f7a78, 1.1);
}
