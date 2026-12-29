// Missiles, bombs and mines, drawn from the simulation's pool with one call for each kind of weapon.
import { InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import {finishGear} from '../../drivers/crests.js';
import { ARMS, WEAPON_IDS } from '../../config/weapons.js';
import { lerp } from '../../core/maths.js';
import { buildPieces } from '../shapes.js';
import { ARMS_COLORS, ARMS_MODELS } from './arms-models.js';

const FORWARD = new Vector3(0, 0, 1);
const UP = new Vector3(0, 1, 0);
const SCALE = { homing: 1.15, fire: 1.2, power: 1.35, ricochet: 1.25, mine: 1.3, napalm: 1.2 };
const matrix = new Matrix4();
const pos = new Vector3();
const way = new Vector3();
const size = new Vector3();
const quat = new Quaternion();
const spin = new Quaternion();
const axis = new Vector3();

/** Splits a model into its painted and its glowing half. */
export function weaponMeshes(id, material, count, skins) {
  const pieces = ARMS_MODELS[id].flat(5);
  return [[false, material], [true, new MeshBasicMaterial({ vertexColors: true })]].flatMap(([glow, look]) => {
    const geometry = buildPieces(pieces.filter((p) => Boolean(p.glow) === glow), ARMS_COLORS, skins.layerOf);
    if (!geometry) return [];
    const mesh = new InstancedMesh(geometry, look, count);
    if(!glow)finishGear(mesh);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.castShadow = !glow;
    return [mesh];
  });
}

export function createShotsView(root, material, skins) {
  const kinds = new Map(WEAPON_IDS.filter((id) => id !== 'lightning').map((id) => (
    [id, weaponMeshes(id, material, ARMS.shots, skins)])));
  for (const meshes of kinds.values()) root.add(...meshes);

  return {
    update(shots, alpha, now) {
      for (const meshes of kinds.values()) for (const mesh of meshes) mesh.count = 0;
      shots.forEach((s, i) => {
        if (s.life <= 0) return;
        const meshes = kinds.get(s.id);
        pos.set(lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha), lerp(s.pz, s.z, alpha));
        if (s.stuck) quat.setFromAxisAngle(UP, i);
        else if (s.gear.gravity) {
          axis.set(s.vz, 0, -s.vx).normalize();
          quat.setFromAxisAngle(axis, s.age * 13);
        } else {
          quat.setFromUnitVectors(FORWARD, way.set(s.vx, s.vy, s.vz).normalize());
          quat.multiply(spin.setFromAxisAngle(FORWARD, s.age * 9));
        }
        // An armed mine swells with every blink of its light.
        const beat = s.id === 'mine' && s.stuck ? 1 + Math.max(0, Math.sin(now * 9 + i)) * 0.14 : 1;
        matrix.compose(pos, quat, size.setScalar(SCALE[s.id] * beat));
        for (const mesh of meshes) mesh.setMatrixAt(mesh.count++, matrix);
      });
      for (const meshes of kinds.values()) for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
