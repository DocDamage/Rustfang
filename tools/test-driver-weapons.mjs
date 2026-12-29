// Exercise both hand sockets, all loadouts, and both costumes with the game RFS rigs.
// The rebuilt drivers bring their own grips and are measured by test-drivers.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Matrix4, Vector3 } from 'three';
import { ALL_IDS, FIGHTERS } from '../src/config/fighters.js';
import { createFighter } from '../src/core/fighter.js';
import { buildDriver } from '../src/drivers/rig.js';
import { loadout } from '../src/drivers/kit.js';
import { poseDriver } from '../src/drivers/motion.js';
import { REBUILT } from '../src/sculpted/switch.js';
import { prepareSculpt, releaseSculpt } from '../src/drivers/sculpts.js';

let models = 0, props = 0, poses = 0;
const local = new Matrix4(), v = new Vector3();
for (const id of ALL_IDS.filter(name => !REBUILT.includes(name))) for (const alt of [false,true]) {
  const name = id + (alt ? '-alt' : '');
  const file = new URL('../assets/sculpted/'+name+'.rfs', import.meta.url);
  globalThis.RUSTFANG_SCULPTS = { [name]: readFileSync(file).toString('base64') };
  await prepareSculpt(id,alt);
  delete globalThis.RUSTFANG_SCULPTS;
  const rig = buildDriver(id,alt), f = createFighter(FIGHTERS[id],0,0,0,0);
  assert.equal(rig.root.userData.sculpt, name);
  const motion = {x:1,y:.2,z:-2,yaw:.3,moved:0};
  for (let slot=0; slot<6; slot++) {
    f.driver = loadout(id,slot,alt);
    for (let frame=0;frame<9;frame++) {
      f.body.grounded = frame < 6;
      f.body.vz = frame < 3 ? 0 : 8;
      motion.moved = f.body.vz/60;
      motion.z += motion.moved;
      motion.yaw += .04;
      poseDriver(rig,f,motion,1+(slot*9+frame)/60,1/60);
      rig.root.updateMatrixWorld(true);
      for (const [i,limb] of rig.limbs.entries()) {
        const wrist = rig.bones['wrist'+i], item = limb.items[slot];
        assert.equal(item.parent, wrist);
        assert.equal(limb.items.filter(o=>o.visible).length,1);
        assert.ok(item.visible && item.userData.palm);
        const mesh = item.children[0];
        local.copy(wrist.matrixWorld).invert().multiply(mesh.matrixWorld);
        const label = name+'/'+slot+'/'+i;
        assert.ok(v.setFromMatrixPosition(local).distanceTo(limb.grip)<1e-6, label+' socket drift');
        assert.ok(v.set(0,i?0:1,i?1:0).transformDirection(local).z>.999999, label+' shaft axis');
        if (!frame) {
          // Every weapon has a handle of its own: it has to run right through the closed fist.
          const p = mesh.geometry.attributes.position;
          let lo = Infinity, hi = -Infinity;
          for (let j=0;j<p.count;j++) {
            v.fromBufferAttribute(p,j).applyMatrix4(local).sub(limb.grip);
            if (Math.hypot(v.x,v.y) > limb.gripRadius*1.7) continue;
            lo=Math.min(lo,v.z);hi=Math.max(hi,v.z);
          }
          assert.ok(lo < -limb.gripHalfLength*.35 && hi > limb.gripHalfLength*.8, label+' is not in the hand');
          props++;
        }
        poses++;
      }
    }
  }
  models++;
  rig.skeleton.dispose();
  releaseSculpt(rig.d);
}
console.log('PASS',models,'models,',props,'fitted weapons and',poses,'animated hand sockets');
