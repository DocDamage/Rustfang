import { Vector3, Matrix4, Quaternion } from 'three';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareSculpt, releaseSculpt } from '../src/drivers/sculpts.js';
import { buildDriver } from '../src/drivers/rig.js';
import { applyPose, measure } from '../src/sports/body.js';
import { BASE, AT, mirror } from '../src/sports/pose.js';
import { batAt } from '../src/sports/carry.js';
import { racquetAt } from '../src/sports/meet.js';
import { poseCorrectives } from '../src/drivers/correctives.js';

for (const id of ['sawtooth','whistlestop','punchline','hellblock','mayfly']) {
  globalThis.RUSTFANG_SCULPTS = {[id]:readFileSync('assets/sculpted/'+id+'.rfs').toString('base64')};
  await prepareSculpt(id);
  const r = buildDriver(id,false);
  assert.equal(r.bones.correctives.length,8);
  r.athlete = measure(r);
  r.root.rotation.y = 1.2;
  r.root.position.set(6,4,7);
  const tool={at:new Vector3(),q:new Quaternion()};
  for(const main of [0,1]) for(const bat of [true,false]){
    const p=BASE.bat.slice();
    if(main)mirror(p);
    r.athlete.main=main;
    p[AT.w]=1;
    applyPose(r,p,{bat:true,top:bat?main:1-main,radius:.03});
    if(bat)batAt(r,1,tool);
    else racquetAt(r,p,tool,new Matrix4());
    const axis=new Vector3(0,1,0).applyQuaternion(tool.q);
    for(const i of [0,1]){
      const wrist=r.bones['wrist'+i];
      const contact=r.root.worldToLocal(wrist.localToWorld(r.limbs[i].grip.clone()));
      const gap=contact.sub(tool.at).cross(axis).length();
      assert.ok(gap<1e-5,id+' hand '+i+' grip gap '+gap);
    }
  }
  for(const spec of r.bones.correctives){
    const driver = r.bones[spec.proximal?spec.parent:spec.target];
    driver.quaternion.setFromAxisAngle(spec.axis,.6);
    const point = r.bones[spec.target].getWorldPosition(new Vector3());
    poseCorrectives(r);
    const angle = r.bones[spec.name].quaternion.angleTo(new Quaternion());
    assert.ok(angle>.1 && angle<.6);
    assert.ok(point.distanceTo(r.bones[spec.target].getWorldPosition(new Vector3()))<1e-7);
  }
  releaseSculpt(r.d);
}

console.log('PASS mirrored bat and racquet contacts, corrective joint motion and endpoint isolation');
