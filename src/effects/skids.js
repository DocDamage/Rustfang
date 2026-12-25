// Tyre marks: a ring of flat quads that overwrites its oldest pieces.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshBasicMaterial } from 'three';
import { EFFECTS } from '../config/effects.js';

const HALF_WIDTH = 0.17;
const MIN_STEP = 0.35;

export function createSkids(scene) {
  const count = EFFECTS.skidPieces;
  const data = new Float32Array(count * 18);
  const attribute = new BufferAttribute(data, 3);
  attribute.setUsage(DynamicDrawUsage);
  const geo = new BufferGeometry();
  geo.setAttribute('position', attribute);
  const mesh = new Mesh(geo, new MeshBasicMaterial({
    color: EFFECTS.skid, transparent: true, opacity: 0.55, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  let next = 0;

  function piece(ax, ay, az, bx, by, bz) {
    const dx = bx - ax;
    const dz = bz - az;
    const size = Math.hypot(dx, dz) || 1;
    const sx = (-dz / size) * HALF_WIDTH;
    const sz = (dx / size) * HALF_WIDTH;
    const corners = [
      ax + sx, ay, az + sz, bx + sx, by, bz + sz, bx - sx, by, bz - sz,
      ax + sx, ay, az + sz, bx - sx, by, bz - sz, ax - sx, ay, az - sz,
    ];
    data.set(corners, next * 18);
    next = (next + 1) % count;
    attribute.needsUpdate = true;
  }

  return {
    /** Wipes the marks off ground that is about to go. */
    wipe(inside) {
      for (let i = 0; i < data.length; i += 18) if (inside(data[i], data[i + 2])) data.fill(0, i, i + 18);
      attribute.needsUpdate = true;
    },
    /** Extends one tyre's trail. `trail` keeps the last point; `on` false lifts the tyre. */
    extend(trail, on, x, y, z) {
      if (!on) {
        trail.on = false;
        return;
      }
      const gap = trail.on ? Math.hypot(x - trail.x, z - trail.z) : 0;
      if (trail.on && gap < MIN_STEP) return;
      if (trail.on && gap < 6) piece(trail.x, trail.y, trail.z, x, y + 0.03, z);
      trail.on = true;
      trail.x = x;
      trail.y = y + 0.03;
      trail.z = z;
    },
  };
}
