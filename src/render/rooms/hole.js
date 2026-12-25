// Cuts a box-shaped hole out of a finished building. Every quad that reaches into the hole is trimmed back to its
// edge, using spare quads kept at the end of the building's geometry for the extra pieces.
import { saveSlice } from '../ruin/wall-damage.js';

const NAMES = ['position', 'normal', 'color', 'uv'];
const SIZE = 11; // position, normal, colour and texture place
const TINY = 1e-3; // corners this close to the edge of a hole lie on it

/** Keeps the part of a polygon where (point[axis] - at) * way is positive. */
function clip(points, axis, at, way) {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = (a[axis] - at) * way;
    const db = (b[axis] - at) * way;
    if (da >= -TINY) out.push(a);
    if ((da > TINY && db < -TINY) || (da < -TINY && db > TINY)) {
      const t = da / (da - db);
      out.push(a.map((v, k) => v + (b[k] - v) * t));
    }
  }
  return out;
}

const spanOf = (p, axis) => Math.max(...p.map((v) => v[axis])) - Math.min(...p.map((v) => v[axis]));
const AXES = [0, 1, 2];
/** Steps, struts and rails that lie along no axis are kept or dropped whole. */
const isSlanted = (p) => AXES.every((axis) => spanOf(p, axis) > 0.01);
const hasSize = (p) => p.length > 2 && AXES.filter((axis) => spanOf(p, axis) > 0.02).length > 1;

/** The pieces of a quad outside the box. */
function outside(polygon, box) {
  const pieces = [];
  let rest = polygon;
  for (const [axis, lo, hi] of box) {
    const under = clip(rest, axis, lo, -1);
    if (hasSize(under)) pieces.push(under);
    rest = clip(rest, axis, lo, 1);
    if (rest.length < 3) return pieces;
    const over = clip(rest, axis, hi, 1);
    if (hasSize(over)) pieces.push(over);
    rest = clip(rest, axis, hi, -1);
    if (rest.length < 3) return pieces;
  }
  return pieces;
}

function readQuad({ position: p, normal: n, color: c, uv }, first) {
  return Array.from({ length: 4 }, (_, k) => {
    const v = first + k;
    return [p.getX(v), p.getY(v), p.getZ(v), n.getX(v), n.getY(v), n.getZ(v), c.getX(v), c.getY(v), c.getZ(v),
      uv.getX(v), uv.getY(v)];
  });
}

function writeQuad(attributes, first, points) {
  for (let k = 0; k < 4; k++) {
    const v = points[Math.min(k, points.length - 1)];
    let from = 0;
    for (const name of NAMES) {
      const { array, itemSize } = attributes[name];
      for (let i = 0; i < itemSize; i++) array[(first + k) * itemSize + i] = v[from + i];
      from += itemSize;
    }
  }
}

/** Splits a polygon of up to eight corners into quads that share its first corner. */
function quadsOf(points) {
  const out = [];
  for (let i = 1; i + 1 < points.length; i += 2) {
    out.push([points[0], points[i], points[i + 1], points[Math.min(i + 2, points.length - 1)]]);
  }
  return out;
}

/** `box` is { x0, x1, y0, y1, z0, z1 }. Everything that changes is saved, so the building can be made whole again. */
export function cutHole(item, hole) {
  const [x0, y0, z0] = [hole.x0 + TINY, hole.y0 + TINY, hole.z0 + TINY];
  const [x1, y1, z1] = [hole.x1 - TINY, hole.y1 - TINY, hole.z1 - TINY];
  const { geometry } = item.mesh;
  const { attributes, userData } = geometry;
  const { array } = attributes.position;
  const { spare } = userData;
  const box = [[1, y0, y1], [0, x0, x1], [2, z0, z1]];
  const { next } = spare;
  for (let first = 0; first < next; first += 4) {
    let [ax, bx, ay, by, az, bz] = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    for (let i = first * 3; i < first * 3 + 12; i += 3) {
      ax = Math.min(ax, array[i]);
      bx = Math.max(bx, array[i]);
      ay = Math.min(ay, array[i + 1]);
      by = Math.max(by, array[i + 1]);
      az = Math.min(az, array[i + 2]);
      bz = Math.max(bz, array[i + 2]);
    }
    if (bx <= x0 || ax >= x1 || by <= y0 || ay >= y1 || bz <= z0 || az >= z1 || (ax === bx && ay === by)) continue;
    const quad = readQuad(attributes, first);
    const slanted = isSlanted(quad);
    const middle = (axis) => quad.reduce((sum, v) => sum + v[axis] / 4, 0);
    if (slanted && box.some(([axis, lo, hi]) => middle(axis) < lo || middle(axis) > hi)) continue;
    for (const name of NAMES) saveSlice(item, name, first, 4);
    const pieces = slanted ? [] : outside(quad, box).flatMap(quadsOf);
    const collapsed = quad.map((v) => [quad[0][0], quad[0][1], quad[0][2], ...v.slice(3, SIZE)]);
    writeQuad(attributes, first, pieces[0] ?? collapsed);
    for (const piece of pieces.slice(1)) {
      if (spare.next >= spare.end) break;
      writeQuad(attributes, spare.next, piece);
      spare.next += 4;
    }
  }
  for (const name of NAMES) attributes[name].needsUpdate = true;
  for (const mark of userData.marks) {
    if (mark.x > x0 && mark.x < x1 && mark.y > y0 && mark.y < y1 && mark.z > z0 && mark.z < z1) mark.done = true;
  }
}

/** Empties the spare quads again. The rest is put back by whoever keeps the saved pieces. */
export function forgetHoles(item) {
  const { attributes, userData: { spare } } = item.mesh.geometry;
  if (!spare || spare.next === spare.first) return;
  attributes.position.array.fill(0, spare.first * 3, spare.next * 3);
  attributes.position.needsUpdate = true;
  spare.next = spare.first;
}
