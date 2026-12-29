// Run with node tools/test-timber-detail.mjs. Exercise the stage's actual streamed meshes and collision.
import assert from 'node:assert/strict';
import { timberWorld } from '../src/stages/world/timber-world.js';
import { openGround } from '../src/stages/world/plan.js';
import { covers, queryArea, surfaceY } from '../src/physics/colliders.js';
import { Group } from 'three';
import { conifers,plantFirs } from '../src/render/world/conifers.js';
import { timberDetail, timberPiece } from '../src/render/world/timber-view.js';

const plan=timberWorld(),set=plan.colliders,land=set.land;
assert.equal(plan.plan.startDistricts.length,8);
for(const starts of plan.plan.startDistricts){
  assert.equal(starts.length,6);
  for(const [x,z] of starts)assert.ok(openGround(plan,x,z,3));
}
const near=[];
let samples=0;
for(const {path} of plan.roads)for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,d]=path[i],count=Math.ceil(Math.hypot(c-a,d-b)/2);
  for(let k=0;k<=count;k++){
    const x=a+(c-a)*k/count,z=b+(d-b)*k/count,y=land.heightAt(x,z);
    assert.ok(y>land.waterAt(x,z));
    const n=queryArea(set,x-3,z-3,x+3,z+3,near);
    for(let j=0;j<n;j++){
      const s=near[j];
      if(s.maxY>y+.5&&s.minY<y+4)assert.ok(!covers(s,x,z,3),'obstructed roadway at '+[x,z]);
    }
    samples++;
  }
}
assert.equal(land.bridges.length,3);
for(const {x,z} of land.bridges){
  assert.ok(land.visualHeightAt(x,z)<land.waterAt(x,z));
  for(const u of [x-8,x,x+8]){
    for(let v=z-49;v<=z+49;v++)assert.ok(Math.abs(land.heightAt(u,v)-3)<.05);
    for(const v of [z-48,z+48])assert.ok(Math.abs(land.visualHeightAt(u,v)-3)<.05);
  }
}

function triangles(geo){
  if(!geo)return 0;
  const {attributes,index}=geo;
  for(const attr of Object.values(attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(index.array.every(i=>i<attributes.position.count));
  geo.dispose();
  return index.count/3;
}
const roofs=plan.parts.filter(p=>p.gable);
assert.ok(roofs.length>=60);
for(const part of roofs){
  const {x,z,hx,hz,y1}=part.blocks[0],{across,rise}=part.gable;
  const s=set.list.find(s=>s.group===part.group&&s.roofProfile);
  assert.ok(s);
  assert.ok(Math.abs(surfaceY(s,x,z)-y1-rise)<.001);
  assert.ok(Math.abs(surfaceY(s,x+(across?hx:0),z+(across?0:hz))-y1)<.001);
  assert.ok(triangles(timberPiece(part,true))>triangles(timberPiece(part,false)));
}
assert.ok(plan.trees.length>10000);
const firs=plan.trees.slice(0,150);
const close=conifers(firs),far=conifers(firs,false),again=conifers(firs.slice(7));
assert.ok(close.isInstancedMesh&&close.count===firs.length&&far.count===close.count);
assert.equal(again.geometry,close.geometry);
assert.equal(again.customDepthMaterial,far.customDepthMaterial);
assert.deepEqual(close.instanceMatrix.array,far.instanceMatrix.array);
assert.deepEqual(again.instanceColor.array,close.instanceColor.array.slice(21));
for(const [i,t] of firs.entries()){
  const m=close.instanceMatrix.array.subarray(16*i,16*i+16);
  assert.ok(Math.hypot(m[12]-t.x,m[13]-t.y,m[14]-t.z)<.001);
  assert.ok(m.every(Number.isFinite)&&Math.abs(m[5]-t.h)<.001);
}
const stand=new Group();
const row=[0,81,117,282].map(x=>({...firs[0],x,z:0}));
plantFirs(stand,row,true);
const grade=(x,low=false,other=null)=>{
  stand.userData.firs({x,z:0},other,low);
  return stand.children.map(o=>o.count);
};
assert.deepEqual(grade(0),[1,1,2]);
assert.deepEqual(grade(11),[1,2,1]);
assert.deepEqual(grade(0),[1,2,1]);
assert.deepEqual(grade(0,false,{x:280,z:0}),[0,3,1]);
assert.deepEqual(grade(0,true),[1,0,3]);
const stable=stand.children[2].instanceMatrix.version;
grade(0,true);
assert.equal(stand.children[2].instanceMatrix.version,stable);
const small=triangles(far.geometry),full=triangles(close.geometry),middle=triangles(stand.children[2].geometry);
assert.ok(middle>small&&middle<full);
assert.ok(small>0&&small<=12&&full>small*2&&full<=640);
console.log(firs.length,'instances per draw,',full,middle,small,'triangles by detail level');
let high=0,low=0;
for(let x=-1400;x<1400;x+=200)for(let z=-1400;z<1400;z+=200){
  const area={x,z,w:200,l:200};
  high+=triangles(timberDetail(area,plan,true));
  low+=triangles(timberDetail(area,plan,false));
}
assert.ok(high>low&&low>0);
console.log('Timberfall',samples,'road samples,',roofs.length,'collidable roofs,',plan.trees.length,'firs,',
  high,'industrial and shore triangles at full detail,',low,'at distance');
