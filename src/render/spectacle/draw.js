// Draws the big things supers, ultimates and finishers bring with them. Every model is built once and instanced; each
// frame says where they all are.
import { InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { buildPieces } from '../shapes.js';

const UP = new Vector3(0, 1, 0);
const FORWARD = new Vector3(0, 0, 1);
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const way = new Vector3();
const quat = new Quaternion();
const turn = new Quaternion();

/** Splits a model into its painted and its glowing half. */
export function modelMeshes(pieces, palette, material, bright, count, skins) {
  return [[false, material], [true, bright]].flatMap(([glow, look]) => {
    const geometry = buildPieces(pieces.filter((p) => Boolean(p.glow) === glow), palette, skins.layerOf);
    if (!geometry) return [];
    const mesh = new InstancedMesh(geometry, look, count);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.castShadow = !glow;
    return [mesh];
  });
}

/** `models` maps a name to { pieces, count }. Each is only built when it is first drawn or warmed up. */
export function createDrawer(root, models, palette, material, skins) {
  const bright = new MeshBasicMaterial({ vertexColors: true });
  const kinds = new Map();

  function meshesOf(name) {
    if (kinds.has(name)) return kinds.get(name);
    const { pieces, count } = models[name];
    const meshes = modelMeshes(pieces.flat(6), palette, material, bright, count, skins);
    kinds.set(name, meshes);
    root.add(...meshes);
    return meshes;
  }

  const drawer = {
    names: Object.keys(models),
    warm: (name) => { meshesOf(name); },
    begin() {
      for (const meshes of kinds.values()) for (const mesh of meshes) mesh.count = 0;
    },
    put(name, m) {
      for (const mesh of meshesOf(name)) if (mesh.count < models[name].count) mesh.setMatrixAt(mesh.count++, m);
    },
    /** Upright, turned by `yaw`, then pitched and rolled about its own axes. */
    at(name, x, y, z, yaw = 0, scale = 1, pitch = 0, roll = 0) {
      quat.setFromAxisAngle(UP, yaw);
      if (pitch) quat.multiply(turn.setFromAxisAngle(way.set(1, 0, 0), pitch));
      if (roll) quat.multiply(turn.setFromAxisAngle(FORWARD, roll));
      drawer.put(name, matrix.compose(pos.set(x, y, z), quat, size.setScalar(scale)));
    },
    /** Stretched between two points. The model runs along z from 0 to 1. */
    between(name, ax, ay, az, bx, by, bz, wide = 1) {
      way.set(bx - ax, by - ay, bz - az);
      const long = way.length() || 0.001;
      quat.setFromUnitVectors(FORWARD, way.divideScalar(long));
      drawer.put(name, matrix.compose(pos.set(ax, ay, az), quat, size.set(wide, wide, long)));
    },
    end() {
      for (const meshes of kinds.values()) for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    },
  };
  return drawer;
}
