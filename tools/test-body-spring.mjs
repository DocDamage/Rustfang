import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Bone, Group, Vector3 } from 'three';
import { BodySpring } from '../src/render/body-spring.js';
import { BONES } from '../src/render/crowd/folk-pose.js';
import { createFolk } from '../src/render/crowd/folk.js';
import { adultPedestrian } from '../src/render/crowd/folk-spring.js';
import { createPose } from '../src/render/crowd/pose.js';
import { adultDriver, driverSpring } from '../src/drivers/body-spring.js';

for (const driver of [false, true]) for (const fps of [24, 30, 60, 120]) {
  const spring = new BodySpring(driver), a = new Vector3();
  let peak = 0, rebound = false;
  for (let i = 0; i < fps * 2; i++) {
    const t = i / fps;
    a.y = Math.min(t, .5);
    const y = spring.sample(a, t).y;
    if (t <= .5) assert.ok(Math.abs(y) < 1e-10);
    peak = Math.max(y, peak);
    rebound ||= y < -.0001;
    assert.ok(Math.abs(y) <= (driver ? .014 : .011));
  }
  const expected = driver ? .00265 : .00325;
  assert.ok(Math.abs(peak - expected) < .0003, 'stop response at ' + fps + ' fps');
  assert.ok(rebound && spring.offset.length() < 1e-7);
  assert.equal(spring.sample(a.setScalar(9), 2).length(), 0);
  assert.equal(spring.sample(a, 0).length(), 0);
}

assert.ok(!adultPedestrian('unknown') && !adultDriver('unknown'));
assert.ok(adultDriver('hellblock') && !adultDriver('ranger'));
const group = new Group(), ids = ['rf178a', 'rf109a', 'rf171d'];
const folk = createFolk(group, ids, 0, {});
for (const id of ids) {
  const b = readFileSync(new URL('../assets/pedestrians/' + id + '.rfp', import.meta.url));
  folk.store.infos[ids.indexOf(id)] = JSON.parse(b.toString('utf8', 8, 8+b.readUInt32LE(4)));
}
const shader = { uniforms: {}, vertexShader: '' };
group.getObjectByName('folk').customDepthMaterial.onBeforeCompile(shader);
const rows = shader.uniforms.folkBones.value.image.data;
const armRest = [];
for (let frame = 0; frame <= 4; frame++) {
  const y = frame < 2 ? 0 : .05;
  folk.begin(null, frame / 60, frame === 4);
  for (const i of ids.keys()) folk.at(i, 0, y, 0, 0, 0, 0, createPose());
  folk.end();
  // Only the slung arm should follow its owner's chest.
  const slung = 2*(BONES*12);
  for (const arm of [3,4]) {
    assert.equal(rows[slung+arm*12+7], rows[slung+19]);
    armRest[arm] ??= rows[(BONES*12)+arm*12+7];
    assert.ok(Math.abs(rows[(BONES*12)+arm*12+7]-y-armRest[arm]) < 1e-6);
  }
  assert.ok(Math.abs(rows[19]-y)<1e-6);
  assert.ok(Math.abs(rows[(BONES*12)+7]-y)<1e-6);
  // The smoothed response develops over two frames.
  if (frame === 2) assert.ok(rows[(BONES*12)+19] < y-.0008);
  else if (frame === 3) assert.ok(rows[(BONES*12)+19] < y-.001);
  else assert.ok(Math.abs(rows[(BONES*12)+19]-y)<1e-6);
}

const parent = new Group(), chest = new Bone(), neck = new Bone();
parent.add(chest); chest.add(neck);
parent.rotation.z = .4;
chest.rotation.x = -.2;
neck.position.y = .35;
const rig = { bones: { chest } };
const at = neck.getWorldPosition(new Vector3());
for (let i=0; i<3; i++) {
  parent.position.y = i === 2 ? .05 : 0;
  driverSpring(rig, i/60, !i);
}
assert.ok(chest.position.length() > .001);
assert.ok(neck.getWorldPosition(new Vector3()).distanceTo(at.add(parent.position)) < 1e-8);
rig.reducedMotion = true;
driverSpring(rig, .05, false);
assert.equal(chest.position.length(), 0);
console.log('PASS damped motion, cast eligibility, torso isolation, teleports and reduced motion');


