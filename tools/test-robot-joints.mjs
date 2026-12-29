import assert from 'node:assert/strict';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { ALL_IDS } from '../src/config/fighters.js';
import { loadLook } from '../src/vehicles/roster.js';
import { aimBone, solveLimb } from '../src/render/rig/limb.js';
import { createSkeleton, solveSkeleton } from '../src/render/rig/skeleton.js';
import { AT } from '../src/robots/pose.js';

const zero = new Vector3(), upper = new Matrix4(), lower = new Matrix4();
const point = matrix => new Vector3().setFromMatrixPosition(matrix);
const endpoint = (matrix,length) => new Vector3(0,-length,0).applyMatrix4(matrix);
const near = (a,b) => assert.ok(a.distanceTo(b)<1e-7, 'joint moved off endpoint');
function rigid(m){
  assert.ok(m.elements.every(Number.isFinite));
  assert.ok(Math.abs(m.determinant()-1)<1e-8);
}
for (const axis of [new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)]) {
  rigid(aimBone(upper,zero,axis,axis));
  rigid(aimBone(upper,zero,zero,axis));
  for (const front of [-1,1]) for(const fps of [30,60,120]) {
    const prior = new Vector3(), direction = axis.clone().normalize();
    const across = new Vector3(axis.z,axis.x,axis.y);
    let prev;
    for (let k=-fps;k<=fps;k++) {
      const target = axis.clone().multiplyScalar(1.3).addScaledVector(across,k*.13/fps);
      const wanted = target.clone();
      solveLimb(upper,lower,zero,target,direction,1,.95,front,prior,1/fps);
      rigid(upper); rigid(lower);
      near(target,wanted); near(endpoint(upper,1),point(lower)); near(endpoint(lower,.95),target);
      const q = new Quaternion().setFromRotationMatrix(lower);
      if(prev)assert.ok(q.angleTo(prev) < 17/fps,'pole flip');
      prev=q;
    }
  }
}

let count=0,swivels=0;
for (const id of ALL_IDS) {
  const {style} = await loadLook(id), rig = style.rig;
  const live=createSkeleton(),sample=createSkeleton();
  const feet=rig.stance.map(f=>({...f,y:0,pitch:0}));
  for(let k=0;k<80;k++) {
    const pose=style.base.GUARD.slice();
    pose[AT.handL+1]+=.3*Math.sin(k/10);
    pose[AT.handR+2]+=.25*Math.cos(k/10);
    solveSkeleton(live,pose,rig,...feet,1/60);
    solveSkeleton(sample,pose,rig,...feet);
    const mid = new Vector3();
    for(const side of ['L','R']) {
      const hand=live['hand'+side], wrist=live['wrist'+side], fore=live['foreArm'+side];
      near(point(wrist),endpoint(fore,rig.arms[side].fore));
      near(point(hand),point(sample['hand'+side]));
      near(endpoint(hand,.24),endpoint(wrist,.24));
      near(point(live['foot'+side]),point(sample['foot'+side]));
      mid.addScaledVector(endpoint(wrist,.24),.5);
      const twist=new Quaternion().setFromRotationMatrix(wrist).angleTo(new Quaternion().setFromRotationMatrix(hand));
      assert.ok(twist<=.160001);
      if(twist>1e-4)swivels++;
    }
    near(mid,point(live.grip));
    for(const matrix of Object.values(live))rigid(matrix);
    count++;
  }
}
assert.ok(swivels>count);
console.log('PASS pole crossings, wrist swivel, hand/foot endpoints and grip stability in',count,'poses for',ALL_IDS.length,'robots');
