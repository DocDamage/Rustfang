// The things in an athlete's hands, drawn in the same ink as the drivers: three balls, a bat, a glove and a tee.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Group, LatheGeometry, Mesh, MeshLambertMaterial,
  SphereGeometry, TorusGeometry, Vector2, Vector3, CatmullRomCurve3, TubeGeometry } from 'three';
import { inked } from '../render/ink/shared.js';
import { BALLS } from './balls.js';
import { COURT_GEAR } from './court-gear.js';

const material = inked(new MeshLambertMaterial({ vertexColors: true }), { lift: 0.8, line: 0.7 });
const INK = 0x19131e;

/** One mesh from several shapes, each in one colour. */
export function weld(parts) {
  const positions = [], normals = [], colors = [], tint = new Color();
  for (const [shape, hex] of parts) {
    const flat = shape.index ? shape.toNonIndexed() : shape;
    positions.push(...flat.attributes.position.array);
    normals.push(...flat.attributes.normal.array);
    tint.setHex(hex);
    for (let i = 0; i < flat.attributes.position.count; i++) colors.push(tint.r, tint.g, tint.b);
    if (flat !== shape) flat.dispose();
    shape.dispose();
  }
  const g = new BufferGeometry();
  for (const [name, list] of Object.entries({ position: positions, normal: normals, color: colors })) {
    g.setAttribute(name, new BufferAttribute(new Float32Array(list), 3));
  }
  const mesh = new Mesh(g, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
const ring = (r, thick, x = 0, y = 0) => new TorusGeometry(r, thick, 5, 28).rotateX(x).rotateY(y);

function basketball() {
  const r = BALLS.basketball.radius, line = 0.0045;
  const curve = (way) => new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2, lift = 0.62 * way;
    return new Vector3(Math.cos(a), lift * Math.cos(a) ** 2 + 0.1 * way, Math.sin(a)).setLength(r);
  }), true), 40, line, 5, true);
  return weld([[new SphereGeometry(r, 24, 16), 0xd9702b], [ring(r, line), INK], [ring(r, line, 0, Math.PI / 2), INK],
    [curve(1), INK], [curve(-1), INK]]);
}

function baseball() {
  const r = BALLS.baseball.radius;
  const seam = new CatmullRomCurve3(Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2;
    return new Vector3(Math.cos(a) + 0.38 * Math.cos(3 * a), Math.sin(a) - 0.38 * Math.sin(3 * a),
      0.98 * Math.sin(2 * a))
      .setLength(r);
  }), true);
  return weld([[new SphereGeometry(r, 18, 12), 0xf6efdd], [new TubeGeometry(seam, 60, 0.0028, 4, true), 0xc4302b]]);
}

function football() {
  const { radius: r, long } = BALLS.football;
  const outline = Array.from({ length: 15 }, (_, i) => {
    const u = (i / 14) * 2 - 1;
    return new Vector2(Math.max(0.0001, r * (1 - Math.abs(u) ** 2.1) ** 0.86), u * long);
  });
  const shell = new LatheGeometry(outline, 20).rotateX(Math.PI / 2);
  const parts = [[shell, 0x7b3f22]];
  for (const z of [-0.64, 0.64]) parts.push([ring(r * 0.66, 0.006).translate(0, 0, z * long), 0xf3ead6]);
  parts.push([new CylinderGeometry(0.004, 0.004, 0.1, 5).rotateX(Math.PI / 2).translate(0, r * 0.985, 0), 0xf3ead6]);
  for (let i = -3; i <= 3; i++) {
    parts.push([new CylinderGeometry(0.0035, 0.0035, 0.034, 5).rotateZ(Math.PI / 2).translate(0, r * 0.99, i * 0.014),
      0xf3ead6]);
  }
  return weld(parts);
}

/** The knob is just below the origin and the barrel runs up Y, so the lower hand holds it at zero. */
function bat() {
  const outline = [[0, -0.07], [0.026, -0.068], [0.026, -0.052], [0.014, -0.04], [0.0135, 0.2], [0.017, 0.34],
    [0.028, 0.5], [0.034, 0.62], [0.034, 0.76], [0.028, 0.785], [0, 0.79]].map(([x, y]) => new Vector2(x, y));
  return weld([[new LatheGeometry(outline, 14), 0xc98d4b],
    [new CylinderGeometry(0.0165, 0.0165, 0.25, 12).translate(0, 0.08, 0), 0x2a2430],
    [new CylinderGeometry(0.0352, 0.0352, 0.02, 14).translate(0, 0.58, 0), 0x8c2132]]);
}

/** A left-hand glove, open along +Z, with the wrist at the origin and the fingers down -Y like the hand inside it. */
function glove() {
  const leather = 0x9a5a2b, dark = 0x6d3c1c, parts = [];
  parts.push([new SphereGeometry(0.1, 14, 10).scale(1, 1.05, 0.5).translate(0, -0.12, -0.012), leather]);
  parts.push([new SphereGeometry(0.07, 12, 8).scale(1, 1, 0.34).translate(0, -0.125, 0.03), dark]);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.045;
    parts.push([new SphereGeometry(0.03, 8, 8).scale(0.92, 2.5, 1.1).rotateZ(x * 2.2)
      .translate(x * 1.18, -0.215 + Math.abs(x) * 0.3, 0.012), leather]);
  }
  parts.push([new SphereGeometry(0.032, 8, 8).scale(1, 2.2, 1.1).rotateZ(-0.7).translate(-0.112, -0.13, 0.03),
    leather]);
  parts.push([new SphereGeometry(0.045, 8, 8).scale(1, 1.1, 0.24).rotateZ(-0.35).translate(-0.082, -0.2, 0.026), dark]);
  parts.push([new CylinderGeometry(0.05, 0.056, 0.06, 12).translate(0, -0.03, 0), dark]);
  return weld(parts);
}

function tee() {
  return weld([[new CylinderGeometry(0.024, 0.05, 0.05, 10).translate(0, 0.025, 0), 0xe58b2f]]);
}

const makers = { basketball, baseball, football, bat, glove, tee };
export function gear(kind) {
  const g = new Group();
  g.name = kind;
  g.add(COURT_GEAR[kind] ? weld(COURT_GEAR[kind]()) : makers[kind]());
  return g;
}
export function dropGear(g) {
  g.removeFromParent();
  g.traverse((o) => o.geometry?.dispose());
}
