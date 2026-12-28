// Draws shared, instanced civilian parts with two joints per limb.
import { Color, Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { buildPieces } from '../shapes.js';
import { lookFor, PEOPLE_COLORS, PEOPLE_MODELS } from './people-models.js';

const HIP = 0.89;
const NECK = 0.61;
const SHOULDER = 0.294;
const ONE = new Vector3(1, 1, 1);

/** `limit` is how many people may be drawn at once. */
export function createFigures(root, material, skins) {
  const meshes = {};
  for (const [name, { count, pieces }] of Object.entries(PEOPLE_MODELS)) {
    const mesh = new InstancedMesh(buildPieces(pieces, PEOPLE_COLORS, skins.layerOf), material, count);
    mesh.setColorAt(0, new Color(0xffffff));
    Object.assign(mesh, { name: 'Civilian ' + name, count: 0, castShadow: true, frustumCulled: false });
    meshes[name] = mesh;
    root.add(mesh);
  }
  const looks = new Map();
  const base = new Matrix4();
  const hips = new Matrix4();
  const upper = new Matrix4();
  const lower = new Matrix4();
  const part = new Matrix4();
  const quat = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const pos = new Vector3();
  const size = new Vector3();
  const tint = new Color();

  function look(id) {
    if (!looks.has(id)) {
      const { skin, top, legs, ...rest } = lookFor(id);
      looks.set(id, { ...rest, skin: new Color(skin), top: new Color(top), legs: new Color(legs) });
    }
    return looks.get(id);
  }

  function joint(matrix, parent, x, y, z, pitch = 0, roll = 0) {
    matrix.compose(pos.set(x, y, z), quat.setFromEuler(euler.set(pitch, 0, roll)), ONE).premultiply(parent);
  }

  function put(name, color, matrix) {
    const mesh = meshes[name];
    if (mesh.count >= mesh.instanceMatrix.count) return;
    mesh.setMatrixAt(mesh.count, matrix);
    mesh.setColorAt(mesh.count, color);
    mesh.count += 1;
  }

  function draw(id, pose, coat, coatMix = 1) {
    const paint = (color) => coat ? tint.copy(color).lerp(coat, coatMix) : color;
    const { skin, top, legs, head, body, extra, back, tall, wide } = look(id);
    hips.makeScale(tall * wide, tall, tall).premultiply(base);
    for (const side of [-1, 1]) {
      const left = side > 0;
      const swing = left ? pose.legL : pose.legR;
      const bend = left ? pose.kneeL : pose.kneeR;
      joint(upper, hips, side * 0.111, HIP, 0, -swing, side * pose.apart);
      joint(lower, upper, 0, -0.448, 0, bend);
      put('leg', paint(legs), upper);
      put('shin', paint(legs), lower);
    }
    joint(part, hips, 0, HIP, 0, pose.lean);
    hips.copy(part);
    put(body, paint(top), hips);
    if (back && !coat) put(extra, legs, hips);
    joint(part, hips, 0, NECK, 0, pose.nod);
    put('neck', paint(skin), part);
    joint(part, hips, 0, NECK + 0.052, 0, pose.nod);
    put(head, paint(skin), part);
    for (const side of [-1, 1]) {
      const swing = side > 0 ? pose.armL : pose.armR;
      joint(upper, hips, side * SHOULDER, 0.524, 0, -swing, side * pose.out);
      joint(lower, upper, 0, -0.281, 0, -pose.elbow);
      put('arm', paint(top), upper);
      put('sleeve', paint(top), lower);
      joint(part, lower, 0, -0.249, 0);
      put('hand', paint(skin), part);
      if (extra && !back && side < 0 && !coat) put(extra, legs, part);
    }
  }

  return {
    begin() {
      for (const mesh of Object.values(meshes)) mesh.count = 0;
    },
    /** Standing at a point. Pitch and roll turn them about the middle of their body. */
    at(id, x, y, z, yaw, pitch, roll, pose, coat, scale = 1) {
      base.compose(pos.set(x, y + HIP, z), quat.setFromEuler(euler.set(pitch, yaw, roll)), size.setScalar(scale));
      base.multiply(part.makeTranslation(0, -HIP, 0));
      draw(id, pose, coat);
    },
    /** With their middle where the matrix says, for people holding on to something that moves. */
    on(id, matrix, pose, coat, scale = 1, coatMix = 1) {
      base.copy(matrix).multiply(part.makeScale(scale, scale, scale)).multiply(hips.makeTranslation(0, -HIP, 0));
      draw(id, pose, coat, coatMix);
    },
    end() {
      for (const mesh of Object.values(meshes)) {
        if (!mesh.count) continue;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}
