// The shapes damage leaves on walls and roads, drawn facing +z and about one metre in every direction.
import { BufferAttribute, BufferGeometry, Color } from 'three';
import { createRng } from '../../core/rng.js';

const DARK = 0x1d1a22;
const color = new Color();

/** Collects flat triangles with a colour each. */
function sketch() {
  const position = [];
  const colors = [];
  const normals = [];
  const tri = (a, b, c, hex, shade = 1) => {
    color.setHex(hex).multiplyScalar(shade);
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const size = Math.hypot(...n) || 1;
    for (const p of [a, b, c]) {
      position.push(...p);
      normals.push(n[0] / size, n[1] / size, n[2] / size);
      colors.push(color.r, color.g, color.b);
    }
  };
  const quad = (a, b, c, d, hex, shade) => {
    tri(a, b, c, hex, shade);
    tri(a, c, d, hex, shade);
  };
  const build = () => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    geo.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
    geo.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
    return geo;
  };
  return { tri, quad, build };
}

/** A hole with a chipped rim and bent steel across it. White parts take the colour of the wall. */
export function crater(seed) {
  const rng = createRng(seed);
  const s = sketch();
  const count = 13;
  const ring = Array.from({ length: count }, (_, i) => {
    const a = ((i + rng.range(-0.3, 0.3)) / count) * Math.PI * 2;
    const inner = rng.range(0.5, 0.78);
    const outer = inner + rng.range(0.12, 0.36);
    return { x: Math.cos(a), y: Math.sin(a), inner, outer, shade: rng.range(0.95, 1.35) };
  });
  const at = (p, r, z) => [p.x * r, p.y * r, z];
  ring.forEach((p, i) => {
    const n = ring[(i + 1) % count];
    s.tri([0, 0, 0.03], at(p, p.inner, 0.03), at(n, n.inner, 0.03), DARK);
    s.quad(at(p, p.inner, 0.03), at(p, p.inner, 0.15), at(n, n.inner, 0.15), at(n, n.inner, 0.03), 0xffffff, 0.45);
    s.quad(at(p, p.inner, 0.15), at(p, p.outer, 0.02), at(n, n.outer, 0.02), at(n, n.inner, 0.15), 0xffffff, p.shade);
  });
  for (let i = 0; i < 4; i++) {
    const a = rng.range(0, Math.PI);
    const off = rng.range(-0.35, 0.35);
    const [dx, dy] = [Math.cos(a), Math.sin(a)];
    const p = (along, side) => [dx * along - dy * (off + side), dy * along + dx * (off + side), 0.09];
    s.quad(p(-0.62, -0.02), p(0.62, -0.02), p(0.62, 0.02), p(-0.62, 0.02), 0x77747c, 0.8);
  }
  return s.build();
}

/** A long zigzag with branches, two metres from end to end. */
export function crack(seed) {
  const rng = createRng(seed);
  const s = sketch();
  const line = (x, y, a, long, wide, depth) => {
    const steps = Math.max(3, Math.round(long * 6));
    let [px, py] = [x, y];
    let angle = a;
    for (let i = 0; i < steps; i++) {
      angle = a + rng.range(-0.75, 0.75);
      const step = long / steps;
      const [nx, ny] = [px + Math.cos(angle) * step, py + Math.sin(angle) * step];
      const w0 = wide * (1 - i / steps);
      const w1 = wide * (1 - (i + 1) / steps);
      const [sx, sy] = [-Math.sin(angle), Math.cos(angle)];
      s.quad([px - sx * w0, py - sy * w0, 0.1], [nx - sx * w1, ny - sy * w1, 0.1], [nx + sx * w1, ny + sy * w1, 0.1],
        [px + sx * w0, py + sy * w0, 0.1], DARK);
      if (depth && rng.next() < 0.5) line(nx, ny, a + rng.range(0.6, 1.2) * (rng.next() < 0.5 ? -1 : 1), long * 0.4,
        w1 * 0.7, 0);
      [px, py] = [nx, ny];
    }
  };
  line(0, 0, Math.PI / 2, 1.05, 0.055, 1);
  line(0, 0, -Math.PI / 2, 1.05, 0.055, 1);
  return s.build();
}

/** A burst of soot for roads and roofs. */
export function scorch(seed) {
  const rng = createRng(seed);
  const s = sketch();
  const count = 22;
  const points = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const r = i % 2 ? rng.range(0.42, 0.6) : rng.range(0.75, 1.05);
    return [Math.cos(a) * r, Math.sin(a) * r, 0];
  });
  points.forEach((p, i) => {
    const n = points[(i + 1) % count];
    s.tri([0, 0, 0], p, n, 0x34303a);
    s.tri([0, 0, 0.005], [p[0] * 0.55, p[1] * 0.55, 0.005], [n[0] * 0.55, n[1] * 0.55, 0.005], DARK);
  });
  return s.build();
}
