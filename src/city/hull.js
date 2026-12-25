// One big building as storeys. A storey is solid until somebody breaks in; from then on it is a room inside four
// walls that open bay by bay, under a ceiling that opens in squares.
import { ROOMS } from '../config/rooms.js';
import { addBox, removeShape } from '../physics/colliders.js';
import { baysOf, levelsOf } from './storeys.js';

export const SIDES = { 'x+': [1, 0], 'x-': [-1, 0], 'z+': [0, 1], 'z-': [0, -1] };

const kindOf = (name) => ROOMS.kinds[name.split('-')[0]] ?? 'office';

export function createHull(group, box) {
  const levels = levelsOf(box.y0, box.y1);
  const hull = { group, box, levels, nx: baysOf(box.x1 - box.x0), nz: baysOf(box.z1 - box.z0), shapes: [box.shape],
    storeys: [] };
  hull.storeys = levels.slice(1).map((high, k) => ({
    hull, k, low: levels[k], high, open: false, kind: kindOf(group.name),
    gone: { 'x+': new Set(), 'x-': new Set(), 'z+': new Set(), 'z-': new Set() }, // bays of each wall
    holes: new Set(), // squares of its ceiling
  }));
  return hull;
}

/** Unbroken stretches of `count` pieces, as [first, end]. */
export function runsOf(count, isGone) {
  const runs = [];
  let from = -1;
  for (let i = 0; i <= count; i++) {
    const gone = i === count || isGone(i);
    if (!gone && from < 0) from = i;
    if (gone && from >= 0) {
      runs.push([from, i]);
      from = -1;
    }
  }
  return runs;
}

/** Along a wall: where it starts, how long each bay is and how many there are. */
export function wallGrid({ box: b, nx, nz }, side) {
  return side[0] === 'x' ? { from: b.z0, each: (b.z1 - b.z0) / nz, count: nz }
    : { from: b.x0, each: (b.x1 - b.x0) / nx, count: nx };
}

function buildWalls(add, hull, s) {
  const { box: b } = hull;
  const thick = ROOMS.wall;
  for (const side of Object.keys(SIDES)) {
    const { from, each, count } = wallGrid(hull, side);
    for (const [i, end] of runsOf(count, (n) => s.gone[side].has(n))) {
      const [a0, a1] = [from + i * each, from + end * each];
      const wall = side === 'x+' ? add(b.x1 - thick, s.low, a0, b.x1, s.high, a1)
        : side === 'x-' ? add(b.x0, s.low, a0, b.x0 + thick, s.high, a1)
          : side === 'z+' ? add(a0, s.low, b.z1 - thick, a1, s.high, b.z1)
            : add(a0, s.low, b.z0, a1, s.high, b.z0 + thick);
      wall.thin = side[0];
    }
  }
}

/** Rows of squares that look the same are joined, so a whole ceiling is one box. */
function buildCeiling(add, hull, s) {
  const { box: b, nx, nz } = hull;
  const w = (b.x1 - b.x0) / nx;
  const d = (b.z1 - b.z0) / nz;
  const rowRuns = (j) => runsOf(nx, (i) => s.holes.has(i + j * nx));
  let first = 0;
  let runs = rowRuns(0);
  for (let j = 1; j <= nz; j++) {
    const next = j < nz ? rowRuns(j) : null;
    if (next && String(next) === String(runs)) continue;
    for (const [i, end] of runs) {
      add(b.x0 + i * w, s.high - ROOMS.slab, b.z0 + first * d, b.x0 + end * w, s.high, b.z0 + j * d);
    }
    first = j;
    runs = next;
  }
}

/** Swaps the building's collision shapes for ones that match what is left of it. */
export function reshape(colliders, hull) {
  for (const s of hull.shapes) removeShape(colliders, s);
  hull.shapes = [];
  const { box: b, storeys, group } = hull;
  const add = (...corners) => {
    const shape = addBox(colliders, ...corners, group.id);
    hull.shapes.push(shape);
    return shape;
  };
  for (let k = 0; k < storeys.length; k++) {
    const s = storeys[k];
    if (s.open) {
      buildWalls(add, hull, s);
      buildCeiling(add, hull, s);
      continue;
    }
    while (k + 1 < storeys.length && !storeys[k + 1].open) k += 1;
    add(b.x0, s.low, b.z0, b.x1, storeys[k].high, b.z1);
  }
}

/** Bays of a wall touched by a hole centred `along` it. */
export function baysNear(hull, side, along) {
  const { from, each, count } = wallGrid(hull, side);
  const at = (v) => Math.max(0, Math.min(count - 1, Math.floor((v - from) / each)));
  const [i, end] = [at(along - ROOMS.reach + each * 0.35), at(along + ROOMS.reach - each * 0.35)];
  return Array.from({ length: end - i + 1 }, (_, n) => i + n);
}

/** Squares of a floor around a point. */
export function squaresNear({ box: b, nx, nz }, x, z) {
  const w = (b.x1 - b.x0) / nx;
  const d = (b.z1 - b.z0) / nz;
  const [mi, mj] = [Math.floor((x - b.x0) / w), Math.floor((z - b.z0) / d)];
  const out = [];
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const far = Math.hypot(b.x0 + (i + 0.5) * w - x, b.z0 + (j + 0.5) * d - z);
      if (far < ROOMS.floorReach || (i === mi && j === mj)) out.push(i + j * nx);
    }
  }
  return out;
}
