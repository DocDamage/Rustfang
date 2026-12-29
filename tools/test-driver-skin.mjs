import {sampleHands} from '../src/render/strike-pose.js';
import './sculpt/preload.mjs';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {ALL_IDS,FIGHTERS} from '../src/config/fighters.js';
import {createFighter} from '../src/core/fighter.js';
import {buildDriver} from '../src/drivers/rig.js';
import {poseDriver} from '../src/drivers/motion.js';
import {loadout} from '../src/drivers/kit.js';

const point=new Vector3();
for(const id of ALL_IDS)for(const alt of [false,true]){
  const r=buildDriver(id,alt),f=createFighter(FIGHTERS[id],0,0,0,0);
  const {root,bones,expression:face,skeleton}=r;
  const label=root.userData.sculpt;
  const parts=[];
  root.traverse(o=>{if(o.isSkinnedMesh)parts.push(o)});
  // Turnaround figures are two surfaces with as many hair and cloth joints as the design needs.
  const figure=Boolean(r.stand),joints=skeleton.bones.length;
  assert.equal(parts.length,figure?2:11);
  if(figure)assert.ok(joints>=24&&joints<=100,label+' joints '+joints);
  else assert.equal(joints,32);
  assert.equal(Object.keys(face.morphTargetDictionary).length,5);
  const influence=new Float32Array(joints);
  for(const part of parts){
    assert.equal(part.skeleton,skeleton);
    const {skinIndex,skinWeight,position}=part.geometry.attributes;
    let mixed=0;
    for(let i=0;i<position.count;i++){
      let sum=0;
      for(let j=i*4;j<i*4+4;j++){
        const weight=skinWeight.array[j];
        influence[skinIndex.array[j]]+=weight/255;
        sum+=weight;
      }
      assert.equal(sum,255);
      if(skinWeight.array[i*4]<255)mixed++;
      if(i%43===0){
        part.getVertexPosition(i,point);
        assert.ok(point.distanceTo(new Vector3().fromBufferAttribute(position,i))<.00002,label+' bind pose drift');
      }
    }
    assert.ok(mixed>0,label+' rigid part');
  }
  for(const [i,n] of influence.entries())assert.ok(n>0,label+' unused bone '+skeleton.bones[i].name);
  f.driver=loadout(id,1);f.body.grounded=true;
  const m={x:0,y:0,z:0,yaw:0,moved:0};
  for(const [i,l] of r.limbs.entries())for(const item of l.items)assert.equal(item.parent,bones['wrist'+i]);
  const world={time:0},view={fighter:f,driverRig:r};
  let clock=0;
  for(const dt of [1/30,1/60,1/120,.25,0]){
    for(let frame=0;frame<24;frame++){
      clock+=dt;
      f.body.vz=frame<12?8:0;
      m.moved=f.body.vz*dt;
      m.z+=m.moved;m.yaw=clock*2;
      if(frame===14)m.x+=40;
      poseDriver(r,f,m,clock,dt);
      root.updateMatrixWorld(true);skeleton.update();
      world.time=clock;
      Object.assign(f.body,{x:m.x,y:m.y,z:m.z});
      sampleHands(world,view);
      const hands=world.strikePoses.get(f).hands;
      for(const [i,hand] of hands.entries()){
        const joint=bones['wrist'+i].getWorldPosition(point).sub(root.position);
        assert(hand.to.distanceTo(joint)<.1,label+' detached strike');
        assert(hand.from.length()<4&&hand.to.length()<4,label+' invalid hand sweep');
      }
      assert.ok(skeleton.boneMatrices.every(Number.isFinite),label);
      for(const {links} of r.dynamics.chains)for(const l of links){
        assert.ok(Math.abs(l.p.distanceTo(l.goal)-l.len)<1e-5,label+' stretched chain');
      }
      for(const part of parts){
        part.getVertexPosition(frame%part.geometry.attributes.position.count,point);
        part.localToWorld(point);
        assert.ok(point.distanceTo(root.position)<4,label+' detached vertex');
      }
    }
  }
  skeleton.dispose();
}
console.log('PASS all bind poses, skin weights, wrist sockets, active bones, variable timestep and teleport');
