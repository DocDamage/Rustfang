import fs from 'node:fs';
import {loadOrlando} from '../src/stages/world/grift-orlando.js';
import assert from 'node:assert/strict';
import {griftworld} from '../src/stages/world/griftworld.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {openGround} from '../src/stages/world/plan.js';
import {courses} from '../src/stages/world/grift-coasters.js';
import {thrills} from '../src/stages/world/grift-thrills.js';

global.fetch=async url=>new Response(fs.readFileSync(url));
await loadOrlando();
const p=griftworld(),w=createWorld(55,p),f=addFighter(w,'hellblock'),cmd=createCommand();
const {minX,maxX,minZ,maxZ}=p.parkBounds;
assert.equal((maxX-minX)*(maxZ-minZ),10240000);
assert.equal(p.trains.filter(r=>!r.rail).length,1+courses.length);
assert.deepEqual(new Set(p.thrills.map(a=>a.thrill.type)),new Set(thrills));
assert(p.orlando&&p.structures.length>69000);
const approaches=p.roads.filter(r=>r.entrance);
assert.equal(approaches.length,8);
console.log('Orlando',p.structures.length,'buildings',p.trees.length,'trees',
  p.structures.filter(s=>s.arcade).length,'galleries');
for(const {path:[start,end]} of approaches){
  const link=p.roads.find(r=>r.name&&r.path.includes(end));
  assert(link);console.log('Connected',start,end,link.name);
}
let blocked=0,meters=0;
for(const {path:[[x,z],[u,v]]} of p.roads.filter(r=>r.name===undefined)){
  const d=Math.hypot(u-x,v-z);
  for(let j=0;j<=d;j++){
    const X=x+(u-x)*j/d,Z=z+(v-z)*j/d;
    if(!openGround(p,X,Z,3)){
      if(blocked++<12)console.log('blocked',X,Z);
    }
    meters++;
  }
}
console.log('Road probes',meters,'blocked',blocked);
assert.equal(blocked,0);
const seen=new Map(p.trains.map(r=>[r,new Set()]));
const end=Math.max(...p.trains.map(r=>r.length/r.speed));
const first=p.thrills.map(a=>a.thrill.pods[0].cx);
for(let t=0;t<=end+.1;t+=.04){
  p.moveRides(t);
  for(const r of p.trains){
    for(const {shape:s} of r.cars)assert([s.cx,s.cz,s.minY,s.maxY].every(Number.isFinite));
    seen.get(r).add(r.cars[0].segment);
  }
}
for(const [r,stations] of seen){
  console.log(r.title??(r.rail?'Shuttle':'Panic Pier'),r.length.toFixed(1),stations.size,r.n);
  assert.equal(stations.size,r.n);
}
p.thrills.forEach((a,i)=>assert(Math.abs(a.thrill.pods[0].cx-first[i])>.001));
console.log('Coaster meters',p.trains.reduce((n,r)=>n+(r.rail?0:r.length),0));
cmd.throttle=1;
for(const {path:[[x,z],[u,v]]} of approaches){
  const angle=Math.atan2(x-u,z-v),distance=Math.hypot(x-u,z-v);
  const land=p.colliders.land;
  placeFighter(w,f,u,land.heightAt(u,v),v,angle);
  let frames=0;
  while(Math.hypot(f.body.x-x,f.body.z-z)>3&&frames++<distance*8+180){
    stepWorld(w,[cmd]);assert(!f.body.wall.hit);
  }
  assert(Math.hypot(f.body.x-x,f.body.z-z)<=3);
  const axis=Math.abs(x)>1600,sign=Math.sign(axis?x:z);
  // Reorient at the turn from the street connector onto the park boulevard.
  placeFighter(w,f,x,land.heightAt(x,z),z,Math.atan2(axis?-sign:0,axis?0:-sign));
  let steps=0;
  while((axis?f.body.x:f.body.z)*sign>420&&steps<5000){
    stepWorld(w,[cmd]);steps++;
    assert(!f.body.wall.hit);
  }
  console.log('Drive',x,z,frames,steps,f.body.x.toFixed(1),f.body.z.toFixed(1));
  assert(steps<5000);
}
