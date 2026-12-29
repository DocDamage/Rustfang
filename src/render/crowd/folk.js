// The people drawn on the pedestrian sheets, up to a whole street of them in two draws: near ones in full, and the
// rest with a quarter of the triangles.
import { InstancedBufferAttribute, DataTexture, Euler, FloatType, Matrix4, Mesh, NearestFilter,
  Quaternion, RGBAFormat, Vector3 } from 'three';
import { reducedMotion } from '../../core/input/accessibility.js';
import { adultPedestrian, springChest, writeTorsoShift } from './folk-spring.js';
import { crowdGeometry, sharedPoints } from './folk-layout.js';
import { createFolkMaterials } from './folk-material.js';
import { BONES, HEAD_BONE, bendBones, restOf, supportPose, writeBones } from './folk-pose.js';
import { createFolkStore } from './folk-store.js';
import { createProps } from './props.js';
import { createEquipment } from './folk-equipment.js';
import { createSculptedFolk, hasStreetSculpt } from '../../sculpted/folk.js';
import { SCULPTED } from '../../sculpted/switch.js';
import { floor117, soles117, plant117 } from './rf117-motion.js';
import { mothTapPose } from './stage/moth-pad.js';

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
  const detailed = SCULPTED.on && (SCULPTED.extras || names.some(hasStreetSculpt));
  const sculpted = detailed && !ink.faces ? createSculptedFolk(root, names, bones, MOST, ink, half) : null;
  const adults = names.map(adultPedestrian);
  let calm;
  const rests = [], nearRests = [];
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
  const shoePoints = new Map();

  /** What `id` was up to last, to carry on from. */
  function moodOf(id, { mode, tools, count }) {
    if (!moods.has(id)) moods.set(id, { last: new Float32Array(BONES * 16), mode, since: -9, seen: -9, now: [],
      had: new Set() });
    const mood = moods.get(id);
    if (clock - mood.seen > 0.4 || clock < mood.seen) Object.assign(mood, { mode, since: -9, now: [], gripAxes: null });
    if (mood.mode !== mode) Object.assign(mood, { mode, since: mood.seen, had: new Set(mood.now) });
    mood.now.length = 0;
    for (let i = 0; i < count; i++) mood.now.push(tools[i].name);
    return mood;
  }

  function draw(id, pose, coat) {
    if (drawn >= MOST) return;
    const layer = id % names.length;
    const { elements: e } = base;
    const far = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z);
    const near = !coat && far < NEAR && sculpted?.rest(layer);
    const info = store.infos[layer], kind = info.equipment?.kind;
    const rest = near ? (nearRests[layer] ??= restOf(near)) : (rests[layer] ??= restOf(info));
    const mood = moodOf(id, pose);
    const k = Math.min(1, (clock - mood.since) / CHANGE);
    const fade = k < 1 ? Math.max(1 - Math.exp(-16 * Math.max(0, clock - mood.seen)), k * k * k) : 1;
    mood.seen = clock;
    const fab = near && near.footBones && pose.fab117;
    if (near?.footBones && /^rf001[bcd]$/.test(names[layer]) && pose.mode === 'work') {
      // Bring the right elbow in front of the jacket when crossing to the radio.
      const [left,right]=pose.hands;
      const call=Math.max(0,Math.min(1,(right.y-.98)/.4));
      pose={...pose,hands:[left,{...right,x:right.x-.022*call,y:right.y-.061*call,
        z:right.z-.037*call,poleZ:-.5+1.68*call}]};
    }
    if (near?.footBones && /^rf005[abcd]$/.test(names[layer]) && (fab || pose.mode === 'work')) {
      // The full-size sack needs clearance beside the knee during the carry.
      pose = { ...pose, sackGrip: fab ? 'carry' : 'lift' };
      if (fab) {
        const [left, right] = pose.hands;
        pose.hands = [left, { ...right, on: true, x: -.44, y: .91, z: .13 }];
      }
    }
    if (near?.footBones && names[layer].startsWith('rf006') && pose.mode === 'work') {
      pose = { ...pose, drillGrip: pose.hands[1].z > .31 ? 'both' : 'left' };
    }
    if (near?.footBones && names[layer].startsWith('rf007') && pose.mode === 'work' && pose.tools[0]?.name === 'rake') {
      // Clear the bib as the rake comes back toward the chest.
      const [upper, lower] = pose.hands;
      const advance = Math.max(0, .42 + .35 * pose.lean - upper.z);
      pose = { ...pose, hands: [
        { ...upper, x: upper.x + .045, z: upper.z + advance, poleZ: .42 },
        { ...lower, z: lower.z + advance * .68, poleZ: .16 },
      ] };
    }
    if (fab && names[layer].startsWith('rf009') && pose.count && pose.tools[0].name === 'hotstick') {
      // Keep the insulated end alongside the shoulder while the hand drives the shaft.
      const tools = pose.tools.slice();
      tools[0] = { ...tools[0], right: 1.02 };
      pose = { ...pose, tools };
    }
    if (near?.footBones && names[layer].startsWith('rf010') && pose.mode === 'work') {
      pose = { ...pose, valveGrip: true };
    }
    if (fab && pose.count && ((names[layer].startsWith('rf007') && pose.tools[0].name === 'rake') ||
        (names[layer].startsWith('rf010') && pose.tools[0].name === 'key'))) {
      // Shoulder carry is aimed from the rake head toward the right palm.
      const tools = pose.tools.slice();
      const t = tools[0];
      tools[0] = { ...t, right: Math.hypot(t.tx-t.x, t.ty-t.y, t.tz-t.z) };
      pose = { ...pose, tools };
    }
    let floorOffset = 0;
    if (fab) {
      pose = { ...pose };
      plant117(pose, rest);
    }
    let bent = bendBones(rest, pose, palms, near && names[layer] === 'rf068a');
    if (names[layer] === 'mu-mothbyte' && far < HANDS) {
      const pad = pose.tools.slice(0,pose.count).find(tool=>tool.name==='moth-pad' && tool.pick);
      if (pad) {
        pose = mothTapPose(pose,rest,bent[4],pad);
        bent = bendBones(rest,pose,palms);
      }
    }
    if (kind) supportPose(rest, info, pose);
    writeBones(bones.image.data, drawn * ROW, base, mood.last, fade);
    if (fab) {
      if (!shoePoints.has(layer)) {
        shoePoints.set(layer,soles117(root.getObjectByName('sculpted-'+names[layer]).geometry));
      }
      // writeBones blends in place. Offset the final palette and held
      // object together, leaving the next frame's blend history unshifted.
      const lift = -floor117(bent, shoePoints.get(layer));
      floorOffset = lift;
      const data = bones.image.data;
      for (let j=drawn*ROW; j<(drawn+1)*ROW; j+=12) {
        data[j+3] += lift*e[4];
        data[j+7] += lift*e[5];
        data[j+11] += lift*e[6];
      }
      base.multiply(part.makeTranslation(0, lift, 0));
    }
    let shift;
    if (adults[layer] && !calm) shift = springChest(mood, bones.image.data, drawn * ROW, rest, clock, kind === 'sling');
    else if (mood.spring) mood.spring = null;
    if (kind && kind !== 'sling') equipment.put(info, base, bent, rest, pose);
    let grips;
    if (!kind && hands && pose.count && far < HANDS) {
      // IK targets are pre-blend. Attach tools to the forearms actually drawn.
      for (let i = 0; i < 2; i++) palms[i].fromArray(rest.arms[i].palm).applyMatrix4(bent[4+2*i]);
      if (near?.footBones && names[layer].startsWith('rf008') && (fab || pose.mode === 'work')) {
        pose = { ...pose, sweepFloor: -floorOffset };
      }
      grips = hands.put(pose, rest, palms, bent[HEAD_BONE], base, mood.had, k, bent[0], bent[4]);
    }
    if (!coat && far < NEAR && !ink.faces && sculpted?.put(layer, drawn, [info.coat ? info.joints[0][1] : 0,
      info.joints[8][1], info.hem ?? 0], far > NEAR / 3, grips, rest, mood, shift, kind === 'sling')) {
      drawn += 1;
      return;
    }
    const { geometry } = meshes[far < NEAR ? 0 : 1];
    writeTorsoShift(geometry, shift, rest, kind === 'sling');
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
    prepare: sculpted ? () => Promise.all([store.prepare(), sculpted.prepare()]) : store.prepare, store, material,
    get ready() { return store.ready; },
    /** `from` is where the camera is, and `now` the time in seconds. */
    begin(from, now = 0, reduced = reducedMotion({})) {
      calm = reduced;
      drawn = 0;
      clock = now;
      hands?.begin();
      equipment.begin();
      sculpted?.begin();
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
      sculpted?.end();
      bones.needsUpdate = drawn > 0;
      for (const mesh of meshes) {
        mesh.visible = mesh.geometry.instanceCount > 0;
        mesh.geometry.attributes.who.needsUpdate = mesh.visible;
        mesh.geometry.attributes.torsoShift.needsUpdate = mesh.visible;
        mesh.geometry.attributes.drape.needsUpdate = mesh.visible;
        if(ink.faces&&mesh.visible){
          mesh.geometry.attributes.landmarks.needsUpdate=true;
          mesh.geometry.attributes.speech.needsUpdate=true;
        }
      }
    },
  };
}
