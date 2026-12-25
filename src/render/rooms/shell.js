// The inside of one storey: floor, ceiling, walls with daylight in the windows, and the torn edges of every hole.
import { LOOK } from '../../config/look.js';
import { ROOMS } from '../../config/rooms.js';
import { runsOf, SIDES, wallGrid } from '../../city/hull.js';
import { rowsOf } from '../../city/storeys.js';
import { createRng } from '../../core/rng.js';
import { UV } from '../atlas/atlas.js';
import { createFace, wallOf } from '../building/face.js';
import { STYLES } from '../building/styles.js';
import { block } from '../ruin/debris.js';

const { rooms: ROOM_LOOKS } = LOOK;
const OTHER = { '+': '-', '-': '+' };
const thick = ROOMS.wall;

/** A face seen from inside the building, and a way from world coordinates to places along it. */
function innerFace(q, b, side) {
  const out = side[1] === '+' ? 1 : -1;
  const { plane, from, to } = wallOf(b, side);
  const facing = side[0] + OTHER[side[1]];
  const face = createFace(q, facing, plane - out * thick, from, to);
  const right = side[0] === 'z' ? -out : out;
  return { face, at: (v) => (right > 0 ? v - from : to - v) };
}

function outerFace(q, b, side) {
  const out = side[1] === '+' ? 1 : -1;
  const { plane, from, to } = wallOf(b, side);
  const right = side[0] === 'z' ? out : -out;
  return { face: createFace(q, side, plane, from, to), at: (v) => (right > 0 ? v - from : to - v) };
}

/** One bay of wall with its windows, one for each row of the storey. */
function dressBay(face, a0, a1, s, rows, look, trim) {
  const top = s.high - ROOMS.slab;
  face.panel(a0, s.low, a1, top, 0, look.wall, 1, look.paper);
  face.slab(a0, s.low, a1, s.low + 0.28, 0, 0.07, look.trim);
  const [wide, tall, sill] = trim.open;
  const middle = (a0 + a1) / 2;
  const half = Math.min(wide / 2, (a1 - a0) / 2 - 0.35);
  for (const y of rows) {
    if (y < s.low - 0.1 || y + sill + tall > top + 0.2) continue;
    const [y0, y1] = [Math.max(y + sill, s.low + 0.9), Math.min(y + sill + tall, top - 0.15)];
    if (y1 - y0 < 0.8 || half < 0.5) continue;
    face.panel(middle - half, y0, middle + half, y1, 0.03, look.pane, look.light);
    face.slab(middle - half - 0.14, y0 - 0.14, middle + half + 0.14, y0, 0, 0.16, look.trim, 1.1);
    face.slab(middle - half - 0.14, y1, middle + half + 0.14, y1 + 0.14, 0, 0.1, look.trim, 1.1);
    face.slab(middle - 0.05, y0, middle + 0.05, y1, 0, 0.09, look.trim, 0.9);
    face.slab(middle - half, (y0 + y1) / 2 - 0.04, middle + half, (y0 + y1) / 2 + 0.04, 0, 0.08, look.trim, 0.9);
    for (const a of [middle - half - 0.12, middle + half]) face.slab(a, y0, a + 0.12, y1, 0, 0.1, look.trim);
  }
}

/** Broken masonry and bent bars along the edge of a hole, from one corner to another. */
function ragged(q, from, to, inward, hex, rng) {
  const long = Math.hypot(...to.map((v, i) => v - from[i]));
  for (let at = 0.3; at < long; at += rng.range(0.4, 0.8)) {
    const u = at / long;
    const p = from.map((v, i) => v + (to[i] - v) * u);
    const size = rng.range(0.12, 0.31);
    const place = p.map((v, i) => v + inward[i] * size * 0.5);
    block(q, place, [size, size * rng.range(0.6, 1.1), size], [rng.range(-0.5, 0.5), rng.range(0, 3),
      rng.range(-0.5, 0.5)], rng.next() < 0.6 ? hex : LOOK.pavement, rng.range(0.75, 1.15));
    if (rng.next() < 0.24) {
      const reach = rng.range(0.5, 1.1);
      block(q, p.map((v, i) => v + inward[i] * reach * 0.6), [0.035, reach * 0.6, 0.035],
        [inward[2] * 1.3 + rng.range(-0.4, 0.4), 0, -inward[0] * 1.3 + rng.range(-0.4, 0.4)], LOOK.metalDark);
    }
  }
}

function tornWall(q, s, side, from, end, grid, style, rng) {
  const { box: b } = s.hull;
  const { face, at } = outerFace(q, b, side);
  const [v0, v1] = [grid.from + from * grid.each, grid.from + end * grid.each];
  const [a0, a1] = [at(v0), at(v1)].sort((x, y) => x - y);
  const hex = LOOK.walls[style];
  face.reveal(a0, s.low, a1, s.high, thick, hex, 0.85);
  const deep = -thick / 2;
  const [sx, sz] = SIDES[side];
  const along = sx ? [0, 0, 1] : [1, 0, 0];
  const edge = (a, y) => face.p(a, y, deep);
  const way = Math.sign(edge(a1, 0)[sx ? 2 : 0] - edge(a0, 0)[sx ? 2 : 0]);
  ragged(q, edge(a0, s.low), edge(a0, s.high), along.map((v) => v * way), hex, rng);
  ragged(q, edge(a1, s.low), edge(a1, s.high), along.map((v) => -v * way), hex, rng);
  ragged(q, edge(a0, s.high), edge(a1, s.high), [0, -1, 0], hex, rng);
  // What fell out of the wall lies inside it and on the sill.
  for (let i = 0; i < 9; i++) {
    const p = face.p(rng.range(a0 + 0.3, a1 - 0.3), s.low + 0.2, -rng.range(0.4, 3.4));
    const size = rng.range(0.15, 0.42);
    block(q, p, [size, size * 0.6, size * 0.8], [rng.range(-0.3, 0.3), rng.range(0, 3), rng.range(-0.3, 0.3)],
      rng.next() < 0.6 ? hex : LOOK.pavement, rng.range(0.8, 1.15));
  }
  return [sx, sz];
}

function walls(q, s, look, rng) {
  const { hull } = s;
  const { box: b } = hull;
  const { from: first, rows, each } = rowsOf(b.y0, b.y1);
  const starts = Array.from({ length: rows }, (_, i) => first + i * each);
  for (const side of Object.keys(SIDES)) {
    const grid = wallGrid(hull, side);
    const { face, at } = innerFace(q, b, side);
    const gone = s.gone[side];
    for (let i = 0; i < grid.count; i++) {
      if (gone.has(i)) continue;
      const [a0, a1] = [at(grid.from + i * grid.each), at(grid.from + (i + 1) * grid.each)].sort((x, y) => x - y);
      dressBay(face, a0, a1, s, starts, look, STYLES[b.style]);
    }
    for (const [i, end] of runsOf(grid.count, (n) => !gone.has(n))) tornWall(q, s, side, i, end, grid, b.style, rng);
  }
}

/** Floor or ceiling, square by square, with the torn edges of whatever is missing. */
function deck(q, { box: b, nx, nz }, holes, draw) {
  const w = (b.x1 - b.x0) / nx;
  const d = (b.z1 - b.z0) / nz;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      if (!holes.has(i + j * nx)) draw(b.x0 + i * w, b.z0 + j * d, b.x0 + (i + 1) * w, b.z0 + (j + 1) * d, i, j);
    }
  }
}

function tornCeiling(q, s, hex, rng) {
  const { box: b, nx, nz } = s.hull;
  const w = (b.x1 - b.x0) / nx;
  const d = (b.z1 - b.z0) / nz;
  const [y0, y1] = [s.high - ROOMS.slab, s.high];
  for (const n of s.holes) {
    const [i, j] = [n % nx, Math.floor(n / nx)];
    const [x0, x1, z0, z1] = [b.x0 + i * w, b.x0 + (i + 1) * w, b.z0 + j * d, b.z0 + (j + 1) * d];
    const rim = (inside, from, to, inward) => {
      if (inside && s.holes.has(n + (inward[0] ? -inward[0] : -inward[2] * nx))) return;
      q.quad([from[0], y0, from[1]], [to[0], y0, to[1]], [to[0], y1, to[1]], [from[0], y1, from[1]], hex, 0.7);
      ragged(q, [from[0], y0 + 0.2, from[1]], [to[0], y0 + 0.2, to[1]], inward, hex, rng);
    };
    rim(i > 0, [x0, z1], [x0, z0], [1, 0, 0]);
    rim(i < nx - 1, [x1, z0], [x1, z1], [-1, 0, 0]);
    rim(j > 0, [x0, z0], [x1, z0], [0, 0, 1]);
    rim(j < nz - 1, [x1, z1], [x0, z1], [0, 0, -1]);
  }
}

/** Draws storey `s` as it is now. Built again whenever another piece of it breaks. */
export function drawRoom(q, s) {
  const { hull, kind } = s;
  const look = { ...ROOM_LOOKS[kind] };
  look.paper = UV.wall(look.wallTile);
  const rng = createRng(hull.group.id * 97 + s.k * 13 + 5);
  const below = s.k > 0 ? hull.storeys[s.k - 1].holes : new Set();
  const floorY = s.k > 0 || hull.box.y0 > 1 ? s.low + 0.02 : 0.17;
  const floorUV = UV.wall(look.floorTile);
  deck(q, hull, below, (x0, z0, x1, z1, i, j) => {
    q.floor(x0, z0, x1, z1, floorY, (i + j) % 2 ? look.floor : look.floorAlt, 1.05, floorUV);
  });
  const roof = s.high - ROOMS.slab;
  deck(q, hull, s.holes, (x0, z0, x1, z1, i, j) => {
    q.quad([x0, roof, z0], [x1, roof, z0], [x1, roof, z1], [x0, roof, z1], look.ceiling, 1.75);
    if ((i + j * 2) % 3) return;
    const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
    q.box({ x0: mx - 1.2, x1: mx + 1.2, y0: roof - 0.14, y1: roof, z0: mz - 0.22, z1: mz + 0.22 }, look.lamp, 2.6,
      true);
  });
  walls(q, s, look, rng);
  tornCeiling(q, s, LOOK.pavement, rng);
}
