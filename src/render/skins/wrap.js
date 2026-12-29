// Wraps painted surfaces round a piece and measures how far every point sits from a hard edge.
import { BufferAttribute } from 'three';
import { sheetLayer } from '../../vehicles/sheet-layer.js';
import { SURFACES } from './metal.js';

const FAR = 9; // stands for "no hard edge on this side"
const HARD = Math.cos(0.75); // faces meeting more sharply than this form an edge
const GRID = 1e4; // corners closer than a tenth of a millimetre count as one
const SPAN = 2 ** 17;

/** Outward direction and size of every triangle. */
function faceNormals(p) {
  const out = new Float32Array(p.length / 3);
  for (let i = 0; i < p.length; i += 9) {
    const [ax, ay, az] = [p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]];
    const [bx, by, bz] = [p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]];
    const [x, y, z] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    const size = Math.hypot(x, y, z) || 1;
    out.set([x / size, y / size, z / size], i / 3);
  }
  return out;
}

function cornerIds(p) {
  const ids = new Uint32Array(p.length / 3);
  const seen = new Map();
  for (let i = 0; i < ids.length; i++) {
    const q = (k) => Math.round(p[i * 3 + k] * GRID) + SPAN / 2;
    const key = q(0) + q(1) * SPAN + q(2) * SPAN * SPAN;
    let id = seen.get(key);
    if (id === undefined) {
      id = seen.size;
      seen.set(key, id);
    }
    ids[i] = id;
  }
  return ids;
}

/** For each corner, its distance to the opposite side of the triangle, or FAR when that side is not a hard edge. */
function edgeDistances(p, normals) {
  const ids = cornerIds(p);
  const corners = ids.length;
  const first = new Map();
  const hard = new Uint8Array(corners).fill(1);
  for (let v = 0; v < corners; v++) {
    const t = v - (v % 3);
    const a = ids[t + ((v + 1) % 3)];
    const b = ids[t + ((v + 2) % 3)];
    if (a === b) hard[v] = 0;
    const key = Math.min(a, b) * corners + Math.max(a, b);
    const other = first.get(key);
    if (other === undefined) {
      first.set(key, v);
      continue;
    }
    const o = other - (other % 3);
    const dot = normals[t] * normals[o] + normals[t + 1] * normals[o + 1] + normals[t + 2] * normals[o + 2];
    if (dot > HARD) {
      hard[v] = 0;
      hard[other] = 0;
    }
  }
  const out = new Float32Array(corners * 3).fill(FAR);
  for (let v = 0; v < corners; v++) {
    if (!hard[v]) continue;
    const t = v - (v % 3);
    const [a, b] = [(t + ((v + 1) % 3)) * 3, (t + ((v + 2) % 3)) * 3];
    const [ex, ey, ez] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
    const [dx, dy, dz] = [p[v * 3] - p[a], p[v * 3 + 1] - p[a + 1], p[v * 3 + 2] - p[a + 2]];
    const long = Math.hypot(ex, ey, ez) || 1;
    const high = Math.hypot(ey * dz - ez * dy, ez * dx - ex * dz, ex * dy - ey * dx) / long;
    for (let k = 0; k < 3; k++) out[(t + k) * 3 + (v % 3)] = t + k === v ? high : 0;
  }
  return out;
}

// Which way the picture runs on each side of a solid, so writing reads correctly from outside: [across, sign, up].
const VIEWS = [[2, -1, 1], [0, -1, 2], [0, 1, 1]];

function limits(p) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3], p[i]);
    hi[i % 3] = Math.max(hi[i % 3], p[i]);
  }
  return { lo, size: hi.map((v, k) => Math.max(1e-4, v - lo[k])) };
}

function mainAxis(normals, t) {
  const [x, y, z] = [Math.abs(normals[t]), Math.abs(normals[t + 1]), Math.abs(normals[t + 2])];
  return x > y && x >= z ? 0 : y >= z ? 1 : 2;
}

/** Fits a picture to the broad faces of a piece. `backwards` undoes the mirroring of right-hand parts. */
function fitDecal(out, p, normals, layer, backwards) {
  const { lo, size } = limits(p);
  const flat = size.indexOf(Math.min(...size));
  const [across, sign, up] = VIEWS[flat];
  for (let v = 0; v < out.length / 3; v++) {
    const t = v - (v % 3);
    if (mainAxis(normals, t) !== flat) continue;
    const way = sign * Math.sign(normals[t + flat]) * (backwards ? -1 : 1);
    const u = (p[v * 3 + across] - lo[across]) / size[across];
    out.set([way > 0 ? u : 1 - u, 1 - (p[v * 3 + up] - lo[up]) / size[up], layer], v * 3);
  }
}

function tileSurface(out, p, normals, layer, size, [shiftU, shiftV]) {
  for (let v = 0; v < out.length / 3; v++) {
    const [across, , up] = VIEWS[mainAxis(normals, v - (v % 3))];
    out.set([p[v * 3 + across] / size + 0.5 + shiftU, 0.5 - p[v * 3 + up] / size + shiftV, layer], v * 3);
  }
}

/** Corners that take their paint from the turnaround sheet; 65535 in place of a layer means they do not. */
function sheetPaint(out, { paint, sheet }, layerOf) {
  for (let i = 0; i < paint.length; i += 3) {
    if (paint[i + 2] === 65535) continue;
    out.set([paint[i] / 65535, paint[i + 1] / 65535, layerOf(sheetLayer(sheet, paint[i + 2]))], i);
  }
}

/** Corners mapped into a machine's baked colour/relief atlas; z = -1 flags baked maps over skin layers. */
function reliefPaint(out, { paint }, backwards) {
  for (let i = 0; i < paint.length; i += 3) {
    const tag = paint[i + 2];
    if (tag === 65535) continue;
    let u = paint[i] / 65535;
    if (tag > 0 && backwards) {
      const mid = (tag - 1) / 32767;
      u = Math.min(1, Math.max(0, 2 * mid - u));
    }
    out.set([u, paint[i + 1] / 65535, -1], i);
  }
}

/** Adds the `skin` and `crease` attributes to an unindexed piece. `layerOf` finds a painted layer by name. */
export function wrapPiece(geo, piece, look, backwards, layerOf) {
  const p = geo.attributes.position.array;
  const normals = faceNormals(p);
  const skin = new Float32Array(p.length);
  const name = piece.skin ?? look.skin;
  if (piece.decal) fitDecal(skin, p, normals, layerOf(piece.decal), backwards);
  else if (name) tileSurface(skin, p, normals, layerOf(name), SURFACES[name].size, piece.skinAt ?? [0, 0]);
  if (piece.paint) (piece.relief ? reliefPaint(skin, piece, backwards) : sheetPaint(skin, piece, layerOf));
  geo.setAttribute('skin', new BufferAttribute(skin, 3));
  if (piece.open) {
    // A sculpt carries how much light gets to every corner instead, told apart by being negative.
    const open = Float32Array.from(p, (_, i) => -0.02 - piece.open[Math.floor(i / 3)] / 255);
    geo.setAttribute('crease', new BufferAttribute(open, 3));
    return;
  }
  // Painted-on strips, hoses and rings have no corners to knock the paint off.
  const soft = piece.decal || piece.glow || piece.cut === 0 || piece.kind === 'tube' || piece.kind === 'ring';
  const crease = soft ? new Float32Array(p.length).fill(FAR) : edgeDistances(p, normals);
  geo.setAttribute('crease', new BufferAttribute(crease, 3));
}
