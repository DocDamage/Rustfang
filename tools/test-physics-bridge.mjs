import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { embedPhysics } from './sculpted/embed-physics.mjs';
import { validatePhysics, physicsTier } from '../src/drivers/physics-config.js';
import { prepareSculpt } from '../src/drivers/sculpts.js';
import { buildDriver } from '../src/drivers/rig.js';
import { poseDriver } from '../src/drivers/motion.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { createFighter } from '../src/core/fighter.js';
import { loadout } from '../src/drivers/kit.js';

const name = 'sawtooth';
const data = readFileSync('assets/sculpted/sawtooth.rfs');
const config = JSON.parse(readFileSync('assets/sculpted/sawtooth.physics.json'), (_,v)=>Object.is(v,-0)?0:v);
const header = raw => JSON.parse(raw.toString('utf8',8,8+raw.readUInt32LE(4)));
const payload = raw => raw.subarray(8+raw.readUInt32LE(4));
const info = header(gunzipSync(data));
assert.deepEqual(validatePhysics(info),config);
assert.equal(validatePhysics({...info,physics:null}),null);
for (const invalid of [{version:2},{model:'other'},{springs:[{bone:'missing'}]},
  {cages:[{...config.cages[0],bindings:[[999999,0,1]]}]}]) {
  assert.throws(()=>embedPhysics(data,{...config,...invalid},name),/Invalid physics/);
}
assert.throws(()=>embedPhysics(data,{...config,bodyHash:'old'},name),/Stale/);
for (const [source,ext] of [[data,config],[readFileSync('assets/drivers/sawtooth.rfm'),
  {version:1,model:name,springs:config.springs}]]) {
  const raw = gunzipSync(embedPhysics(source,ext,name));
  assert.deepEqual(header(raw).physics,ext);
  assert.deepEqual(payload(raw),payload(gunzipSync(source)));
}
assert.deepEqual([0,19,41].map(m=>physicsTier('ultra',m*m)),['ultra','medium','low']);
assert.equal(physicsTier(null,0,true),'medium');
globalThis.RUSTFANG_SCULPTS = {sawtooth:data.toString('base64')};
await prepareSculpt(name);
const rig = buildDriver(name,false), other = buildDriver(name,false);
const fighter = createFighter(FIGHTERS[name],0,0,0,0);
fighter.driver = loadout(name,1);
fighter.body.grounded = true;
const m = {x:0,y:0,z:0,yaw:0,moved:0};
const base = other.bodyMesh.geometry;
let now = 0;
for (const tier of ['high','low','ultra','medium']) {
  rig.physicsQuality = tier;
  const active = ['high','ultra'].includes(tier);
  rig.physicsClipName = tier==='ultra'?'intro':'';
  for (let frame=0;frame<100;frame++) {
    fighter.body.vz = frame<45?8:0;
    m.moved = fighter.body.vz/60;
    m.z += m.moved;
    now += 1/60;
    poseDriver(rig,fighter,m,now,1/60);
    rig.root.updateMatrixWorld(true);
    rig.skeleton.update();
    assert.ok(rig.skeleton.boneMatrices.every(Number.isFinite));
  }
  assert.equal(!!rig.cageState,active);
  assert.equal(rig.bodyMesh.geometry!==base,active);
  assert.equal(rig.physicsPlayback?.name,rig.physicsClipName||undefined);
  assert.equal(other.bodyMesh.geometry,base);
  assert.ok(rig.bodyMesh.geometry.attributes.position.array.every(Number.isFinite));
}
console.log('PASS RF25 and RFS1, stale bindings, packaged Sawtooth clip, quality changes and cage isolation');

