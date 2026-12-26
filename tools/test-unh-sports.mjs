// Test field access on the loaded city, including the CT tile boundary and stadium entry gaps.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createBody,moveBody } from '../src/physics/body.js';
import { DRIVE } from '../src/config/drive.js';
import { ROBOT } from '../src/config/robot.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { unhSportsMesh } from '../src/render/world/unh-sports.js';
import { covers,queryArea } from '../src/physics/colliders.js';

const fetcher=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=fetcher;}
const {unhSports:site,colliders:set}=elmWorld();
assert.deepEqual(site.halls.map(h=>h.id),[1194467,1215509]);
assert.equal(site.shelters.length,4);
assert.equal(site.goals.length,2);
assert.equal(site.nets.length,6);
assert.equal(site.stands.length,7);
assert.equal(site.boards.length,3);
for(const obj of [...site.goals,...site.nets,...site.lamps]){
  const {x,z,y}=obj,out=[];
  const n=queryArea(set,x-.1,z-.1,x+.1,z+.1,out);
  assert(out.slice(0,n).some(s=>s.minY<y+.12&&s.maxY>y+.8&&covers(s,x,z,0)));
}
const counts=[];
for(const detail of [false,true]){
  const g=unhSportsMesh(site,detail);
  counts.push(g.index.count/3);
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  g.dispose();
}
assert(counts[1]>counts[0]&&counts[0]>0);
function traverse(route,{radius,height,step,axle=0,snap}){
  const [x,z]=route[0];
  const actor=createBody(x,set.land.heightAt(x,z),z);
  Object.assign(actor,{radius,height,step,axle,snap});
  for(const [a,b] of route.slice(1)){
    const ticks=120+Math.ceil(8*Math.hypot(a-actor.x,b-actor.z));
    for(let i=0;i<ticks;i++){
      const dx=a-actor.x,dz=b-actor.z,d=Math.hypot(dx,dz);
      if(d<.084)break;
      const speed=Math.min(10,d*60);
      actor.yaw=Math.atan2(dx,dz);
      actor.vx=speed*dx/d;actor.vz=speed*dz/d;actor.vy-=.5;
      moveBody(set,actor,1/60);
    }
    assert(Math.hypot(a-actor.x,b-actor.z)<.12,'UNH sports route obstructed at '+actor.x+', '+actor.z);
    assert(Number.isFinite(actor.y));
  }
}
const routes={
  football:[[43,42.3],[34,42.3],[20,36],[0,0],[-15,-30],[-30,-43],[-50,-43]],
  baseball:[[25,10],[16,13],[27,27],[45,41],[60,70],[34,90]],
  softball:[[-20,8],[-10,10],[-23,32],[-32,45]],
  tennis:[[0,-46],[0,-35],[0,-28]],
};
for(const [name,path] of Object.entries(routes)){
  const {x,z,yaw}=site[name],a=Math.cos(yaw),b=Math.sin(yaw);
  const route=path.map(([u,v])=>[x+u*a+v*b,z-u*b+v*a]);
  for(const spec of [DRIVE,ROBOT]){
    traverse(route,spec);
    traverse(route.slice().reverse(),spec);
  }
}
console.log('UNH North Campus',counts,'triangles, all four surfaces crossed both ways in car and robot form.');
