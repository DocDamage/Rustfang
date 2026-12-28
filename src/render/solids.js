// Geometry for each kind of piece. Everything comes out non-indexed, closed and facing outward.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const SMOOTH = 0.62; // edges flatter than this many radians are shaded round
const TURNS = { x: (geo) => geo.rotateZ(-Math.PI / 2), y: (geo) => geo, z: (geo) => geo.rotateX(Math.PI / 2) };

/** `facing` is 1 when the triangles already face outward; without it the enclosed volume decides. */
function fromTriangles(points, facing = 0) {
  const geo = new THREE.BufferGeometry();
  const data = new Float32Array(points.length * 3);
  let volume = 0;
  for (let i = 0; i < points.length; i += 3) {
    const [a, b, c] = [points[i], points[i + 1], points[i + 2]];
    volume += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2])
      + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  for (let i = 0; i < points.length; i += 3) {
    const order = (facing || volume) < 0 ? [0, 2, 1] : [0, 1, 2];
    order.forEach((k, n) => data.set(points[i + k], (i + n) * 3));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(data, 3));
  return geo;
}

/** Splits a polygon into triangles that all turn the same way as the polygon. */
const fan = (points) => points.slice(2).flatMap((p, i) => [points[0], points[i + 1], p]);

const SIGNS = [-1, 1];

function cornerFaces(hx, hy, hz, c) {
  const X = (x, y, z) => [x * hx, y * (hy - c), z * (hz - c)];
  const Y = (x, y, z) => [x * (hx - c), y * hy, z * (hz - c)];
  const Z = (x, y, z) => [x * (hx - c), y * (hy - c), z * hz];
  const faces = [];
  // `even` keeps every face turning outward whichever side it is on.
  const add = (even, points) => faces.push(even > 0 ? points : points.reverse());
  for (const s of SIGNS) {
    add(s, [X(s, -1, -1), X(s, 1, -1), X(s, 1, 1), X(s, -1, 1)]);
    add(s, [Y(-1, s, -1), Y(-1, s, 1), Y(1, s, 1), Y(1, s, -1)]);
    add(s, [Z(-1, -1, s), Z(1, -1, s), Z(1, 1, s), Z(-1, 1, s)]);
    if (c <= 0) continue;
    for (const t of SIGNS) {
      add(s * t, [X(s, t, -1), Y(s, t, -1), Y(s, t, 1), X(s, t, 1)]);
      add(s * t, [Y(-1, s, t), Z(-1, s, t), Z(1, s, t), Y(1, s, t)]);
      add(s * t, [Z(t, -1, s), X(t, -1, s), X(t, 1, s), Z(t, 1, s)]);
      for (const u of SIGNS) add(s * t * u, [X(s, t, u), Y(s, t, u), Z(s, t, u)]);
    }
  }
  return faces;
}

/** A box with bevelled edges whose top can be narrowed and slid. */
function bevelBox({ size: [w, h, d], taper = [1, 1, 0], cut }) {
  const smallest = Math.min(w, h, d);
  const c = Math.min(cut ?? Math.min(0.03, smallest * 0.22), smallest * 0.45);
  const [topX, topZ, slide = 0] = taper;
  const points = cornerFaces(w / 2, h / 2, d / 2, c).flatMap(fan).map(([x, y, z]) => {
    const k = y / h + 0.5;
    return [x * (1 + (topX - 1) * k), y, z * (1 + (topZ - 1) * k) + slide * k];
  });
  const geo = fromTriangles(points);
  geo.computeVertexNormals();
  return geo;
}

const round = (geo) => toCreasedNormals(geo.index ? geo.toNonIndexed() : geo, SMOOTH);

function rod({ size: [top, bottom, length, axis = 'z', sides = 12] }) {
  return round(TURNS[axis](new THREE.CylinderGeometry(top, bottom, length, sides)));
}

/** Twice the area inside a turned profile: positive when it runs up the outside, so its faces look outward. */
const sweep = (profile) => profile.reduce((sum, [r, y], i) => {
  const [r2, y2] = profile[(i + 1) % profile.length];
  return sum + r * y2 - r2 * y;
}, 0);

function lathe({ profile, axis, sides }) {
  const points = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const b = ((i + 1) / sides) * Math.PI * 2;
    const at = ([r, y], angle) => [Math.sin(angle) * r, y, Math.cos(angle) * r];
    for (let k = 0; k < profile.length - 1; k++) {
      const quad = [at(profile[k], a), at(profile[k], b), at(profile[k + 1], b), at(profile[k + 1], a)];
      if (profile[k][0] > 0) points.push(quad[0], quad[1], quad[2]);
      if (profile[k + 1][0] > 0) points.push(quad[0], quad[2], quad[3]);
    }
  }
  return round(TURNS[axis](fromTriangles(points, Math.sign(sweep(profile)))));
}

function ring({ size: [radius, thick, axis = 'z', sides = 18] }) {
  const geo = new THREE.TorusGeometry(radius, thick, 6, sides);
  if (axis === 'x') geo.rotateY(Math.PI / 2);
  if (axis === 'y') geo.rotateX(Math.PI / 2);
  return round(geo);
}

function tube({ points, radius, sides }) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return round(new THREE.TubeGeometry(curve, (points.length - 1) * 4, radius, sides));
}

function plate({ outline, size: [thick, cut = 0.02, axis = 'z'] }) {
  const shape = new THREE.Shape(outline.map(([a, b]) => new THREE.Vector2(a, b)));
  const depth = Math.max(0.001, thick - cut * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: cut > 0, bevelSize: cut, bevelThickness: cut, bevelOffset: -cut, bevelSegments: 1,
  });
  geo.translate(0, 0, -depth / 2);
  if (axis === 'x') geo.rotateY(-Math.PI / 2);
  if (axis === 'y') geo.rotateX(Math.PI / 2);
  return round(geo);
}

function loft({ sections }) {
  const rows = sections.map(([z, points]) => points.map(([x, y]) => [x, y, z]));
  const triangles = [...fan([...rows[0]].reverse()), ...fan(rows.at(-1))];
  for (let i = 0; i < rows.length - 1; i++) {
    const [a, b] = [rows[i], rows[i + 1]];
    for (let k = 0; k < a.length; k++) {
      const n = (k + 1) % a.length;
      triangles.push(a[k], a[n], b[n], a[k], b[n], b[k]);
    }
  }
  return round(fromTriangles(triangles));
}

// Blender exports closed, triangulated detail plates in part-local metres.
function blenderMesh({ positions, indices }) {
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  if (indices) geo.setIndex(indices);
  const out=indices?geo.toNonIndexed():geo;
  if (out!==geo) geo.dispose();
  out.computeVertexNormals();
  return out;
}

/** Triangles from a machine file, with a normal for every corner. */
function forged({ positions, indices, normals }) {
  const points = new Float32Array(indices.length * 3);
  for (let i = 0; i < points.length; i++) points[i] = positions[indices[Math.floor(i / 3)] * 3 + (i % 3)];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(points, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(normals, (v) => v / 127), 3));
  return geo;
}

export const SOLIDS = { blenderMesh, forged, box: bevelBox, rod, lathe, ring, tube, plate, loft };
