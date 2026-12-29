import {deckAt} from '../src/stages/crossroads/deck.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {routes,route,sample} from '../src/stages/crossroads/routes.js';
import {ramps,roads} from '../src/stages/crossroads/connections.js';
import {createFighter} from '../src/core/fighter.js';
import {FIGHTERS} from '../src/config/fighters.js';
import {moveBody} from '../src/physics/body.js';
import {groundAt} from '../src/physics/queries.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadElmWorld();console.log('loaded');
const p=elmWorld('Undercliff Road'),set=p.colliders;
console.log('built',set.list.length,p.structures.length,p.transit.starts.size);
const lines=[...routes.map(r=>[r.name,r]),...roads.filter(([n])=>
  /^(691-[EW]|71-N|UNDERCLIFF RD|15-S|91-S|95-S)$/.test(n)).map(([n,,a])=>[n,route(a,9)]),
  ...ramps.map(([n,,a])=>[n,route(a,7)])];
// Include the geometry on the far side of each former dataset cut.
for(const {k,id,parts,first,join} of p.crossings.extensions){
 const run=first?parts.slice(0,join):parts.slice(join);
 const path=[run[0].a,...run.map(s=>s.b)].map(([x,z])=>[x,z]);
 lines.push(['extension-'+id+'-'+k,route(path,9)]);
}
const throughPath=p.crossings.through[0].way.p.map(([x,z])=>[x,z]);
lines.push(['through-00136',route(throughPath,9)]);
// Without the New York map the Connecticut roads end at a breakable closure on the state line. Start past the barrier.
const closures=p.interstate.signs.filter(s=>s.border&&s.sub.endsWith('ROAD ENDS'));
const opening=({x,z})=>closures.some(s=>Math.hypot(s.x-x,s.z-z)<60)?5:0;
assert.equal(closures.length,2);
let count=0,total=0,recoveries=0;
for(const [name,r] of lines){
 const from=opening(sample(r,0));
 const a=sample(r,from),b=createFighter(FIGHTERS.hellblock,a.x,set.land.heightAt(a.x,a.z),a.z,a.yaw).body;
 const deck=deckAt(p,a.x,a.z,a.dx,a.dz);
 b.y=deck?.y??groundAt(set,b.x,b.z,b.y,1,1,{}).y;b.grounded=true;
 let problems=0,prev=-20,peak=0,offset=0;
 const fail=[];
 for(let d=from;d<r.len;d+=1){
  const q=sample(r,Math.min(r.len,d+1));
  const lane=deckAt(p,q.x,q.z,q.dx,q.dz,b.y);
  let target=0;
  if(lane&&Math.abs(lane.y-b.y)<1.3){
   const by=Math.sign(lane.across)*Math.max(0,Math.abs(lane.across)-Math.max(0,lane.s.width-2.15));
   target=by*Math.sign(q.dx*lane.s.u+q.dz*lane.s.v);
  }
  offset+=Math.max(-.22,Math.min(.22,target-offset));
  q.x-=offset*q.dz;q.z+=offset*q.dx;
  const x=q.x-b.x,z=q.z-b.z,s=Math.min(1,1.5/(Math.hypot(x,z)||1)),old=b.y;
  b.yaw=q.yaw;b.vx=x*s*20;b.vz=z*s*20;b.vy-=b.weight*.05;
  moveBody(set,b,.05);
  peak=Math.max(peak,Math.abs(b.y-old));
  if(![b.x,b.y,b.z].every(Number.isFinite))throw Error(name+' nonfinite');
  if(Math.hypot(b.x-q.x,b.z-q.z)>3){
   problems++;
   const shape=b.wall.shape;
   if(d-prev>6)fail.push([d,Math.round(q.x),Math.round(q.z),(shape?.road?'d'+shape.road:shape?.guard?
     'g'+shape.guard:null)??(shape?.rings?'bld':shape?.hx?.toFixed(1))]);
   prev=d;
   Object.assign(b,{x:q.x,z:q.z,y:lane?.y??groundAt(set,q.x,q.z,set.land.heightAt(q.x,q.z),1,.45,{}).y,vy:0});
  }
 }
 total+=r.len;
 if(problems){recoveries+=problems;count++;}
 console.log(JSON.stringify([name,r.len.toFixed(1),problems,peak.toFixed(2),fail]));
}
console.log({count,total,recoveries});
if(count)throw Error(count+' paths exceeded three metres of tracking error');
