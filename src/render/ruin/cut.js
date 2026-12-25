// Cuts a finished building into storeys, closing each cut with a broken floor.
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';
import { UV } from '../atlas/atlas.js';
import { createQuadBuilder } from '../quad-builder.js';
import { block } from './debris.js';
import { BufferAttribute, BufferGeometry, Color, Vector3 } from 'three';

const PLAIN = [0.004, 0.004];
const spot = new Vector3();
const tint = new Color();
const SIZE = 11; // position, normal, colour and texture place

/** Keeps the part of a polygon above (`way` 1) or below (-1) a height. */
function clip(points, height, way) {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = (a[1] - height) * way;
    const db = (b[1] - height) * way;
    if (da >= 0) out.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) {
      const t = da / (da - db);
      out.push(a.map((v, k) => v + (b[k] - v) * t));
    }
  }
  return out;
}

function toGeometry(polygons, centre) {
  const data = [];
  const index = [];
  for (const p of polygons) {
    const first = data.length / SIZE;
    for (const point of p) data.push(point[0] - centre.x, point[1] - centre.y, point[2] - centre.z, ...point.slice(3));
    for (let i = 1; i + 1 < p.length; i++) index.push(first, first + i, first + i + 1);
  }
  const geo = new BufferGeometry();
  const count = data.length / SIZE;
  let from = 0;
  for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) {
    const array = new Float32Array(count * size);
    for (let i = 0; i < count; i++) for (let k = 0; k < size; k++) array[i * size + k] = data[i * SIZE + from + k];
    geo.setAttribute(name, new BufferAttribute(array, size));
    from += size;
  }
  geo.setIndex(index);
  return geo;
}

/** Reads a geometry back as polygons of `corners` points each. */
function polygonsOf(geometry, corners) {
  const { position: p, normal: n, color: c, uv } = geometry.attributes;
  const out = [];
  for (let i = 0; i < p.count; i += corners) {
    out.push(Array.from({ length: corners }, (_, k) => {
      const v = i + k;
      return [p.getX(v), p.getY(v), p.getZ(v), n.getX(v), n.getY(v), n.getZ(v), c.getX(v), c.getY(v), c.getZ(v),
        ...(uv ? [uv.getX(v), uv.getY(v)] : PLAIN)];
    }));
  }
  return out;
}

/** Holes and cracks, moved to where they are on the wall. */
function decalPolygons({ geometry, matrix, hex }) {
  tint.setHex(hex);
  return polygonsOf(geometry, 3).map((polygon) => polygon.map((v) => {
    spot.set(v[0], v[1], v[2]).applyMatrix4(matrix);
    const at = [spot.x, spot.y, spot.z];
    spot.set(v[3], v[4], v[5]).transformDirection(matrix);
    return [...at, spot.x, spot.y, spot.z, v[6] * tint.r, v[7] * tint.g, v[8] * tint.b, ...PLAIN];
  }));
}

/** The floor or ceiling left showing at a cut. */
function brokenFloor(q, b, y, up, rng) {
  const hex = LOOK.pavement;
  if (up) q.tiles(b.x0, b.z0, b.x1, b.z1, y, 5, hex, 0.8, UV.extra('gravel'));
  else q.quad([b.x0, y, b.z0], [b.x1, y, b.z0], [b.x1, y, b.z1], [b.x0, y, b.z1], hex, 0.45);
  const way = up ? 1 : -1;
  for (let i = 0; i < 44; i++) {
    const along = rng.next();
    const [x, z] = i % 2 ? [b.x0 + (b.x1 - b.x0) * along, i % 4 === 1 ? b.z0 : b.z1]
      : [i % 4 ? b.x0 : b.x1, b.z0 + (b.z1 - b.z0) * along];
    const h = rng.range(0.15, 0.75);
    block(q, [x, y + way * h * 0.7, z], [rng.range(0.3, 0.9), h, rng.range(0.3, 0.7)], [rng.range(-0.3, 0.3),
      rng.range(0, 3), rng.range(-0.3, 0.3)], rng.next() < 0.5 ? hex : LOOK.walls[b.style], rng.range(0.8, 1.15));
    if (i % 3 === 0) {
      block(q, [x, y + way * 0.9, z], [0.04, 0.8, 0.04],
        [rng.range(-0.5, 0.5), 0, rng.range(-0.5, 0.5)], LOOK.metalDark);
    }
  }
}

/**
 * Cuts `geometry` at every height. `boxes(i)` is the box that fills storey `i`, whose middle becomes the origin of
 * its piece. Yields after each bit of work, so it can be spread over several frames, and returns
 * [{ geometry, centre, box }] from the ground up.
 */
export function* cutStoreys(geometry, heights, boxes, decals) {
  const walls = polygonsOf(geometry, 4);
  yield;
  const marks = decals.flatMap(decalPolygons);
  yield;
  const out = [];
  const rng = createRng(909);
  const edges = [-1, ...heights, 1000];
  for (let i = 0; i < edges.length - 1; i++) {
    const low = edges[i];
    const high = edges[i + 1];
    const box = boxes(i);
    const polygons = [];
    const q = createQuadBuilder();
    if (i > 0) brokenFloor(q, box, low, false, rng);
    if (i < edges.length - 2) brokenFloor(q, box, high, true, rng);
    const caps = q.build();
    for (const p of [...walls, ...marks]) {
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const v of p) {
        y0 = Math.min(y0, v[1]);
        y1 = Math.max(y1, v[1]);
      }
      if (y1 <= low || y0 >= high) continue;
      let part = p;
      if (y0 < low) part = clip(part, low, 1);
      if (y1 > high) part = clip(part, high, -1);
      if (part.length > 2) polygons.push(part);
    }
    polygons.push(...polygonsOf(caps, 4));
    caps.dispose();
    const centre = new Vector3((box.x0 + box.x1) / 2, (Math.max(0, low) + Math.min(high, box.y1)) / 2,
      (box.z0 + box.z1) / 2);
    out.push({ geometry: toGeometry(polygons, centre), centre, box });
    yield;
  }
  return out;
}
