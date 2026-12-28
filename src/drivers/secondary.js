// World-space constrained pendulums. Hair and cloth links retain inertia through turns,
// hits and flips. Roots stay on the skull or belt; tips are projected out of the body.
import {Vector3,Quaternion} from 'three';
const v=()=>new Vector3();
const axis=v(),normal=v(),offset=v(),anchor=v(),desired=v(),worldQ=new Quaternion(),rot=new Quaternion();
const half=1/120;
function create(rig){
  const {bones:b,d}=rig;
  const link=(bone,rest)=>({bone,rest,len:rest.length(),p:v(),velocity:v(),last:v(),goal:v(),previous:v()});
  const chains=(rig.chains??[]).map(({bones:names,tip,kind,side,soft})=>({
    links:names.map((name,j)=>link(b[name],b[names[j+1]]?.position.clone()??tip.clone())),
    hair:kind==='hair',side,soft,leg:b[side<0?'leg0':'leg1'],knee:b[side<0?'shin0':'shin1'],
  }));
  if(!rig.chains)for(const i of [0,1])for(const hair of [true,false]){
    const side=i?1:-1;
    const base=b[(hair?'hair':'cloth')+i],tip=b[(hair?'lock':'hem')+i];
    const long=hair?['tails','veil','prism','truss','moth','quiff','rail'].includes(d.hat):
      ['veil','prism','helmet','top','rail','curls','quiff','flare'].includes(d.hat);
    const links=[base,tip].map((bone,j)=>{
      const drop=hair?.15:tip.position.y>-.1?.081:.191;
      return link(bone,j?new Vector3(side*.016,-drop,hair?-.052:-.068):tip.position.clone());
    });
    chains.push({links,hair,side,soft:long?1:.57,leg:b['leg'+i],knee:b['shin'+i]});
  }
  return {chains,previous:v(),clock:0};
}
function collide(p,a,b,r){
  axis.subVectors(b,a);
  const f=Math.min(1,Math.max(0,normal.subVectors(p,a).dot(axis)/Math.max(1e-8,axis.lengthSq())));
  normal.addScaledVector(axis,-f);
  const dist=normal.length();
  if(dist<r&&dist>1e-6)p.addScaledVector(normal,(r-dist)/dist);
}
function limit(p,a,d,len,max){
  offset.subVectors(p,a).normalize();
  const cosine=offset.dot(d);
  if(cosine<Math.cos(max)){
    offset.addScaledVector(d,-cosine).normalize().multiplyScalar(Math.sin(max)).addScaledVector(d,Math.cos(max));
  }
  p.copy(a).addScaledVector(offset,len);
}
export function secondary(rig,dt,now){
  const fresh=!rig.dynamics,sim=rig.dynamics??=create(rig);
  const reset=fresh||dt>.12||now<sim.time||now-sim.time>.3||sim.previous.distanceToSquared(rig.root.position)>4;
  sim.previous.copy(rig.root.position);sim.time=now;
  if(!reset&&dt<=0)return;
  const steps=Math.max(1,Math.ceil(Math.min(dt,.1)/half)),h=Math.max(.0001,Math.min(dt,.1)/steps);
  sim.clock+=Math.max(0,Math.min(.1,dt));
  const b=rig.bones;
  b.hips.updateWorldMatrix(true,true);
  const neck=v().setFromMatrixPosition(b.neck.matrixWorld),head=v().setFromMatrixPosition(b.face.matrixWorld);
  const chest=v().setFromMatrixPosition(b.chest.matrixWorld);
  for(const {links,hair,side,soft,leg,knee} of sim.chains){
    const hip=v().setFromMatrixPosition(leg.matrixWorld),joint=v().setFromMatrixPosition(knee.matrixWorld);
    for(const [j,l] of links.entries()){
      const {bone,p,velocity,rest,len}=l;
      bone.parent.getWorldQuaternion(worldQ);
      bone.getWorldPosition(l.goal);
      desired.copy(rest).applyQuaternion(worldQ).normalize();
      if(reset){
        velocity.setScalar(0);l.previous.copy(l.goal);
        p.copy(l.goal).addScaledVector(desired,len);
      }
      const stiffness=(hair?176:126)*(j?.79:1)/soft;
      const damp=Math.exp(-h*(hair?16:12));
      for(let k=1;k<=steps;k++){
        anchor.lerpVectors(l.previous,l.goal,k/steps);
        l.last.copy(p);
        velocity.addScaledVector(offset.copy(anchor).addScaledVector(desired,len).sub(p),h*stiffness);
        velocity.y-=h*(hair?2.4:4.6);
        velocity.x+=h*soft*1.15*Math.sin(sim.clock*4.9+side*.86+j);
        velocity.multiplyScalar(damp).clampLength(0,5);
        p.addScaledVector(velocity,h);
        for(let iter=0;iter<2;iter++){
          if(hair){
            collide(p,neck,head,.102);
            collide(p,chest,neck,.116);
          }else collide(p,hip,joint,rig.d.width*.091);
          limit(p,anchor,desired,len,soft*(j?.58:.49));
        }
        velocity.subVectors(p,l.last).multiplyScalar(1/h).clampLength(0,5);
      }
      l.previous.copy(l.goal);
      offset.subVectors(p,l.goal).normalize().applyQuaternion(worldQ.invert());
      rot.setFromUnitVectors(normal.copy(rest).normalize(),offset);
      bone.quaternion.copy(rot);
      bone.updateWorldMatrix(false,true);
    }
  }
}
