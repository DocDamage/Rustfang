// A coarse map of where a car can go, rebuilt whenever a building comes down.
import { queryArea } from '../physics/colliders.js';
import { floorOf } from '../physics/land.js';
import { groundAt } from '../physics/queries.js';
import { wideOpen, wideStraight, wideStreets } from './wide-route.js';

const CELL = 3;
const HALF = 51;
const CLIFF = 2.2; // a step this high between neighbours is a wall to a car
const ground = { y: 0, slopeX: 0, slopeZ: 0 };
export const SIZE = HALF * 2;
const NONE = 32767;
const EDGE = 2; // metres kept from the end of the world
const DEEP = -9; // no pit goes down this far, so lower ground is going under
const near = [];
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const SIDEWAYS = Int16Array.from(STEPS, ([dx]) => dx);
const UPDOWN = Int16Array.from(STEPS, ([, dz]) => dz * SIZE);

export const cellAt = (v, cell = CELL) => Math.max(0, Math.min(SIZE - 1, Math.floor(v / cell) + HALF));
export const middleOf = (i, cell = CELL) => (i - HALF + 0.5) * cell;
export const indexOf = (x, z, cell = CELL) => cellAt(z, cell) * SIZE + cellAt(x, cell);

/** `shut[i]` is 1 where something stands in the way of a car at street level. */
export function createStreets(world) {
  if(world.colliders.bounds)return wideStreets(world.colliders);
  const streets = { shut: new Uint8Array(SIZE * SIZE), queue: new Int32Array(SIZE * SIZE) };
  mapStreets(streets, world);
  return streets;
}

export function mapStreets(streets, world) {
  if(streets.wide){streets.cache.clear();return;}
  const set = world.colliders;
  const cell = streets.cell = Math.max(CELL, Math.ceil(set.limit / (HALF - 1)));
  const pad = cell / 2 + 0.7;
  for (let cz = 0; cz < SIZE; cz++) {
    for (let cx = 0; cx < SIZE; cx++) {
      streets.shut[cz * SIZE + cx] = isShut(set, middleOf(cx, cell), middleOf(cz, cell), pad) ? 1 : 0;
    }
  }
}

const topAt = (set, x, z) => groundAt(set, x, z, 0.6, 0, 0.1, ground).y;

function isShut(set, x, z, pad) {
  const edge = set.limit - EDGE;
  if (Math.abs(x) > edge || Math.abs(z) > edge) return true;
  const { land } = set;
  let y = 0;
  if (land) {
    if (floorOf(land, x, z) < DEEP) return true; // gone under
    // The ground may drop away on one side, into a pit or off the end of a block.
    y = topAt(set, x, z);
    for (const [dx, dz] of [[pad, 0], [-pad, 0], [0, pad], [0, -pad]]) {
      if (Math.abs(topAt(set, x + dx, z + dz) - y) > CLIFF) return true;
    }
  }
  const n = queryArea(set, x - pad, z - pad, x + pad, z + pad, near);
  for (let i = 0; i < n; i++) if (!near[i].easy && near[i].maxY > y + 1 && near[i].minY < y + 2.6) return true;
  return false;
}

/** Nearest open cell to a point, or -1. */
export function openNear(streets, x, z, reach = 12) {
  const cx = cellAt(x, streets.cell);
  const cz = cellAt(z, streets.cell);
  for (let r = 0; r <= reach; r++) {
    let best = -1;
    let bestGap = Infinity;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const [nx, nz] = [cx + dx, cz + dz];
        if (nx < 0 || nz < 0 || nx >= SIZE || nz >= SIZE || streets.shut[nz * SIZE + nx]) continue;
        const gap = Math.hypot(middleOf(nx, streets.cell) - x, middleOf(nz, streets.cell) - z);
        if (gap >= bestGap) continue;
        bestGap = gap;
        best = nz * SIZE + nx;
      }
    }
    if (best >= 0) return best;
  }
  return -1;
}

/** Fills `far` with the number of steps from every open cell to the goal. Returns false when there is no way. */
export function spread(streets, goal, far) {
  const { shut, queue } = streets;
  far.fill(NONE);
  if (goal < 0) return false;
  let head = 0;
  let tail = 0;
  queue[tail++] = goal;
  far[goal] = 0;
  while (head < tail) {
    const at = queue[head++];
    const steps = far[at] + 1;
    // The outermost cells are always shut, so nothing here can step off the map.
    for (let i = 0; i < 8; i++) {
      const next = at + SIDEWAYS[i] + UPDOWN[i];
      if (shut[next] || far[next] !== NONE) continue;
      if (i > 3 && (shut[at + SIDEWAYS[i]] || shut[at + UPDOWN[i]])) continue;
      far[next] = steps;
      queue[tail++] = next;
    }
  }
  return true;
}

/** True when a straight drive between two points crosses only open cells. */
export function straight(streets, x0, z0, x1, z1) {
  if(streets.wide)return wideStraight(streets,x0,z0,x1,z1);
  const gap = Math.hypot(x1 - x0, z1 - z0);
  const steps = Math.ceil(gap / (streets.cell * 0.5));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (streets.shut[indexOf(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, streets.cell)]) return false;
  }
  return true;
}

export const isOpen = (streets, x, z) => streets.wide
  ? wideOpen(streets, x, z) : !streets.shut[indexOf(x, z, streets.cell)];
export const lost = (steps) => steps === NONE;
export { STEPS };
