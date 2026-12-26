// Build joint-sized meshes once. All painted plates share the same ink pass as the cars.
import {
  BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { inked } from '../ink/shared.js';

export const RED = 0xaf2b24, BLACK = 0x261e26, IRON = 0x4c4241, GOLD = 0xe49738, CREAM = 0xffe6b2;
export const LAMP = 0xffec8c, COOL = 0x70fef4, FIRE = 0xff640f;
export const PI = Math.PI, Q = PI / 2;
export function joint(parent, x = 0, y = 0, z = 0) {
  const node = new Group();
  parent.add(node);
  node.position.set(x, y, z);
  return node;
}

export function kit(parent, x, y, z) {
  const node = joint(parent, x, y, z);
  const batches = [[], []];
  function put(shape, color, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    const c = new Color(color);
    const count = g.attributes.position.count;
    const rgb = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) c.toArray(rgb, i * 3);
    g.setAttribute('color', new Float32BufferAttribute(rgb, 3));
    g.deleteAttribute('uv');
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    batches[+(color === LAMP || color === COOL || color === FIRE)].push(g);
  }
  function rod(c, a, b, r, end = r, n = 8) {
    const start = new Vector3(...a);
    const v = new Vector3(...b).sub(start);
    const center = start.addScaledVector(v, 0.5);
    const g = new CylinderGeometry(end, r, v.length(), n);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), v.normalize()));
    put(g, c, ...center);
  }
  return {
    node, rod,
    box: (c, x, y, z, w, h, d, ...rot) => put(new BoxGeometry(w, h, d), c, x, y, z, ...rot),
    ball(c, x, y, z, w, h = w, d = w, rz = 0) {
      put(new SphereGeometry(1, 12, 8).scale(w, h, d), c, x, y, z, 0, 0, rz);
    },
    ring(c, x, y, z, r, wire, ...rot) {
      put(new TorusGeometry(r, wire, 6, 32), c, x, y, z, ...rot);
    },
    drum(c, x, y, z, top, bottom, h, ...rot) {
      put(new CylinderGeometry(top, bottom, h, 24), c, x, y, z, ...rot);
    },
    canopy(x, y, z, r, top, h, n) {
      const step = PI * 2 / n;
      for (let i = 0; i < n; i++) {
        put(new CylinderGeometry(top, r, h, 2, 1, true, i * step, step), i % 2 ? RED : CREAM, x, y, z);
        const a = (i + 0.5) * step;
        const lx = x + Math.sin(a) * r, lz = z + Math.cos(a) * r;
        this.ball(GOLD, lx, y - h / 2, lz, r * 0.113);
        this.ball(LAMP, lx, y - h / 2 - r * 0.04, lz, r * 0.094);
      }
      this.ring(GOLD, x, y - h / 2, z, r, 0.105, Q);
      this.ring(GOLD, x, y + h / 2, z, top, 0.094, Q);
      this.drum(BLACK, x, y, z, top * 0.97, r * 0.97, h * 0.99);
    },
    bake() {
      batches.forEach((batch, lit) => {
        if (!batch.length) return;
        const opts = { vertexColors: true };
        const mat = lit ? new MeshBasicMaterial(opts) : inked(new MeshLambertMaterial(opts), { lift: 0.18 });
        const mesh = new Mesh(mergeGeometries(batch), mat);
        mesh.castShadow = !lit;
        node.add(mesh);
        batch.length = 0;
      });
      return node;
    },
  };
}
