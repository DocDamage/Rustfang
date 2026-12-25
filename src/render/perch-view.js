// Bars and ropes: striped steel to swing round, and ropes that bend to whoever holds them.
import {
  BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, SphereGeometry,
  Vector3,
} from 'three';
import { SWING } from '../config/swing.js';
import { inked } from './ink/shared.js';

const STRIPE = 1.5;
const CREAM = 0xf2e6c2;
const DARK = 0x34303a;
const IRON = 0x6f6a76;
const ROPE = 0xd8c08a;
const KNOT = 0xf2e6c2;
const UP = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const way = new Vector3();
const quat = new Quaternion();
const color = new Color();

function instanced(geometry, count) {
  const mesh = new InstancedMesh(geometry, inked(new MeshLambertMaterial()), Math.max(1, count));
  mesh.count = count;
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

/** Stretches a one-metre upright piece between two points. */
function span(mesh, i, x0, y0, z0, x1, y1, z1) {
  way.set(x1 - x0, y1 - y0, z1 - z0);
  const long = way.length() || 0.001;
  quat.setFromUnitVectors(UP, way.divideScalar(long));
  pos.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.setMatrixAt(i, matrix.compose(pos, quat, size.set(1, long, 1)));
}

function drawBars(bars, group) {
  const stripes = bars.map((bar) => Math.max(3, Math.round((bar.half * 2) / STRIPE) | 1));
  const tube = instanced(new CylinderGeometry(0.17, 0.17, 1, 10), stripes.reduce((sum, n) => sum + n, 0));
  const plate = instanced(new BoxGeometry(0.16, 1.1, 1.1), bars.length * 2);
  const collar = instanced(new CylinderGeometry(0.3, 0.3, 0.3, 10), bars.length * 2);
  let at = 0;
  bars.forEach((bar, b) => {
    const step = (bar.half * 2) / stripes[b];
    for (let i = 0; i < stripes[b]; i++) {
      const from = -bar.half + i * step;
      const to = from + step;
      span(tube, at, bar.x + bar.dx * from, bar.y, bar.z + bar.dz * from, bar.x + bar.dx * to, bar.y,
        bar.z + bar.dz * to);
      tube.setColorAt(at, color.setHex(i % 2 ? DARK : CREAM));
      at += 1;
    }
    [-1, 1].forEach((end, e) => {
      const i = b * 2 + e;
      const out = bar.half * end;
      quat.setFromAxisAngle(UP, Math.atan2(-bar.dz, bar.dx));
      pos.set(bar.x + bar.dx * (out - end * 0.08), bar.y, bar.z + bar.dz * (out - end * 0.08));
      plate.setMatrixAt(i, matrix.compose(pos, quat, size.set(1, 1, 1)));
      plate.setColorAt(i, color.setHex(IRON));
      const near = out - end * 0.3;
      span(collar, i, bar.x + bar.dx * near, bar.y, bar.z + bar.dz * near, bar.x + bar.dx * (near + 1), bar.y,
        bar.z + bar.dz * (near + 1));
      collar.setMatrixAt(i, matrix.compose(pos.set(bar.x + bar.dx * near, bar.y, bar.z + bar.dz * near), quat, size));
      collar.setColorAt(i, color.setHex(DARK));
    });
  });
  group.add(tube, plate, collar);
}

/** Loose ropes swing like pendulums; `x` and `z` are how far the end hangs from straight down. */
function createRopes(ropes, group) {
  const strand = instanced(new CylinderGeometry(0.085, 0.085, 1, 7), ropes.length * 2);
  const knot = instanced(new SphereGeometry(0.24, 9, 7), ropes.length * 2);
  ropes.forEach((_, i) => {
    for (let n = 0; n < 2; n++) {
      strand.setColorAt(i * 2 + n, color.setHex(ROPE));
      knot.setColorAt(i * 2 + n, color.setHex(n ? KNOT : IRON));
    }
  });
  group.add(strand, knot);
  const loose = ropes.map(() => ({ x: 0, z: 0, vx: 0, vz: 0 }));

  const setKnot = (i, x, y, z) => knot.setMatrixAt(i, matrix.makeTranslation(x, y, z));

  return (dt, now, f, motion) => {
    ropes.forEach((rope, i) => {
      const s = loose[i];
      const { x, y, z, length } = rope;
      const held = f.swing.kind === 'rope' && f.swing.bar === rope;
      if (held) {
        const hx = motion.x;
        const hy = motion.y + SWING.hang;
        const hz = motion.z;
        const rest = Math.max(0.6, length - f.swing.length);
        span(strand, i * 2, x, y, z, hx, hy, hz);
        const lagX = (motion.x - x) * 0.12;
        const lagZ = (motion.z - z) * 0.12;
        span(strand, i * 2 + 1, hx, hy, hz, hx - lagX, hy - rest, hz - lagZ);
        setKnot(i * 2 + 1, hx - lagX, hy - rest, hz - lagZ);
        s.vx = f.body.vx * 0.6;
        s.vz = f.body.vz * 0.6;
        s.x = ((hx - x) / Math.max(1, y - hy)) * length;
        s.z = ((hz - z) / Math.max(1, y - hy)) * length;
      } else {
        const pull = 30 / length;
        s.vx += (-s.x * pull - s.vx * 0.5) * dt;
        s.vz += (-s.z * pull - s.vz * 0.5) * dt;
        s.x = Math.max(-length, Math.min(length, s.x + s.vx * dt));
        s.z = Math.max(-length, Math.min(length, s.z + s.vz * dt));
        const ex = s.x * 0.8 + Math.sin(now * 1.1 + i * 2) * 0.12;
        const ez = s.z * 0.8 + Math.cos(now * 0.9 + i) * 0.12;
        const ey = -Math.sqrt(Math.max(1, length * length - ex * ex - ez * ez));
        span(strand, i * 2, x, y, z, x + ex * 0.5, y + ey * 0.5, z + ez * 0.5);
        span(strand, i * 2 + 1, x + ex * 0.5, y + ey * 0.5, z + ez * 0.5, x + ex, y + ey, z + ez);
        setKnot(i * 2 + 1, x + ex, y + ey, z + ez);
      }
      setKnot(i * 2, x, y, z);
    });
    strand.instanceMatrix.needsUpdate = true;
    knot.instanceMatrix.needsUpdate = true;
  };
}

export function createPerchView({ bars, ropes }) {
  const root = new Group();
  drawBars(bars, root);
  const moveRopes = createRopes(ropes, root);
  return {
    root,
    update: moveRopes,
    dispose: () => root.traverse((node) => {
      node.geometry?.dispose();
      node.material?.dispose();
    }),
  };
}
