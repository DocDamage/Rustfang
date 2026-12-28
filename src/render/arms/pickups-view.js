// Things to collect: each floats and turns over a painted disc, with a tall thin marker that shows from far away.
import {
  AdditiveBlending, CylinderGeometry, DoubleSide, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, RingGeometry,
  Vector3, Color,
} from 'three';
import { WEAPON_IDS, WEAPONS } from '../../config/weapons.js';
import { WORLD_REACH } from '../../config/look.js';
import { weaponMeshes } from './shots-view.js';

const INITIAL = 32;
const HEALTH = 0x9fe05a;
const UP = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const quat = new Quaternion();
const color = new Color();

function plain(root, geometry, material) {
  const mesh = new InstancedMesh(geometry, material, INITIAL);
  mesh.frustumCulled = false;
  mesh.setColorAt(0, color.setHex(0xffffff));
  root.add(mesh);
  return mesh;
}

export function createPickupsView(root, material, skins) {
  const kinds = new Map([...WEAPON_IDS, 'health'].map((id) => [id, weaponMeshes(id, material, INITIAL, skins)]));
  for (const meshes of kinds.values()) root.add(...meshes);
  const discShape = new RingGeometry(1.15, 1.5, 28);
  discShape.rotateX(-Math.PI / 2);
  let disc = plain(root, discShape, new MeshBasicMaterial({ side: DoubleSide }));
  const beamShape = new CylinderGeometry(0.22, 0.5, 1, 12, 1, true);
  beamShape.translate(0, 0.5, 0);
  let beam = plain(root, beamShape, new MeshBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false,
    side: DoubleSide, blending: AdditiveBlending }));

  // Grow once on entering a larger map. Any weapon can return at a different spot.
  function reserve(count) {
    if (count <= disc.instanceMatrix.count) return;
    const grow = old => {
      const next = new InstancedMesh(old.geometry, old.material, count);
      next.frustumCulled = false;
      next.castShadow = old.castShadow;
      if (old.instanceColor) next.setColorAt(0, color);
      root.remove(old);
      old.dispose();
      root.add(next);
      return next;
    };
    disc = grow(disc);
    beam = grow(beam);
    for (const [id, meshes] of kinds) kinds.set(id, meshes.map(grow));
  }

  return {
    /** `eye` is where the camera is: markers right in front of it are left out. */
    update(pickups, now, time, eye, otherEye, compact=false) {
      reserve(pickups.length);
      for (const meshes of kinds.values()) for (const mesh of meshes) mesh.count = 0;
      let n = 0;
      pickups.forEach((p, i) => {
        const first = Math.hypot(p.x - eye.x, p.z - eye.z);
        const far = otherEye ? Math.min(first, Math.hypot(p.x - otherEye.x, p.z - otherEye.z)) : first;
        if (far > WORLD_REACH) return;
        const hue = color.setHex(p.health ? HEALTH : WEAPONS[p.id].color);
        disc.setColorAt(n, hue);
        beam.setColorAt(n, hue);
        const ready = p.wait <= 0;
        quat.identity();
        // While it is away the ring closes up; it opens again as the pickup comes back.
        const open = ready ? 1 : 0.35;
        disc.setMatrixAt(n, matrix.compose(pos.set(p.x, p.y + 0.06, p.z), quat, size.set(open, 1, open)));
        const wide = Math.min(1, Math.max(0, (far - 14) / 12));
        const tall = ready ? (p.health ? 15 : 8) : 0;
        beam.setMatrixAt(n, matrix.compose(pos, quat, size.set(wide, tall * wide, wide)));
        n += 1;
        if (!ready || (compact && far > 80)) return;
        const pop = Math.min(1, Math.max(0.05, (time - p.back) * 4));
        quat.setFromAxisAngle(UP, now * 1.7 + i);
        pos.set(p.x, p.y + 1.7 + Math.sin(now * 2.4 + i) * 0.16, p.z);
        matrix.compose(pos, quat, size.setScalar((p.health ? 1.35 : 1.7) * pop));
        for (const mesh of kinds.get(p.health ? 'health' : p.id)) mesh.setMatrixAt(mesh.count++, matrix);
      });
      for (const mesh of [disc, beam]) {
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
      for (const meshes of kinds.values()) for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
