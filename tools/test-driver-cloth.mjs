import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIGHTERS} from '../src/config/fighters.js';
import {createFighter} from '../src/core/fighter.js';
import {prepareSculpt} from '../src/drivers/sculpts.js';
import {buildDriver} from '../src/drivers/rig.js';
import {loadout} from '../src/drivers/kit.js';
import {poseDriver} from '../src/drivers/motion.js';

const id='hellblock';
const file=new URL('../assets/drivers/hellblock.rfm',import.meta.url);
globalThis.RUSTFANG_SCULPTS={[id]:readFileSync(file).toString('base64')};
await prepareSculpt(id,false);
delete globalThis.RUSTFANG_SCULPTS;
const a=buildDriver(id,false),b=buildDriver(id,false);
const fighter=createFighter(FIGHTERS[id],0,0,0,0);
fighter.driver=loadout(id,1);
fighter.body.grounded=true;
fighter.alive=true;
const m={x:0,y:0,z:0,yaw:0,moved:0};
const body=a.root.getObjectByName('body');
const mix=body.morphTargetInfluences;
assert.equal(mix.length,6);
assert.equal(a.expression.morphTargetInfluences.length,5);
let peak=0;
for (const sample of body.geometry.morphAttributes.position){
  let moved=0;
  for(let i=0;i<sample.count;i++){
    const d=Math.hypot(sample.getX(i),sample.getY(i),sample.getZ(i));
    peak=Math.max(peak,d);
    if(d>0)moved++;
  }
  assert(moved>1000&&moved<1900);
}
assert(peak>.015&&peak<.04);
const neutral=()=>assert(mix.every(x=>x===0));
const tick=(frame,state='stagger')=>{
  fighter.state=state;
  poseDriver(a,fighter,m,frame/60,1/60);
};
tick(0,'idle');
neutral();
tick(1);
tick(3);
assert(Math.abs(mix[0]-.5)<1e-6);
tick(5);
assert(Math.abs(mix[0]-1)<1e-6);
assert(b.root.getObjectByName('body').morphTargetInfluences.every(x=>x===0));
for(let i=6;i<=32;i++)tick(i);
neutral();
tick(33,'idle');
tick(34);
tick(38);
assert(mix[0]>.99);
m.x=20;
tick(39);
neutral();
assert(a.skeleton.bones.every(bone=>bone.matrixWorld.elements.every(Number.isFinite)));
console.log('PASS stagger, interpolation, shared geometry, reset and teleport. Peak displacement',peak,'m');
