// Exercise the custom Gilded renderer and street layout separately from the common World Tour simulation.
import assert from 'node:assert/strict';
import { widePath, wideStreets } from '../src/ai/wide-route.js';
import { covers, queryArea } from '../src/physics/colliders.js';
import { Group } from 'three';
import { gildedDetail, gildedPiece } from '../src/render/world/gilded-view.js';
import { plantPalms } from '../src/render/world/palms.js';
import { gildedWorld } from '../src/stages/world/gilded-world.js';

const plan=gildedWorld(),set=plan.colliders,land=set.land,streets=wideStreets(set);
let routes=0,samples=0;
assert.equal(plan.plan.startDistricts.length,plan.districts.length);
for(const [i,starts] of plan.plan.startDistricts.entries()){
  const {name}=plan.districts[i],[x,z]=starts[0];
  assert.equal(starts.length,6,name);
  for(const [u,v] of starts.slice(1)){
    const path=widePath(streets,x,z,u,v);
    assert.ok(path.length>1,name+' route missing');
    // A search can return a partial path if it exceeds its budget.
    const [a,b]=path.at(-1);
    assert.ok(Math.hypot(a-u,b-v)<10,name+' route did not reach opponent');
    routes++;
  }
}

// At two-metre intervals test the carriageway width against the physical scene, including palm and lamp posts.
const near=[];
for(const {path,width} of plan.roads)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],length=Math.hypot(x-u,z-v),r=width/2;
  const steps=Math.ceil(length/2);
  for(let j=0;j<=steps;j++){
    const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps;
    for(const w of [-r,0,r]){
      assert.equal(land.waterAt(a+(v-z)*w/length,b-(u-x)*w/length),-Infinity,'road enters lake');
    }
    const n=queryArea(set,a-r,b-r,a+r,b+r,near);
    for(let k=0;k<n;k++){
      const shape=near[k];
      if(shape.minY>land.heightAt(a,b)+2.5)continue;
      assert.ok(!covers(shape,a,b,r),'blocked road near '+a+', '+b);
    }
    samples++;
  }
}

const chunks=new Map(),levels=new Map();
function groupAt(x,z){
  const a=Math.floor(x/200)*200,b=Math.floor(z/200)*200,key=a+','+b;
  if(!chunks.has(key))chunks.set(key,{x:a,z:b,w:200,l:200,trees:[],parts:[]});
  return chunks.get(key);
}
for(const item of plan.parts){
  groupAt(item.piece.x,item.piece.z).parts.push(item);
  for(const level of item.tower?.levels??[])levels.set(level.ring,level);
}
for(const t of plan.trees)groupAt(t.x,t.z).trees.push(t);
for(const shape of set.list){
  if(!shape.rings)continue;
  const ring=shape.rings[0],level=levels.get(ring);
  assert.ok(level,'unexpected prism');
  assert.deepEqual(ring.at(-1),ring[0],'open tower footprint');
  assert.equal(level.hi,shape.maxY);
  assert.equal(level.lo,shape.minY);
  levels.delete(ring);
}
assert.equal(levels.size,0,'tower tiers missing colliders');

function check(geometry,shared=false){
  if(!geometry)return;
  for(const attr of Object.values(geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(geometry.index.array.every(i=>i<geometry.attributes.position.count));
  if(!shared)geometry.dispose();
}
for(const group of chunks.values())for(const detail of [true,false]){
  for(const part of group.parts){
    const geometry=gildedPiece(part,detail);
    if(part.tower)assert.ok(geometry?.index.count>0);
    check(geometry);
  }
  if(group.trees.length){
    const cell=new Group();
    plantPalms(cell,group.trees,detail,detail?0:3,0);
    const [batch]=cell.children;
    assert.equal(batch.isInstancedMesh===true,!detail);
    assert.equal(batch.userData.palmCount,group.trees.length);
    check(batch.geometry,batch.isInstancedMesh);
    if(batch.isInstancedMesh){
      assert.ok(batch.instanceMatrix.array.every(Number.isFinite));
      batch.dispose();
    }
  }
  check(gildedDetail(group,plan,detail));
}
console.log(plan.name,routes+' routes',samples+' street samples',chunks.size+' chunks, both detail levels');
