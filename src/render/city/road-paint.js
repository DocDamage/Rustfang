// Everything painted on or set into the half of each street that belongs to one block: lane lines, crossings, manholes,
// patches, cracks and skid marks. Worked out about the middle of the block.
import { CITY } from '../../config/city.js';
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';

const Y = 0.02;
const EDGE = CITY.cell / 2;
const KERB = CITY.pave;
const LANE = (EDGE + KERB) / 2;

/** Turns and moves everything drawn: `side` 0 to 3 is which street, and `at` the middle of the block. */
function brush(q, at, side) {
  const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][side];
  const to = ([x, y, z]) => [at.x + x * c + z * s, y, at.z + z * c - x * s];
  return {
    quad: (a, b, c2, d, hex, shade) => q.quad(to(a), to(b), to(c2), to(d), hex, shade),
    floor(x0, z0, x1, z1, y, hex, shade = 1) {
      q.quad(to([x0, y, z1]), to([x1, y, z1]), to([x1, y, z0]), to([x0, y, z0]), hex, shade);
    },
  };
}

/** The street along the block's far side in x, with `x` from the kerb to the middle of the road. */
function lines(p, outer) {
  if (outer) {
    for (let z = -EDGE + 2; z < EDGE - 4; z += 8) p.floor(LANE - 0.12, z, LANE + 0.12, z + 4, Y, LOOK.paint);
    p.floor(EDGE - 0.7, -EDGE, EDGE - 0.4, EDGE, Y, LOOK.paint, 0.8);
  } else {
    for (let z = -34; z < 32; z += 8) p.floor(EDGE - 0.15, z, EDGE, z + 4, Y, LOOK.paint);
    for (const end of [-1, 1]) p.floor(KERB + 0.4, end * 34.6 - 0.2, EDGE, end * 34.6 + 0.2, Y, LOOK.paint);
  }
  for (const end of [-1, 1]) {
    for (let x = KERB + 0.6; x < EDGE - 0.4; x += 1.6) p.floor(x, end * 37.5 - 1.5, x + 0.8, end * 37.5 + 1.5, Y,
      LOOK.paint);
  }
}

/** A flat many-sided disc, built from thin quads. */
function disc(p, x, z, radius, y, hex, shade) {
  const at = (angle) => [x + Math.cos(angle) * radius, y, z + Math.sin(angle) * radius];
  for (let i = 0; i < 12; i += 2) {
    const [a, b, c] = [i, i + 1, i + 2].map((k) => at((k / 12) * Math.PI * 2));
    p.quad([x, y, z], c, b, a, hex, shade);
  }
}

function manhole(p, x, z) {
  disc(p, x, z, 0.62, Y, LOOK.roadDark, 0.8);
  disc(p, x, z, 0.52, Y + 0.004, LOOK.metal, 0.8);
  for (const at of [-0.24, 0, 0.24]) p.floor(x - 0.3, z + at - 0.04, x + 0.3, z + at + 0.04, Y + 0.008, LOOK.roadDark);
}

function drain(p, z) {
  const x = KERB + 0.4;
  p.floor(x - 0.28, z - 0.7, x + 0.28, z + 0.7, Y, LOOK.metal, 0.6);
  for (let i = -2; i <= 2; i++) {
    p.floor(x - 0.2, z + i * 0.26 - 0.07, x + 0.2, z + i * 0.26 + 0.07, Y + 0.004, LOOK.roadDark, 0.5);
  }
}

/** A strip that follows a list of points, for cracks and skid marks. */
export function strip(p, points, width, hex, shade, y = Y) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [x0, z0] = points[i];
    const [x1, z1] = points[i + 1];
    const long = Math.hypot(x1 - x0, z1 - z0) || 1;
    const nx = ((z1 - z0) / long) * width;
    const nz = (-(x1 - x0) / long) * width;
    p.quad([x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x0 - nx, y, z0 - nz], hex, shade);
  }
}

function wear(p, rng) {
  for (let i = 0; i < 12; i++) {
    const [x, z] = [rng.range(KERB + 1.2, EDGE - 1.4), rng.range(-46, 46)];
    const kind = i % 6;
    if (kind === 0) {
      manhole(p, x, z);
      continue;
    }
    if (kind < 3) { // a repaired trench
      p.floor(x - rng.range(0.6, 1.2), z - rng.range(1.4, 4), x + 1, z + 2, Y - 0.006, LOOK.roadDark,
        rng.range(1.0, 1.35));
      continue;
    }
    const points = [[x, z]];
    const skid = kind > 4;
    let heading = skid ? rng.range(1.2, 1.9) : rng.range(0, Math.PI * 2);
    for (let k = 0; k < (skid ? 8 : 6); k++) {
      const [px, pz] = points.at(-1);
      heading += skid ? 0.05 : rng.range(-0.8, 0.8);
      const step = skid ? 1.1 : rng.range(0.4, 1.1);
      points.push([Math.min(EDGE - 0.4, px + Math.cos(heading) * step), pz + Math.sin(heading) * step]);
    }
    strip(p, points, skid ? 0.14 : 0.035, LOOK.roadDark, skid ? 0.85 : 0.5);
    if (skid) strip(p, points.map(([px, pz]) => [px - 1.6, pz]), 0.14, LOOK.roadDark, 0.85);
  }
}

/** `outer[side]` says whether the flood wall is on that side rather than another block. */
export function paintBlock(q, at, outer, seed) {
  const rng = createRng(seed);
  for (let side = 0; side < 4; side++) {
    const p = brush(q, at, side);
    lines(p, outer[side]);
    wear(p, rng);
    for (const z of [-28, -10, 10, 28]) drain(p, z);
  }
}

/** Cracks that open while a block is letting go. They come out in the order in which they grow. */
export function paintCracks(q, at, seed) {
  const rng = createRng(seed);
  const paths = [];
  for (let i = 0; i < 34; i++) {
    const side = i % 4;
    const from = [KERB + rng.range(-9, 8), rng.range(-46, 46)];
    let heading = rng.range(0, Math.PI * 2);
    const points = [from];
    for (let k = 0; k < 11; k++) {
      heading += rng.range(-0.75, 0.75);
      const [x, z] = points.at(-1);
      const step = rng.range(0.9, 2.2);
      points.push([Math.max(30, Math.min(EDGE, x + Math.cos(heading) * step)),
        Math.max(-EDGE, Math.min(EDGE, z + Math.sin(heading) * step))]);
    }
    paths.push({ p: brush(q, at, side), points, wide: rng.range(0.1, 0.34) });
  }
  for (let k = 0; k < 11; k++) {
    for (const { p, points, wide } of paths) strip(p, points.slice(k, k + 2), wide * (1 - k / 14), 0x0e0d12, 1, 0.19);
  }
}
