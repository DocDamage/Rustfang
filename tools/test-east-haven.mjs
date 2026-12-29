import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import assert from 'node:assert/strict';
import {eastStarts} from '../src/stages/crossroads/east-haven.js';
import fs from 'node:fs';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {route,sample} from '../src/stages/crossroads/routes.js';
import {createFighter} from '../src/core/fighter.js';
import {FIGHTERS} from '../src/config/fighters.js';
import {moveBody} from '../src/physics/body.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadElmWorld();console.log('loaded');
const p=elmWorld('East Haven Center'),set=p.colliders;
const w=createWorld(788,p),f=addFighter(w,'hellblock'),cmd=createCommand();
// Isolate the streets themselves. Traffic would shunt a car that starts in its way.
p.transit.cars.length=0;
const {streets,buildings,trees}=p.eastHaven;
console.log({buildings,trees,pitched:p.eastHaven.pitched,roads:streets.length,starts:p.transit.starts.size});
assert.equal(streets.length,136);
for(const [name] of eastStarts)assert.equal(p.transit.starts.get(name).length,6);
const street=name=>streets.find(s=>s.name===name).path;
const corridor=['100-N','142-E','337-E','COE AV','COSEY BEACH AV'].map(street);
// Check topology with the actual vertices. No connectors across street gaps.
const points=corridor.slice(1).map((line,i)=>{
 const shared=line.filter(([x,z])=>corridor[i].some(([a,b])=>a===x&&b===z));
 assert.equal(shared.length,1);
 return shared[0];
});
const chain=[];
for(let i=1;i<4;i++){
 const line=corridor[i];
 const ends=[points[i-1],points[i]].map(([x,z])=>line.findIndex(([u,v])=>x===u&&z===v));
 const part=line.slice(Math.min(...ends),Math.max(...ends)+1);
 if(ends[0]>ends[1])part.reverse();
 chain.push(...part.slice(chain.length?1:0));
}
const centerToBeach=route(chain,9);
assert(centerToBeach.len>3400&&centerToBeach.len<3900);
console.log('shared junctions',points,'Green to Cosey Beach Avenue',centerToBeach.len);
let hits=0,failures=0,recoveries=0,total=0,tests=0;
const field=p.colliders.land;
for(const [ix,{name,path}]of streets.entries()){
 const r=route(path,9);
 total+=r.len;
 const a=sample(r,0),b=createFighter(FIGHTERS.hellblock,a.x,field.heightAt(a.x,a.z),a.z,a.yaw).body;
 b.grounded=true;
 let resets=0,peak=0;
 for(let d=0;d<r.len;d++){
  const q=sample(r,Math.min(r.len,d+1)),old=b.y;
  b.yaw=q.yaw;b.vx=(q.x-b.x)*20;b.vz=(q.z-b.z)*20;b.vy-=b.weight*.05;
  moveBody(set,b,.05);
  peak=Math.max(peak,Math.abs(b.y-old));
  assert([b.x,b.y,b.z].every(Number.isFinite));
  if(Math.hypot(b.x-q.x,b.z-q.z)>2){
   if(!resets)console.log('reset',ix,name,d,q.x,q.z,b.wall.shape?.road,b.wall.shape?.group);
   resets++;recoveries++;
   Object.assign(b,{x:q.x,z:q.z,y:field.heightAt(q.x,q.z),vy:0});
  }
 }
 const travel=[];
 for(const t of [0,.5,1]){
  const start=t*Math.max(0,r.len-12),q=sample(r,start);
  placeFighter(w,f,q.x,field.heightAt(q.x,q.z),q.z,q.yaw);
  cmd.throttle=.82;
  for(let j=0;j<44;j++){
   const target=sample(r,Math.min(r.len,start+6+Math.hypot(f.body.x-q.x,f.body.z-q.z)));
   const angle=f.yaw-Math.atan2(target.x-f.body.x,target.z-f.body.z);
   cmd.moveX=Math.max(-1,Math.min(1,2*Math.atan2(Math.sin(angle),Math.cos(angle))));
   stepWorld(w,[cmd]);if(f.body.wall.hit){if(!j||j%10===0)console.log("hit",ix,t,j,
     f.body.wall.shape?.group,f.body.wall.shape?.hx);hits++;}
  }
  const dist=Math.hypot(f.body.x-q.x,f.body.z-q.z);
  if(!(dist>2)){failures++;console.log('blocked',ix,name,t,dist);}
  travel.push(+dist.toFixed(2));tests++;
 }
 console.log(JSON.stringify([ix,name,+r.len.toFixed(3),...travel,resets,+peak.toFixed(3)]));
}
console.log({total,tests,hits,failures,recoveries});
assert.equal(recoveries+failures+hits,0);
