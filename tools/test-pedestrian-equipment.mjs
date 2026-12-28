// Check the equipment models independently of the roles enabled for matches.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Group } from 'three';
import { createFolk } from '../src/render/crowd/folk.js';
import { createPose } from '../src/render/crowd/pose.js';
import { HEM_POINT, joinStrips, sharedPoints } from '../src/render/crowd/folk-layout.js';
import { bendBones, restOf, supportPose } from '../src/render/crowd/folk-pose.js';
import { Vector3 } from 'three';

const folder = new URL('../assets/pedestrians/', import.meta.url);
const tubes = sharedPoints().attributes.position;
assert.equal(tubes.getZ(HEM_POINT), 0, 'hem belongs to the trunk');
assert.equal(tubes.getZ(HEM_POINT+1), 1, 'hem is the final trunk point before the head');
const sheets = new URL('../docs/images/pedestrians/turnarounds/', import.meta.url);
const names = readdirSync(sheets).filter(n => /^RF.*\.png$/i.test(n))
  .map(n => n.slice(0, 6).toLowerCase());
assert.ok(names.length > 0);
assert.equal(new Set(names).size, names.length, 'duplicate sheet ID');
const files = new Set(readdirSync(folder));
for (const id of names) assert.ok(files.has(id+'.rfp'), 'missing '+id);

const models = { rf171d:'sling', rf175a:'bag', rf281d:'torch', rf320a:'bag', rf335a:'bag', rf360c:'bag' };
for (const [i,kind] of ['chair','scooter','crutch','walker','cane'].entries())
  for (const variant of 'abcd') models['rf'+(214+i)+variant] = kind;
const ids = Object.keys(models);
const root = new Group();
const folk = createFolk(root, ids, 0xe0a048, {});
for (const id of ids) {
  const data = readFileSync(new URL(id+'.rfp', folder));
  const info = JSON.parse(data.toString('utf8', 8, 8+data.readUInt32LE(4)));
  assert.equal(info.equipment.kind, models[id], id);
  if (models[id] === 'bag') assert.equal(atob(info.equipment.panel).length, 36*40*3);
  folk.store.infos.push(info);
}
const count = root.children.length;
const pose = createPose();
const frame = (t, n) => {
  Object.assign(pose, {armL:t, armR:-t, legL:-t, legR:t, twist:t*.3, drop:t*.08});
  folk.begin(null,t);
  for (let i=0; i<n; i++) folk.at(i,0,0,0,0,0,0,pose);
  folk.end();
  return root.children.slice(count).filter(mesh => mesh.visible);
};
const first = frame(0,ids.length*2);
assert.equal(first.length, 2*(ids.length-1), 'one rigid object per carrier, none for a cloth sling');
const start = first.map(mesh => mesh.matrix.clone());
const moving = frame(.4,ids.length*2);
assert.deepEqual(moving, first, 'reuse the instances across frames');
const kinds = Object.values(models).filter(k => k !== 'sling');
for (const [i,mesh] of moving.entries()) {
  const kind = kinds[i%kinds.length];
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite), kind);
  assert.ok(mesh.matrix.elements.every(Number.isFinite), kind);
  assert.equal(mesh.matrix.equals(start[i]), !['bag','torch'].includes(kind), kind+' anchor');
}
// Advance in metres as well as time. Check both the moving parts and
// their pivots, including a second instance of the same character.
Object.assign(pose,{beat:.51,travel:.83,moving:1});
const walking = frame(.6,ids.length*2);
for (const [i,mesh] of walking.entries()) {
  const kind = kinds[i%kinds.length];
  const wheels = mesh.children.filter(child => child.name==='wheel');
  if (kind==='chair'||kind==='scooter') assert.equal(wheels.length,4);
  for (const wheel of wheels) {
    assert.ok(Math.abs(wheel.rotation.x*wheel.userData.radius - pose.travel)<1e-6);
    assert.equal(wheel.position.y,wheel.userData.radius);
  }
  if (kind==='cane' || (kind==='walker' && !wheels.length)) assert.ok(!mesh.matrix.equals(start[i]));
  if (kind==='crutch') {
    const [left,right] = mesh.children;
    assert.ok(left.rotation.x*right.rotation.x<0);
    assert.ok(left.position.y > right.position.y-.01);
  }
}
for (const info of folk.store.infos) {
  const rest = restOf(info);
  const bones = bendBones(rest,pose,[new Vector3(),new Vector3()]);
  supportPose(rest,info,pose);
  assert.ok(bones.every(b => b.elements.every(Number.isFinite)));
  if (info.equipment.kind==='sling') assert.ok(bones[4].equals(bones[1]));
  if (['chair','scooter'].includes(info.equipment.kind))
    for (const leg of bones.slice(7)) assert.ok(leg.equals(bones[0]));
}
for (const width of [512,256]) {
  const data = new Uint8Array(width*width*2).fill(32);
  const edge = (208*width/512-1)*4;
  data[edge] = 112;
  joinStrips(data,width);
  assert.equal(data[0],72);
  assert.equal(data[edge],72);
  assert.equal(data[edge+4],32);
}
assert.equal(frame(.8,0).length,0,'equipment left behind after the crowd departs');
console.log(names.length+' pedestrian sheets covered, '+ids.length+' equipment models passed');
