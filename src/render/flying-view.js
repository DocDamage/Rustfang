// Things in flight between fighters: thrown tyres, and the cable behind a tow hook.
import {
  CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Quaternion, TorusGeometry, Vector3,
} from 'three';
import { lerp } from '../core/maths.js';
import { inked } from './ink/shared.js';

const UP = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const pos = new Vector3();
const way = new Vector3();
const quat = new Quaternion();
const tilt = new Quaternion();
const size = new Vector3();

export function createFlyingView(tyres) {
  const root = new Group();
  const mesh = new InstancedMesh(new TorusGeometry(0.72, 0.34, 9, 18),
    inked(new MeshLambertMaterial({ color: 0x2c2933, flatShading: true })), tyres.length);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  const cable = new Mesh(new CylinderGeometry(0.055, 0.055, 1, 6), inked(new MeshLambertMaterial({ color: 0x3a3740 })));
  cable.matrixAutoUpdate = false;
  cable.frustumCulled = false;
  cable.castShadow = true;
  root.add(mesh, cable);

  return {
    root,
    update(alpha, line) {
      mesh.count = 0;
      tyres.forEach(t => {
        if (t.life <= 0) return;
        const flat = Math.hypot(t.vx, t.vz) || 1;
        quat.setFromAxisAngle(way.set(t.vz / flat, 0, -t.vx / flat), t.spin);
        quat.multiply(tilt.setFromAxisAngle(UP, Math.atan2(t.vz, -t.vx)));
        pos.set(lerp(t.px, t.x, alpha), lerp(t.py, t.y, alpha), lerp(t.pz, t.z, alpha));
        mesh.setMatrixAt(mesh.count++, matrix.compose(pos, quat, size.setScalar(1)));
      });
      if (mesh.count) mesh.instanceMatrix.needsUpdate = true;
      cable.visible = line.on;
      if (!line.on) return;
      way.subVectors(line.to, line.from);
      const long = way.length() || 0.001;
      quat.setFromUnitVectors(UP, way.divideScalar(long));
      pos.addVectors(line.from, line.to).multiplyScalar(0.5);
      cable.matrix.compose(pos, quat, size.set(1, long, 1));
      cable.matrixWorldNeedsUpdate = true;
    },
  };
}
