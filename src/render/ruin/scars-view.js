// Holes, cracks and scorch marks. They stay for the whole match; only the oldest make room when there are too many.
import { Color, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { inked } from '../ink/shared.js';
import { crack, crater, scorch } from './scar-shapes.js';

const SETS = { crater: [[11, 12, 13], 130, crater], crack: [[21, 22], 60, crack], scorch: [[31, 32], 50, scorch] };
const FORWARD = new Vector3(0, 0, 1);
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const quat = new Quaternion();
const roll = new Quaternion();
const facing = new Vector3();
const color = new Color();

export function createScarsView(root) {
  const material = inked(new MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2,
    polygonOffsetUnits: -4 }));
  const sets = Object.fromEntries(Object.entries(SETS).map(([kind, [seeds, most, make]]) => [kind, seeds.map((seed) => {
    const mesh = new InstancedMesh(make(seed), material, most);
    mesh.count = 0;
    mesh.setColorAt(0, color.setHex(0xffffff)); // so that the first mark does not call for a different material
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    root.add(mesh);
    return { mesh, most, next: 0, items: [] };
  })]));

  function draw(set, i, shown = true) {
    const item = set.items[i];
    quat.setFromUnitVectors(FORWARD, facing.set(item.nx, item.ny, item.nz));
    quat.multiply(roll.setFromAxisAngle(FORWARD, item.roll));
    size.set(item.size, item.size, shown ? 1 : 0).multiplyScalar(shown ? 1 : 0);
    set.mesh.setMatrixAt(i, matrix.compose(pos.set(item.x, item.y, item.z), quat, size));
    set.mesh.setColorAt(i, color.setHex(item.hex));
    set.mesh.instanceMatrix.needsUpdate = true;
    set.mesh.instanceColor.needsUpdate = true;
  }

  const view = {
    /** `group` is the building it belongs to, or -1. Returns the mark, which may grow if it is hit again. */
    add(kind, { x, y, z, nx = 0, ny = 0, nz = 0, size: wide, roll: turn = 0, hex = 0xffffff, group = -1 }) {
      const choice = sets[kind];
      const set = choice[Math.abs(Math.round(x * 3 + y * 5 + z * 7)) % choice.length];
      const i = set.next;
      set.next = (set.next + 1) % set.most;
      set.items[i] = { x, y, z, nx, ny, nz, size: wide, roll: turn, hex, group };
      set.mesh.count = Math.max(set.mesh.count, i + 1);
      draw(set, i);
    },
    /** Makes a hole close to this point bigger instead of adding another. Returns false when there is none. */
    grow(x, y, z, wide, most) {
      for (const set of sets.crater) {
        for (let i = 0; i < set.items.length; i++) {
          const item = set.items[i];
          if (Math.hypot(item.x - x, item.y - y, item.z - z) > item.size * 0.8) continue;
          item.size = Math.min(most, item.size + wide * 0.35);
          draw(set, i);
          return true;
        }
      }
      return false;
    },
    /** Hides or shows everything on one building, for when it thins out in front of the camera. */
    show(group, on) {
      for (const set of Object.values(sets).flat()) {
        set.items.forEach((item, i) => { if (item.group === group) draw(set, i, on); });
      }
    },
    /** Every mark on a building, as { geometry, matrix, hex }. */
    copy(group) {
      const out = [];
      for (const set of Object.values(sets).flat()) {
        set.items.forEach((item, i) => {
          if (item.group !== group) return;
          draw(set, i);
          out.push({ geometry: set.mesh.geometry, matrix: matrix.clone(), hex: item.hex });
        });
      }
      return out;
    },
    /** Everything in a place that is sinking goes down with it. */
    lower(inside, step) {
      for (const set of Object.values(sets).flat()) {
        set.items.forEach((item, i) => {
          if (!inside(item.x, item.z)) return;
          item.y -= step;
          draw(set, i, item.size > 0);
        });
      }
    },
    /** Rubs out every mark inside a box, where there is now a hole instead. */
    rub({ x0, x1, y0, y1, z0, z1 }) {
      for (const set of Object.values(sets).flat()) {
        set.items.forEach((item, i) => {
          if (item.x < x0 || item.x > x1 || item.y < y0 || item.y > y1 || item.z < z0 || item.z > z1) return;
          Object.assign(item, { group: -2, size: 0 });
          draw(set, i, false);
        });
      }
    },
    clear() {
      for (const set of Object.values(sets).flat()) Object.assign(set, { next: 0, items: [] }).mesh.count = 0;
    },
  };
  return view;
}
