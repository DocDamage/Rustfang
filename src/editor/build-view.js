// What only the editor shows: the grid, the start flag, the cursor and a glow on the picked piece.
import {
  BufferGeometry, CylinderGeometry, DoubleSide, GridHelper, Group, Line, LineBasicMaterial, Mesh, MeshBasicMaterial,
  PlaneGeometry, RingGeometry, Vector3,
} from 'three';
import { ARENA } from '../config/arena.js';
import { ARENA_LOOK as HUE } from '../config/arena-look.js';

function ringMesh(inner, outer, color) {
  const mesh = new Mesh(new RingGeometry(inner, outer, 48), new MeshBasicMaterial({ color, side: DoubleSide,
    transparent: true, opacity: 0.9, depthTest: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 5;
  return mesh;
}

/** A pointer lying on the ground, facing +z. */
function pointer(color) {
  const mesh = new Mesh(new CylinderGeometry(0, 1, 1.6, 3), new MeshBasicMaterial({ color, depthTest: false }));
  mesh.rotation.x = Math.PI / 2;
  mesh.scale.z = 0.08;
  mesh.renderOrder = 6;
  return mesh;
}

function flag() {
  const group = new Group();
  const pole = new Mesh(new CylinderGeometry(0.12, 0.12, 7, 6), new MeshBasicMaterial({ color: HUE.dark }));
  pole.position.y = 3.5;
  const cloth = new Mesh(new PlaneGeometry(3, 1.8), new MeshBasicMaterial({ color: HUE.pad, side: DoubleSide }));
  cloth.position.set(1.5, 6, 0);
  const nose = pointer(HUE.pad);
  nose.position.set(0, 0.2, 3);
  group.add(pole, cloth, nose, ringMesh(1.8, 2.2, HUE.pad));
  return group;
}

export function createBuildView(scene) {
  const root = new Group();
  const grid = new GridHelper(ARENA.reach * 2, ARENA.reach / 5, HUE.pale, HUE.pale);
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  grid.position.y = 0.05;
  const start = flag();
  const cursor = ringMesh(0.7, 1, HUE.ghost);
  const base = new Group();
  const circle = ringMesh(0.96, 1, HUE.picked);
  const nose = pointer(HUE.picked);
  base.add(circle, nose);
  const drop = new Line(new BufferGeometry().setFromPoints([new Vector3(), new Vector3(0, 1, 0)]),
    new LineBasicMaterial({ color: HUE.picked, depthTest: false }));
  const glow = new Mesh(undefined, new MeshBasicMaterial({ color: HUE.picked, transparent: true, opacity: 0.32,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 }));
  root.add(grid, start, cursor, base, drop, glow);
  root.visible = false;
  scene.add(root);

  /** Radius of the ring round a piece. */
  function sizeOf({ blocks, curves, piece }) {
    let size = Math.max(2.4, (piece.w ?? 0) / 2);
    for (const b of blocks) {
      size = Math.max(size, Math.hypot(b.x - piece.x, b.z - piece.z) + Math.hypot(b.hx, b.hz) * 0.8);
    }
    for (const c of curves) size = Math.max(size, (c.maxX - c.minX) / 2);
    return size;
  }

  return {
    show(on) {
      root.visible = on;
    },
    /** `thing` is the picked piece or start flag, and `part` and `mesh` belong to a picked piece. */
    update(layout, thing, part, mesh, spot) {
      const [x, z, r] = layout.spawn;
      start.position.set(x, 0.1, z);
      start.rotation.y = (r * Math.PI) / 180;
      cursor.visible = Boolean(spot);
      if (spot) cursor.position.set(spot.x, spot.y + 0.15, spot.z);
      base.visible = Boolean(thing);
      drop.visible = Boolean(thing) && thing.y > 0.3;
      glow.visible = Boolean(mesh);
      if (!thing) return;
      const size = part ? sizeOf(part) : 3;
      base.position.set(thing.x, thing.y + 0.2, thing.z);
      base.rotation.y = (thing.r * Math.PI) / 180;
      circle.scale.setScalar(size);
      nose.position.z = size + 1;
      drop.position.set(thing.x, 0, thing.z);
      drop.scale.y = Math.max(0.01, thing.y);
      if (mesh) glow.geometry = mesh.geometry;
    },
  };
}
