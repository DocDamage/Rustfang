import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Group, Matrix4, MeshLambertMaterial, Vector3 } from 'three';
import { FOLK } from '../src/config/folk.js';
import { createFolk } from '../src/render/crowd/folk.js';
import { restOf } from '../src/render/crowd/folk-pose.js';
import { decodeFolk } from '../src/render/crowd/folk-store.js';
import { createPose, pole, hand, tool, clearPose } from '../src/render/crowd/pose.js';
import { TAILOR } from '../src/sculpted/folk.js';
import { actWalk, actWork } from '../src/render/crowd/acting.js';
import { realismPilot } from '../src/sculpted/realism.js';

const names = [...TAILOR];
const root = new Group();
const material = new MeshLambertMaterial();
const props = { material, skins: { layerOf: () => 0 } };
const folk = createFolk(root, names, 0, {}, props);
const files = new Set();
globalThis.document = { baseURI: new URL('../', import.meta.url).href };
globalThis.fetch = async url => {
  assert(!files.has(url.href));
  files.add(url.href);
  return new Response(await readFile(url));
};
for (const name of names) {
  assert(FOLK.includes(name));
  const data = await readFile(new URL('../assets/pedestrians/' + name + '.rfp', import.meta.url));
  const { info } = await decodeFolk(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  folk.store.infos.push(info);
}
await Promise.all([folk.prepare(), folk.prepare()]);
assert.equal(files.size, names.length);
const pose = createPose();
const mat = new Matrix4(), actual = new Vector3(), axis = new Vector3(), handle = new Vector3();
const eye = new Vector3(0, 1, 3);
let checks = 0;
function draw(i, time, z = 0, flat = false) {
  folk.begin(eye, time, false);
  folk.at(i, .15, 0, z, .65, flat ? 0 : .05, flat ? 0 : .1, pose);
  folk.end();
}
for (const [i, name] of names.entries()) {
  const mesh = root.getObjectByName('sculpted-' + name);
  assert(mesh, name);
  const { rest, fingers } = mesh.userData;
  assert.equal(fingers.length, 2);
  const rig = restOf(rest);
  const { skinIndex: index, skinWeight: weight, position, torsoShift } = mesh.geometry.attributes;
  const active = new Set();
  for (let j = 0; j < weight.array.length; j += 4) {
    const w = weight.array;
    assert.equal(w[j] + w[j+1] + w[j+2] + w[j+3], 255);
    // Zero-weight thigh IDs must never pull the collar or shirt to the hips.
    if (position.getY(j/4) > rest.joints[0][1] + .16 && index.array[j] === 1 &&
        index.array[j+1] === 0 && index.array[j+2] === 7 && index.array[j+3] === 9) {
      assert.equal(w[j+1], 0, name + ' upper garment pinned to hips');
    }
    for (let k = j; k < j + 4; k++) if (w[k]) {
      const joint=index.array[k];
      if (joint >= 11 && joint < 43 && rest.footBones) {
        const wrist=rest.hands[joint < 27 ? 0 : 1];
        assert(position.getY(j/4) < wrist[1]+.21, name+' hand weight above forearm at vertex '+j/4);
      }
      active.add(joint);
    }
  }
  for (let bone = 11; bone < 43; bone++) assert(active.has(bone), name + ' missing joint ' + bone);
  const shader = { uniforms: {}, vertexShader: '' };
  mesh.customDepthMaterial.onBeforeCompile(shader);
  const body = shader.uniforms.folkBones.value.image.data;
  const joints = shader.uniforms.fingerBones.value.image.data;
  for (let frame = 0; frame < 48; frame++) {
    const both = frame >= 12;
    clearPose(pose, both ? 'sweeping' : 'lighting');
    if (both) pole(pose, 'broom', .6*Math.sin(frame/10), .04, .76, 0, 1.4, .3, 1.15, .78);
    else { hand(pose, 0, .25, 1.22, .395); tool(pose, 'torch', 0); }
    draw(i, frame/60);
    assert(mesh.visible);
    assert(Math.abs(Math.abs(torsoShift.getW(0)) - rest.joints[2][1]) < 1e-5);
    assert.equal(torsoShift.getW(0) < 0, folk.store.infos[i].equipment?.kind === 'sling');
    if (folk.store.infos[i].equipment) continue;
    assert(joints.subarray(0, 32*12).every(Number.isFinite));
    const item = root.getObjectByName(both ? 'prop-broom' : 'prop-torch');
    item.getMatrixAt(0, mat);
    handle.setFromMatrixPosition(mat);
    axis.setFromMatrixColumn(mat, 1).normalize();
    for (let side = 0; side < (both ? 2 : 1); side++) {
      const offset = (4 + side*2)*12;
      mat.set(...body.subarray(offset, offset+12), 0, 0, 0, 1);
      actual.fromArray(rig.arms[side].palm).applyMatrix4(mat).sub(handle);
      assert((both ? actual.cross(axis) : actual).length() < 1e-5, name + ' detached grip');
      checks++;
    }
    if (frame === 47) {
      assert.notDeepEqual(joints.slice(0,12), joints.slice(24,36));
      assert.notDeepEqual(joints.slice(192,204), joints.slice(216,228));
    }
  }
  clearPose(pose);
  draw(i, 1);
  assert.deepEqual(joints.slice(0,12), body.slice(48,60));
  draw(i, 2, -35);
  assert(!mesh.visible && root.getObjectByName('folk-far').visible);
  if (name === realismPilot && /^rf0(0[4-9]|10)/.test(name)) {
    const sack = name.startsWith('rf005');
    const who = FOLK.indexOf(name);
    const palm = side => {
      const off = (4 + side*2)*12;
      mat.set(...body.subarray(off,off+12),0,0,0,1);
      return new Vector3().fromArray(rig.arms[side].palm).applyMatrix4(mat);
    };
    for (let j=0;j<180;j++) {
      const time = 3+j/30, carry=j<90;
      if (carry) actWalk(pose,who,j*.27,1.5,time);
      else actWork(pose,who,time);
      const stick = name.startsWith('rf009');
      const broom = name.startsWith('rf008');
      const valve = name.startsWith('rf010');
      draw(i,time,0,broom || valve);
      if (valve) {
        const item=root.getObjectByName('prop-key');
        assert.equal(item.count,1);
        item.getMatrixAt(0,mat);
        const transform=mat.clone();
        if (carry) {
          handle.setFromMatrixPosition(transform);
          axis.setFromMatrixColumn(transform,1).normalize();
          assert(palm(1).sub(handle).cross(axis).length()<1e-5,name+' key carry '+j);
        } else {
          for(const side of [0,1]) {
            handle.set(side?-.3:.3,1.03,0).applyMatrix4(transform);
            assert(palm(side).distanceTo(handle)<1e-5,name+' crossbar '+j);
          }
          if (j>102) assert(Math.abs(transform.elements[13])<.005,name+' key base '+j);
        }
        checks++;
        continue;
      }
      if (stick || broom || name.startsWith('rf007') || name.startsWith('rf006')) {
        const rake = name.startsWith('rf007');
        const item = root.getObjectByName(stick?'prop-hotstick':broom?'prop-broom':rake?'prop-rake':carry?'prop-cone':'prop-jackhammer');
        assert.equal(item.count,1);
        item.getMatrixAt(0,mat);
        const transform=mat.clone();
        if (broom && j%90 > 12) {
          const e=transform.elements;
          const lowest=e[13]-.005*e[5]-.2*Math.abs(e[1])-.035*Math.abs(e[9]);
          assert(Math.abs(lowest)<.005,name+' bristles at '+lowest+' frame '+j);
        }
        if (stick || broom || rake) {
          handle.setFromMatrixPosition(transform);
          axis.setFromMatrixColumn(transform,1).normalize();
          for (const side of carry && (rake || stick)?[1]:[0,1]) {
            assert(palm(side).sub(handle).cross(axis).length()<1e-5,name+' shaft at '+j);
          }
        } else if (carry) {
          assert(palm(1).distanceTo(handle.setFromMatrixPosition(transform))<1e-5,name+' cone at '+j);
        } else {
          for (const side of pose.hands[1].z>.31?[0,1]:[0]) {
            handle.set(side?-.24:.24,1.02,0).applyMatrix4(transform);
            assert(palm(side).distanceTo(handle)<1e-5,name+' drill at '+j);
          }
        }
        checks++;
        continue;
      }
      const item=root.getObjectByName(sack?'prop-sack':'prop-wand');
      assert.equal(item.count,1);
      item.getMatrixAt(0,mat);
      handle.set(0,sack?.25:0,0).applyMatrix4(mat);
      const anchor=palm(1);
      if (sack && !carry) anchor.lerp(palm(0),.5);
      assert(anchor.distanceTo(handle)<1e-5,name+' detached duty prop at '+j);
      checks++;
    }
  }
}

const fallback = createFolk(root, [names[0]], 0, {}, props);
fallback.store.infos.push(folk.store.infos[0]);
globalThis.fetch = async () => new Response(null, { status: 404 });
const warn = console.warn;
let missing = false;
console.warn = (what, model, error) => {
  missing = what === 'No sculpt' && model.name === names[0] && error.message.endsWith('404');
};
try { await fallback.prepare(); } finally { console.warn = warn; }
assert(missing);
fallback.begin(eye, 0, false);
fallback.at(0, 0, 0, 0, 0, 0, 0, pose);
fallback.end();
assert(root.children.some(o => o.name === 'folk' && o.visible));
console.log('PASS', names.length, 'weighted pedestrian rigs,', checks, 'grip checks, far and missing-file fallback');
