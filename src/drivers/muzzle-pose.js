// Swing the actual wrist (or the rigid fallback grip) toward the simulated aim without moving the shoulder.
import {Matrix4,Quaternion,Vector3} from 'three';

const inverse=new Matrix4(),local=new Matrix4(),to=new Vector3(),mouth=new Vector3(),axis=new Vector3();
const swing=new Quaternion(),identity=new Quaternion();
const WRIST_MAX=.422,ARM_MAX=.448;
const liveAge=(now,at)=>Math.max(0,now-at);

export function activeBore(rig,shot){
  const mesh=rig?.limbs[0].items[shot.slot]?.children[0],shape=mesh?.userData.driverSocket;
  if(!shape||!mesh.parent.visible)return null;
  // A volley uses one tube. Alternate a pair and step through every aperture on larger arrangements.
  const {bores}=shape,n=bores.length;
  const i=n===1?0:n===2?Number(shot.side>=0):(shot.cycle??0)%n;
  return {mesh,at:bores[i],axis:shape.axis??[0,0,1]};
}

export function resetGunAim(rig){
  const state=rig.gunSwing;
  if(!state)return;
  for(let i=0;i<state.count;i++){
    const saved=state.joints[i];
    saved.node.quaternion.copy(saved.rotation);
  }
  state.count=0;
}
export function saveGunJoint(rig,node){
  const state=rig.gunSwing??={joints:[],count:0};
  const {joints,count}=state;
  for(let i=0;i<count;i++)if(joints[i].node===node)return;
  const entry=joints[count]??={node:null,rotation:new Quaternion()};
  entry.node=node;entry.rotation.copy(node.quaternion);
  state.count++;
}

function solve(pivot,grip,shot){
  const {mesh,at}=grip;
  mesh.updateWorldMatrix(true,false);
  inverse.copy(pivot.matrixWorld).invert();
  local.multiplyMatrices(inverse,mesh.matrixWorld);
  mouth.set(...at).applyMatrix4(local);
  axis.set(...grip.axis).transformDirection(local);
  to.set(shot.x0+shot.dx*shot.range,shot.y0+shot.dy*shot.range,shot.z0+shot.dz*shot.range).applyMatrix4(inverse);
  const axial=mouth.dot(axis),side=mouth.lengthSq()-axial*axial,depth=to.lengthSq()-side;
  if(depth<.2)return 0;
  mouth.addScaledVector(axis,Math.sqrt(depth)-axial).normalize();
  swing.setFromUnitVectors(mouth,to.normalize());
  return identity.angleTo(swing);
}

export function aimDriverGun(rig,shot,now){
  const grip=activeBore(rig,shot);
  if(!grip)return;
  const fade=Math.min(1,Math.max(0,(.22-liveAge(now,shot.at))/.13));
  if(fade<=0)return;
  const wrist=rig.bones?.wrist0??grip.mesh.parent,upper=rig.bones?.arm0??rig.limbs[0].arm;
  let angle=solve(wrist,grip,shot);
  if(angle<.00001)return;
  // Drive larger swings through the arm first. The wrist retains the grip and only supplies fine aim.
  if(angle>.20){
    const arm=solve(upper,grip,shot);
    if(arm>.00001){
      const amount=fade*Math.min(ARM_MAX,Math.max(angle*.61,angle-.33),arm);
      saveGunJoint(rig,upper);
      upper.quaternion.multiply(swing.slerp(identity,1-amount/arm));
    }
    angle=solve(wrist,grip,shot);
  }
  if(angle<.00001)return;
  saveGunJoint(rig,wrist);
  wrist.quaternion.multiply(swing.slerp(identity,1-fade*Math.min(1,WRIST_MAX/angle)));
}
