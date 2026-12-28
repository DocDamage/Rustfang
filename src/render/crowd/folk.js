// The people drawn on the pedestrian sheets, up to a whole street of them in two draws: near ones in full, and the
// rest with a quarter of the triangles.
import { InstancedBufferAttribute, DataTexture, Euler, FloatType, Matrix4, Mesh, NearestFilter, Quaternion, RGBAFormat, Vector3 } from 'three';
import { crowdGeometry, sharedPoints } from './folk-layout.js';
import { createFolkMaterials } from './folk-material.js';
import { BONES, HEAD_BONE, bendBones, restOf, supportPose, writeBones } from './folk-pose.js';
import { createFolkStore } from './folk-store.js';
import { createProps } from './props.js';
import { createEquipment } from './folk-equipment.js';

const MOST = 160; // drawn at once
const NEAR = 26; // metres
const HANDS = 55; // and how near they have to be for anybody to see what is in their hands
const CHANGE = 0.32; // seconds from one thing they do to the next
const ROW = BONES * 3 * 4;
const MIDDLE = 0.9; // what they turn about when thrown

/**
 * `names` says who is about today; anybody's number picks one of them. `props` draws what they carry: a material and
 * the skins it is cut from.
 */
export function createFolk(root, names, batter, ink, props, half = false) {
  const store = createFolkStore(names, half);
  const equipment = createEquipment(root);
  const hands = props && createProps(root, props.material, props.skins);
  const bones = new DataTexture(new Float32Array(ROW * MOST), BONES * 3, MOST, RGBAFormat, FloatType);
  Object.assign(bones, { minFilter: NearestFilter, magFilter: NearestFilter });
  const { material, shadow } = createFolkMaterials(store, bones, batter, ink);
  const points = sharedPoints();
  const meshes = [1, 2].map((skip) => {
    const mesh = new Mesh(crowdGeometry(points, skip, MOST), material);
    Object.assign(mesh, { customDepthMaterial: shadow, castShadow: true, receiveShadow: true, frustumCulled: false,
      visible: false, name: skip === 1 ? 'folk' : 'folk-far' });
    if(ink.faces)for(const name of ['speech','landmarks'])
      mesh.geometry.setAttribute(name,new InstancedBufferAttribute(new Float32Array(MOST*4),4));
    root.add(mesh);
    return mesh;
  });
  const rests = [];
  const moods = new Map(); // how everybody was a moment ago
  const eye = new Vector3();
  const base = new Matrix4();
  const part = new Matrix4();
  const quat = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const pos = new Vector3();
  const size = new Vector3();
  const palms = [new Vector3(), new Vector3()];
  let drawn = 0;
  let clock = 0;

  /** What `id` was up to last, to carry on from. */
  function moodOf(id, { mode, tools, count }) {
    if (!moods.has(id)) moods.set(id, { last: new Float32Array(BONES * 16), mode, since: -9, seen: -9, now: [],
      had: new Set() });
    const mood = moods.get(id);
    if (clock - mood.seen > 0.4 || clock < mood.seen) Object.assign(mood, { mode, since: -9, now: [] });
    if (mood.mode !== mode) Object.assign(mood, { mode, since: mood.seen, had: new Set(mood.now) });
    mood.now.length = 0;
    for (let i = 0; i < count; i++) mood.now.push(tools[i].name);
    return mood;
  }

  function draw(id, pose, coat) {
    if (drawn >= MOST) return;
    const layer = id % names.length;
    rests[layer] ??= restOf(store.infos[layer]);
    const mood = moodOf(id, pose);
    const k = Math.min(1, (clock - mood.since) / CHANGE);
    const fade = k < 1 ? Math.max(1 - Math.exp(-16 * Math.max(0, clock - mood.seen)), k * k * k) : 1;
    mood.seen = clock;
    const info = store.infos[layer], kind = info.equipment?.kind;
    const bent = bendBones(rests[layer], pose, palms);
    if (kind) supportPose(rests[layer], info, pose);
    writeBones(bones.image.data, drawn * ROW, base, mood.last, fade);
    if (kind && kind !== 'sling') equipment.put(info, base, bent, rests[layer], pose);
    const { elements: e } = base;
    const far = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z);
    if (!kind && hands && pose.count && far < HANDS) {
      hands.put(pose, rests[layer], palms, bent[HEAD_BONE], base, mood.had, k);
    }
    const { geometry } = meshes[far < NEAR ? 0 : 1];
    geometry.attributes.who.setXYZ(geometry.instanceCount, layer, drawn, coat ? 1 : 0);
    geometry.attributes.drape.setXYZ(geometry.instanceCount, info.coat ? info.joints[0][1] : 0,
      info.joints[8][1], info.hem ?? 0);
    if(ink.faces){
      const f=pose.face,i=geometry.instanceCount;
      geometry.attributes.landmarks.setXYZW(i,f.mouth,f.eye,f.x,f.blink);
      geometry.attributes.speech.setXYZW(i,f.open,f.round,f.teeth,f.smile);
    }
    geometry.instanceCount += 1;
    drawn += 1;
  }

  return {
    prepare: store.prepare, store, material,
    get ready() { return store.ready; },
    /** `from` is where the camera is, and `now` the time in seconds. */
    begin(from, now = 0) {
      drawn = 0;
      clock = now;
      hands?.begin();
      equipment.begin();
      if (from) eye.copy(from);
      for (const { geometry } of meshes) geometry.instanceCount = 0;
    },
    /** Standing at a point. `pitch` and `roll` turn them about the middle of their body. */
    at(id, x, y, z, yaw, pitch, roll, pose, coat, scale = 1) {
      base.compose(pos.set(x, y + MIDDLE, z), quat.setFromEuler(euler.set(pitch, yaw, roll)), size.setScalar(scale));
      base.multiply(part.makeTranslation(0, -MIDDLE, 0));
      draw(id, pose, coat);
    },
    /** With their middle where `matrix` says, for people holding on to something that moves. */
    on(id, matrix, pose, coat, scale = 1) {
      base.copy(matrix).multiply(part.makeScale(scale, scale, scale));
      base.multiply(part.makeTranslation(0, -MIDDLE, 0));
      draw(id, pose, coat);
    },
    end() {
      hands?.end();
      bones.needsUpdate = drawn > 0;
      for (const mesh of meshes) {
        mesh.visible = mesh.geometry.instanceCount > 0;
        mesh.geometry.attributes.who.needsUpdate = mesh.visible;
        mesh.geometry.attributes.drape.needsUpdate = mesh.visible;
        if(ink.faces&&mesh.visible){
          mesh.geometry.attributes.landmarks.needsUpdate=true;
          mesh.geometry.attributes.speech.needsUpdate=true;
        }
      }
    },
  };
}
