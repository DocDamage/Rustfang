import './sculpt/preload.mjs';
// Compare mesh coordinates without materials, weapon meshes or camera angle.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {ALL_IDS,FIGHTERS} from '../src/config/fighters.js';
import {createFighter} from '../src/core/fighter.js';
import {buildDriver} from '../src/drivers/rig.js';
import {loadout} from '../src/drivers/kit.js';
import {poseDriver} from '../src/drivers/motion.js';
import {design} from '../src/drivers/atelier/cast.js';

const faces=new Set(),bodies=new Set(),stances=new Set();
for(const id of ALL_IDS)for(const alt of [false,true]){
  const rig=buildDriver(id,alt),f=createFighter(FIGHTERS[id],0,0,0,0);
  assert.ok(design(rig.d),id);
  assert.equal(rig.root.userData.sculpt,id+(alt?"-alt":""));
  f.driver=loadout(id,2);f.body.grounded=true;
  poseDriver(rig,f,{x:0,y:0,z:0,yaw:0,moved:0},2,1/60);
  const limbs=rig.limbs.flatMap(l=>[l.arm,l.hand,l.leg,l.shin]);
  const digest=nodes=>{
    const hash=createHash('sha256');
    for(const node of nodes){
      const meshes=node.children.filter(x=>x.isMesh);
      assert.ok(meshes.length,id);
      for(const {geometry} of meshes){
        const {position,normal}=geometry.attributes;
        for(const v of [position,normal])assert.ok(v.count>0&&v.array.every(Number.isFinite),id);
        hash.update(position.array);
      }
    }
    return hash.digest('hex');
  };
  const skins=node=>({children:[node]}),torso=rig.root.children.find(o=>o.name==='body');
  faces.add(digest([rig.stand?skins(rig.expression):rig.face]));
  bodies.add(digest(rig.stand?[skins(torso)]:[rig.chest,rig.hips,...limbs]));
  stances.add(JSON.stringify(limbs.map(l=>l.rotation.toArray())));
  rig.root.traverse(o=>o.geometry?.dispose());
}
assert.equal(faces.size,ALL_IDS.length*2);
assert.equal(bodies.size,ALL_IDS.length*2);
assert.equal(stances.size,ALL_IDS.length);
console.log('PASS distinct faces and unarmed body geometry for every appearance, plus stances');
