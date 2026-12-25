// Works out beforehand how the tower comes down in each direction: what it hits first, where every piece ends up,
// and the wreck that is left to climb and drive over. The same damage always gives the same fall.
import { TOWER } from '../config/ruin.js';
import { groundAt } from '../physics/queries.js';

const WAYS = { 'x+': [1, 0], 'x-': [-1, 0], 'z+': [0, 1], 'z-': [0, -1] };
const OPPOSITE = { 'x+': 'x-', 'x-': 'x+', 'z+': 'z-', 'z-': 'z+' };
const STEP = 1;
const EDGE = (world) => world.colliders.limit - 1; // nothing falls beyond this
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Falls away from its most damaged side. */
export const wayFrom = (harm) => OPPOSITE[Object.keys(WAYS).reduce((a, b) => (harm[b] > harm[a] ? b : a))];

/** The tower as seen by the fall: distances along it from the hinge, up from the hinge, and across. */
export function frameOf(box, way) {
  const [dx, dz] = WAYS[way];
  const middle = { x: (box.x0 + box.x1) / 2, z: (box.z0 + box.z1) / 2 };
  const deep = (dx ? box.x1 - box.x0 : box.z1 - box.z0) / 2;
  const wide = (dx ? box.z1 - box.z0 : box.x1 - box.x0) / 2;
  return { way, dx, dz, deep, wide, y: TOWER.stump, x: middle.x + dx * deep, z: middle.z + dz * deep };
}

/** World position of a point given along, up and across from the hinge, with the tower tipped by `angle`. */
export function tipped(frame, along, up, across, angle, out) {
  const s = along * Math.cos(angle) + up * Math.sin(angle);
  out.x = frame.x + frame.dx * s + frame.dz * across;
  out.y = frame.y + up * Math.cos(angle) - along * Math.sin(angle);
  out.z = frame.z + frame.dz * s - frame.dx * across;
  return out;
}

/** Height of the city along the way it falls, without the small buildings, which are simply flattened. */
function profile(world, frame, length, flattened) {
  const heights = [];
  for (let s = STEP / 2; s < length; s += STEP) {
    let high = 0;
    for (const across of [-0.6, 0, 0.6]) {
      const x = frame.x + frame.dx * s + frame.dz * frame.wide * across;
      const z = frame.z + frame.dz * s - frame.dx * frame.wide * across;
      if (Math.abs(x) > EDGE(world) || Math.abs(z) > EDGE(world)) {
        if (!across) return heights;
        continue;
      }
      if (flattened(x, z)) continue;
      high = Math.max(high, groundAt(world.colliders, x, z, 90, 0, 0.3, ground).y);
    }
    heights.push(high);
  }
  return heights;
}

/** `flattened(x, z)` says whether a small building stands there. */
export function planFall(world, box, core, way, flattened) {
  const frame = frameOf(box, way);
  const length = core.y1 - TOWER.stump;
  const heights = profile(world, frame, length, flattened);
  let stop = 1.62; // a little past flat, when nothing is in the way
  let gap = heights.length;
  heights.forEach((h, i) => {
    const s = i * STEP;
    if (h <= TOWER.stump + 1 || Math.hypot(s, h - TOWER.stump) > length) return;
    gap = Math.min(gap, s);
    stop = Math.min(stop, Math.atan2(s, h - TOWER.stump));
  });
  const each = (box.y1 - TOWER.stump) / TOWER.slices;
  const pieces = [];
  for (let i = 0; i <= TOWER.slices; i++) {
    const top = i === TOWER.slices;
    const up = top ? (box.y1 + core.y1) / 2 - TOWER.stump : (i + 0.5) * each;
    pieces.push({ i, up, tall: top ? core.y1 - box.y1 : each, wide: top ? 7 : frame.wide, ...rest(up) });
  }

  /** Where a piece that was `up` metres above the hinge comes to rest. */
  function rest(up) {
    const reach = up * Math.sin(stop);
    const over = reach > gap - 1.5;
    // Over the edge of a roof it slides on across; short of it, it drops into the street.
    const s = over ? Math.min(heights.length - 3, gap + 4 + (up - gap / Math.sin(stop)) * 0.8)
      : Math.min(gap - 3, Math.max(3, reach));
    const at = Math.max(0, Math.min(heights.length - 1, Math.floor(s)));
    return { s, y: heights[at], over, lands: 0.45 + 0.18 * Math.sqrt(Math.max(1, up)) * (over ? 0.5 : 1) };
  }

  return { frame, stop, gap, pieces, wreck: wreckOf(frame, gap, pieces, (b, y) => supported(world, b, y)) };
}

/** Is there a roof at height `y` under every corner? */
function supported(world, b, y) {
  const inset = 0.7;
  return [b.x0 + inset, b.x1 - inset].every((x) => [b.z0 + inset, b.z1 - inset].every((z) => (
    Math.abs(groundAt(world.colliders, x, z, 90, 0, 0.3, ground).y - y) < 0.6)));
}

/** Turns a stretch along and across the fall into a box in the world. */
function patch(frame, s0, s1, a0, a1) {
  const xs = [s0, s1].flatMap((s) => [a0, a1].map((a) => frame.x + frame.dx * s + frame.dz * a));
  const zs = [s0, s1].flatMap((s) => [a0, a1].map((a) => frame.z + frame.dz * s - frame.dx * a));
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}

/** Which way a slope climbs when it rises toward higher `across`, or lower for `sign` -1. */
function climbWay(frame, sign) {
  const x = frame.dz * sign;
  const z = -frame.dx * sign;
  if (Math.abs(x) > 0.5) return x > 0 ? 'x+' : 'x-';
  return z > 0 ? 'z+' : 'z-';
}

function wreckOf(frame, gap, pieces, onRoof) {
  const { mound, slope, slab } = TOWER;
  const { wide } = frame;
  const blocks = [];
  const ramps = [];
  // In the street: a hump with a slope up either side, so cars go over and not round.
  const end = Math.min(gap, 24);
  const flat = wide - slope * 0.55;
  blocks.push({ ...patch(frame, 0, end, -flat, flat), y0: 0, y1: mound });
  ramps.push({ ...patch(frame, 0, end, -flat - slope, -flat), y0: 0, y1: mound, rise: climbWay(frame, 1) });
  ramps.push({ ...patch(frame, 0, end, flat, flat + slope), y0: 0, y1: mound, rise: climbWay(frame, -1) });
  // On the hump: one tall piece at each end for cover and for climbing.
  blocks.push({ ...patch(frame, end * 0.25, end * 0.25 + 4, flat - 5, flat - 1), y0: mound, y1: mound + 4.2 });
  blocks.push({ ...patch(frame, end * 0.6, end * 0.6 + 4, 1 - flat, 5.5 - flat), y0: mound, y1: mound + 3 });
  for (const p of pieces) {
    if (!p.over) continue;
    // Wherever it fits on the roof whole, as big as it can. A piece that fits nowhere went to dust.
    const side = p.i % 2 ? -1 : 1;
    const asides = [0.35, 0, -0.35, 0.7, -0.7];
    const spots = [6.5, 4.5, 3].flatMap((half) => asides.flatMap((aside) => [0, 3, -3].map((on) => (
      { ...patch(frame, p.s + on - 3.2, p.s + on + 3.2, side * aside * wide - half, side * aside * wide + half),
        y0: p.y, y1: p.y + slab }))));
    const clear = (b) => blocks.every((o) => o.y0 >= b.y1 || o.y1 <= b.y0 || o.x0 >= b.x1 || o.x1 <= b.x0
      || o.z0 >= b.z1 || o.z1 <= b.z0);
    const spot = spots.find((b) => onRoof(b, p.y) && clear(b));
    if (spot) blocks.push(spot);
  }
  return { blocks, ramps };
}
