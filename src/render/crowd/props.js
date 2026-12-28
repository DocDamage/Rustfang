// Draws everything in the hands of the people nearby.
import { Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { buildPieces } from '../shapes.js';
import { HEAD_BONE, fit } from './folk-pose.js';
import { BODY, HEAD } from './pose.js';
import { GEAR_1, GEAR_1_COLORS } from './prop-models-acts-1.js';
import { GEAR_2, GEAR_2_COLORS } from './prop-models-acts-2.js';
import { DAYS } from './prop-models-days.js';
import { DUTY, HOME } from './prop-models-duty.js';
import { NIGHT } from './prop-models-night.js';
import { HELD, POLES, PROP_COLORS } from './prop-models.js';
import { LARGE } from './prop-models-large.js';

export const PROPS = { ...POLES, ...HELD, ...LARGE, ...NIGHT, ...DAYS, ...DUTY, ...HOME, ...GEAR_1,
  ...GEAR_2 };
const COLORS = { ...PROP_COLORS, ...GEAR_1_COLORS, ...GEAR_2_COLORS };
const MOST = 24; // of a kind, at once
const STRETCH = { line: 1, cord: 1, tape: 1, lead: 1, trickle: 1,
  'sol-bellows': 1, 'fog-cord': 1, 'rites-cord': 1 }; // as long as from one end to the other
const UP = new Vector3(0, 1, 0);

export function createProps(root, material, skins) {
  const meshes = {};
  const own = new Matrix4();
  const spin = new Quaternion();
  const quat = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const from = new Vector3();
  const to = new Vector3();
  const size = new Vector3();

  /** Built the first time somebody turns up with one. */
  function meshOf(name) {
    if (meshes[name]) return meshes[name];
    const mesh = new InstancedMesh(buildPieces(PROPS[name].flat(3), COLORS, skins.layerOf), material, MOST);
    Object.assign(mesh, { count: 0, visible: false, frustumCulled: false, name: `prop-${name}` });
    root.add(mesh);
    meshes[name] = mesh;
    return mesh;
  }

  /** Where `tool` is, in the space of whoever has it. */
  function place(tool, rest, palms, grown) {
    const scale = rest.size * tool.size * grown;
    size.setScalar(scale);
    if (tool.by === BODY) fit(rest, tool.x, tool.y, tool.z, from);
    else if (tool.by === HEAD) {
      const [x, y, z] = rest.joints[HEAD_BONE];
      from.set(x + tool.x * rest.size, y + tool.y * rest.size, z + tool.z * rest.size);
    }
    else {
      const { x, y, z } = palms[tool.by];
      from.set(x + tool.x * rest.size, y + tool.y * rest.size, z + tool.z * rest.size);
    }
    if (tool.aimed) {
      fit(rest, tool.tx, tool.ty, tool.tz, to).sub(from);
      const long = to.length();
      if (STRETCH[tool.name]) size.y = long * grown;
      quat.setFromUnitVectors(UP, to.divideScalar(long || 1)).multiply(spin.setFromAxisAngle(UP, tool.ry));
    } else {
      quat.setFromEuler(euler.set(tool.rx, tool.ry, tool.rz));
      if (tool.about) quat.multiply(spin.setFromAxisAngle(UP, tool.about));
    }
    return own.compose(from, quat, size);
  }

  return {
    begin() {
      for (const mesh of Object.values(meshes)) mesh.count = 0;
    },
    /** `had` is what they had a moment ago, for growing into view whatever is new. */
    put(pose, rest, palms, head, base, had, grown) {
      for (let i = 0; i < pose.count; i++) {
        const tool = pose.tools[i];
        const mesh = meshOf(tool.name);
        if (mesh.count >= MOST) continue;
        place(tool, rest, palms, had.has(tool.name) ? 1 : grown);
        if (tool.by === HEAD) own.premultiply(head);
        own.premultiply(base);
        mesh.setMatrixAt(mesh.count, own);
        mesh.count += 1;
      }
    },
    end() {
      for (const mesh of Object.values(meshes)) {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = mesh.visible;
      }
    },
  };
}
