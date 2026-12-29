// Ground height, wall probes and ray casts against the static world.
import { acrossOf, alongOf, covers, queryArea, surfaceY } from './colliders.js';
import { CITY } from '../config/city.js';
import { floorOf, waterAt } from './land.js';
import { prismRay } from './prisms.js';
import { roofSlope } from './roof-profile.js';

const near = [];

/**
 * Highest surface at or below `y + step`. Writes height and slope into `out`.
 * The ground itself always exists, so nothing can fall out of the world.
 */
export function groundAt(set, x, z, y, step, foot, out) {
  const tube=set.land?.tubeAt?.(x,z,y);
  if(tube){
    out.y=tube.at(x,z);out.slopeX=tube.shapes[0].slopeX;out.slopeZ=tube.shapes[0].slopeZ;
  }else{
    out.y = floorOf(set.land, x, z);
    out.slopeX = set.land?.heightAt ? (floorOf(set.land,x+.25,z)-floorOf(set.land,x-.25,z))*2 : 0;
    out.slopeZ = set.land?.heightAt ? (floorOf(set.land,x,z+.25)-floorOf(set.land,x,z-.25))*2 : 0;
  }
  const n = queryArea(set, x - foot, z - foot, x + foot, z + foot, near);
  for (let i = 0; i < n; i++) {
    const s = near[i];
    const h = surfaceY(s, x, z);
    if (h > y + (s.merge&&step>0?Math.max(.75,step):step) || h < out.y || (s.turned &&
      !covers(s, x, z, foot))) continue;
    out.y = h;
    out.slopeX = s.slopeX;
    out.slopeZ = s.slopeZ;
    if(s.roofProfile)[out.slopeX,out.slopeZ]=roofSlope(s.roofProfile,x,z);
  }
  return out;
}

/** District starts and pickups can sit on the street under an overpass or hospital walkway. */
export function spawnHeight(set, x, z) {
  const start=set.land?.startAt?.(x,z);
  if(start!==undefined)return start;
  const ceiling = set.land?.heightAt ? set.land.heightAt(x, z) + 1 : 200;
  return groundAt(set, x, z, ceiling, 0, 0.5, {}).y;
}

/** The same, but water holds up whatever comes down on it. `draft` is how deep that floats. */
export function footingAt(set, x, z, y, step, foot, draft, out) {
  groundAt(set, x, z, y, step, foot, out);
  out.bed = out.y;
  const top = waterAt(set.land,x,z)-draft;
  out.wet = Boolean(set.land) && out.y < top && !set.land.tubeAt?.(x,z,y);
  if (out.wet) Object.assign(out, { y: top, slopeX: 0, slopeZ: 0 });
  return out;
}

/** The shape whose side face is directly behind a point on a wall, or null. */
export function wallBehind(set, x, y, z, nx, nz, reach) {
  const px = x - nx * reach;
  const pz = z - nz * reach;
  const n = queryArea(set, px - 0.05, pz - 0.05, px + 0.05, pz + 0.05, near);
  let best = null;
  for (let i = 0; i < n; i++) {
    const s = near[i];
    if (y < s.minY || y > surfaceY(s, px, pz) || (s.turned && !covers(s, px, pz, 0.05))) continue;
    if (!best || s.maxY > best.maxY) best = s;
  }
  return best;
}

/** True when something hangs over a point between two heights. */
export function coveredBetween(set, x, z, pad, low, high) {
  const n = queryArea(set, x - pad, z - pad, x + pad, z + pad, near);
  for (let i = 0; i < n; i++) {
    if (near[i].minY > low && near[i].minY < high && covers(near[i], x, z, pad)) return true;
  }
  return false;
}

/** Distance along a segment (0..1) to the first shape, or 1. */
export function castSegment(set, ax, ay, az, bx, by, bz, ignoreGroup = -2) {
  const n = queryArea(set, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), near);
  let best = 1;
  for (let i = 0; i < n; i++) {
    const s = near[i];
    if (s.group === ignoreGroup) continue;
    const t = segmentShape(s, ax, ay, az, bx, by, bz);
    if (t < best) best = t;
  }
  return best;
}

const flat = { minX: 0, minY: 0, minZ: 0, maxX: 0, maxY: 0, maxZ: 0 };

/** Entry time of a segment into a turned block or wedge, or 2 when it misses. */
function segmentShape(s, ax, ay, az, bx, by, bz) {
  if(s.rings)return prismRay(s,ax,ay,az,bx,by,bz);
  const x = acrossOf(s, ax, az);
  const z = alongOf(s, ax, az);
  const dx = acrossOf(s, bx, bz) - x;
  const dz = alongOf(s, bx, bz) - z;
  const dy = by - ay;
  flat.minX = -s.hx;
  flat.maxX = s.hx;
  flat.minZ = -s.hz;
  flat.maxZ = s.hz;
  flat.minY = s.minY;
  flat.maxY = s.maxY;
  const t = segmentBox(flat, x, ay, z, dx, dy, dz, 0);
  if (t > 1 || !s.rise) return t;
  // Above a wedge's slope there is only air: wait for the line to pass below it.
  const over = ay + dy * t - ((s.deckY ?? s.minY) + (z + dz * t + s.hz) * s.rise);
  if (over <= 0) return t;
  const sink = dz * s.rise - dy;
  if (sink <= 0) return 2;
  const at = t + over / sink;
  const inside = Math.abs(x + dx * at) <= s.hx && Math.abs(z + dz * at) <= s.hz;
  return at <= 1 && inside ? at : 2;
}

/** Entry time of a segment into a box grown by `pad`, or 2 when it misses. */
export function segmentBox(s, ax, ay, az, dx, dy, dz, pad) {
  let t0 = 0;
  let t1 = 1;
  for (let axis = 0; axis < 3; axis++) {
    const o = axis === 0 ? ax : axis === 1 ? ay : az;
    const d = axis === 0 ? dx : axis === 1 ? dy : dz;
    const lo = (axis === 0 ? s.minX : axis === 1 ? s.minY : s.minZ) - pad;
    const hi = (axis === 0 ? s.maxX : axis === 1 ? s.maxY : s.maxZ) + pad;
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return 2;
      continue;
    }
    let a = (lo - o) / d;
    let b = (hi - o) / d;
    if (a > b) {
      const swap = a;
      a = b;
      b = swap;
    }
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    if (t0 > t1) return 2;
  }
  return t0;
}

/** Adds the group of every shape a segment passes through to `out`. */
export function groupsBetween(set, a, b, out) {
  const n = queryArea(set, Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), near);
  for (let i = 0; i < n; i++) {
    if (segmentShape(near[i], a.x, a.y, a.z, b.x, b.y, b.z) <= 1) out.add(near[i].group);
  }
}

/** Finds the first shape along a segment that belongs to a group: writes { group, t }, with -1 for none. */
export function firstHit(set, a, b, out) {
  out.group = -1;
  out.t = 1;
  const n = queryArea(set, Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), near);
  for (let i = 0; i < n; i++) {
    if (near[i].group < 0) continue;
    const t = segmentShape(near[i], a.x, a.y, a.z, b.x, b.y, b.z);
    if (t >= out.t) continue;
    out.group = near[i].group;
    out.t = t;
  }
  return out;
}
