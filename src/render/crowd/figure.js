// Puts one person together out of instanced pieces, in whatever position they find themselves.
import { Color, Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { buildPieces } from '../shapes.js';
import { lookFor, PEOPLE_COLORS, PEOPLE_MODELS } from './people-models.js';

const HIP = 0.89;
const NECK = 0.64;
const SHOULDER = [0.3, 0.55];
const ONE = new Vector3(1, 1, 1);

/** Angles in radians. Arms and legs swing forward about their joints; `out` lifts both arms to the side. */
export const createPose = () => ({ armL: 0, armR: 0, legL: 0, legR: 0, out: 0, apart: 0, lean: 0, nod: 0 });

/** `limit` is how many people may be drawn at once. */
export function createFigures(root, material, skins) {
  const meshes = {};
  for (const [name, { count, pieces }] of Object.entries(PEOPLE_MODELS)) {
    const mesh = new InstancedMesh(buildPieces(pieces.flat(3), PEOPLE_COLORS, skins.layerOf), material, count);
    mesh.setColorAt(0, new Color(0xffffff)); // makes room for the colours before the shader is built
    Object.assign(mesh, { count: 0, castShadow: true, frustumCulled: false });
    meshes[name] = mesh;
    root.add(mesh);
  }
  const looks = new Map();
  const base = new Matrix4();
  const hips = new Matrix4();
  const part = new Matrix4();
  const quat = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const pos = new Vector3();
  const size = new Vector3();

  function look(id) {
    if (!looks.has(id)) {
      const { skin, top, legs, ...rest } = lookFor(id);
      looks.set(id, { ...rest, skin: new Color(skin), top: new Color(top), legs: new Color(legs) });
    }
    return looks.get(id);
  }

  function put(name, color, x, y, z, rx, rz) {
    const mesh = meshes[name];
    if (mesh.count >= mesh.instanceMatrix.count) return;
    part.compose(pos.set(x, y, z), quat.setFromEuler(euler.set(rx, 0, rz)), ONE).premultiply(hips);
    mesh.setMatrixAt(mesh.count, part);
    mesh.setColorAt(mesh.count, color);
    mesh.count += 1;
  }

  /** `base` has its origin at their feet. `coat` paints all of them one colour, for anybody who has been battered. */
  function draw(id, pose, coat) {
    const { skin, top, legs, head, body, bag, tall } = look(id);
    const paint = (own) => coat ?? own;
    hips.makeScale(tall, tall, tall).premultiply(base);
    put('leg', paint(legs), 0.11, HIP, 0, -pose.legL, pose.apart);
    put('leg', paint(legs), -0.11, HIP, 0, -pose.legR, -pose.apart);
    part.compose(pos.set(0, HIP, 0), quat.setFromEuler(euler.set(pose.lean, 0, 0)), ONE);
    hips.multiply(part);
    put(body, paint(top), 0, 0, 0, 0, 0);
    put(head, paint(skin), 0, NECK, 0, pose.nod, 0);
    for (const [side, swing] of [[1, pose.armL], [-1, pose.armR]]) {
      put('arm', paint(top), side * SHOULDER[0], SHOULDER[1], 0, -swing, side * pose.out);
      put('hand', paint(skin), side * SHOULDER[0], SHOULDER[1], 0, -swing, side * pose.out);
    }
    if (bag && !coat) put('bag', paint(legs), -SHOULDER[0], SHOULDER[1], 0, -pose.armR, -pose.out);
  }

  return {
    begin() {
      for (const mesh of Object.values(meshes)) mesh.count = 0;
    },
    /** Standing at a point. `pitch` and `roll` turn them about the middle of their body. */
    at(id, x, y, z, yaw, pitch, roll, pose, coat, scale = 1) {
      base.compose(pos.set(x, y + 0.9, z), quat.setFromEuler(euler.set(pitch, yaw, roll)), size.setScalar(scale));
      base.multiply(part.makeTranslation(0, -0.9, 0));
      draw(id, pose, coat);
    },
    /** With their middle where `matrix` says, for people holding on to something that moves. */
    on(id, matrix, pose, coat, scale = 1) {
      base.copy(matrix).multiply(part.makeScale(scale, scale, scale)).multiply(hips.makeTranslation(0, -0.9, 0));
      draw(id, pose, coat);
    },
    end() {
      for (const mesh of Object.values(meshes)) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}
