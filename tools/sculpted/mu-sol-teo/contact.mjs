import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Box3, Group, Matrix4, MeshLambertMaterial, Vector3 } from 'three';
import { bendBones, restOf } from '../../../src/render/crowd/folk-pose.js';
import { createPose } from '../../../src/render/crowd/pose.js';
import { createProps } from '../../../src/render/crowd/props.js';
import { actStage } from '../../../src/render/crowd/stage/index.js';
import { swings } from '../../../src/render/crowd/stage/common.js';
import { decodeSculpted } from '../../../src/sculpted/file.js';

const dir = new URL('../../../assets/sculpted/', import.meta.url);
const id = 'mu-sol-teo';
const bytes = gunzipSync(readFileSync(new URL(id + '.rfs', dir)));
const { info, parts } = decodeSculpted(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const root = new Group();
const props = createProps(root, new MeshLambertMaterial(), { layerOf: () => 0 });
const pose = createPose();
const rest = restOf(info.rest);
const palms = [new Vector3(), new Vector3()];
const identity = new Matrix4();
const performerHands = [
  ['sol-bass', new Vector3(-0.184, 0, 0.030)],
  ['sol-treble', new Vector3(0.195, 0, 0.070)],
];

const { position, skinIndex, skinWeight } = parts.body.attributes;
const sleeve = [];
for (let i = 0; i < position.count; i++) {
  const y = position.getY(i);
  if (y < 0.95 || y > 1.4) continue;
  const links = [];
  let arm = 0;
  for (const k of [0, 1, 2, 3]) {
    const joint = skinIndex.getComponent(i, k);
    const weight = skinWeight.getComponent(i, k);
    if (!weight) continue;
    if (joint >= 3 && joint <= 6) arm += weight;
    links.push([joint, weight]);
  }
  if (arm < .6 || links.some(([bone]) => bone >= 11)) continue;
  sleeve.push({ p: new Vector3().fromBufferAttribute(position, i), links });
}
assert(sleeve.length > 1000);

const z = 0.1;
const cases = [
  new Box3(new Vector3(-.147, -.144, -z), new Vector3(.001, .144, z)),
  new Box3(new Vector3(-.001, -.144, -z), new Vector3(.147, .144, z)),
];
const inv = [new Matrix4(), new Matrix4()];
const prop = new Matrix4(), tmp = new Vector3(), point = new Vector3(), local = new Vector3();
const digits = new Vector3();
let min = Infinity, max = 0, grip = 0, penetration = 0, maxHits = 0, maxBeat;
for (let i = 0; i <= 128; i++) {
  const q = { beat: i / 8, bpm: 124, flash: 0, good: false };
  actStage(pose, id, q);
  const bones = bendBones(rest, pose, palms);
  props.begin();
  props.put(pose, rest, palms, identity, identity, new Set(), 1);
  props.end();

  for (const [i, [name, anchor]] of performerHands.entries()) {
    root.getObjectByName('prop-' + name).getMatrixAt(0, prop);
    inv[i].copy(prop).invert();
    digits.copy(anchor);
    if (i === 1) digits.y = -.017 * swings(q, 4);
    grip = Math.max(grip, digits.applyMatrix4(prop).distanceTo(palms[i]));
  }

  root.getObjectByName('prop-sol-bellows').getMatrixAt(0, prop);
  const span = tmp.setFromMatrixColumn(prop, 1).length();
  min = Math.min(min, span);
  max = Math.max(max, span);
  let hits = 0;
  for (const { p, links } of sleeve) {
    point.setScalar(0);
    for (const [bone, weight] of links) point.addScaledVector(tmp.copy(p).applyMatrix4(bones[bone]), weight);
    for (const [j, box] of cases.entries()) {
      if (!box.containsPoint(local.copy(point).applyMatrix4(inv[j]))) continue;
      const { x, y, z } = local;
      const depth = Math.min(x-box.min.x, box.max.x-x, y-box.min.y, box.max.y-y, z-box.min.z, box.max.z-z);
      penetration = Math.max(penetration, depth);
      hits++;
    }
  }
  if (hits>maxHits) {
    maxHits = hits;
    maxBeat = q.beat;
  }
}

console.log(JSON.stringify({ samples:129, sleeveVertices:sleeve.length, grip, min, max, penetration, maxHits, maxBeat }, null, 2));
assert(grip < .002, 'A hand has lost its grip on the case');
assert(min < .105 && max > .32, 'The bellows could not reach both extremes');
assert(penetration < .003, 'The sleeve intersects an accordion case');
