import assert from 'node:assert/strict';
import {griftworld} from '../src/stages/world/griftworld.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {openGround} from '../src/stages/world/plan.js';
import {courses} from '../src/stages/world/grift-coasters.js';
import {thrills} from '../src/stages/world/grift-thrills.js';

const p=griftworld(),w=createWorld(55,p),f=addFighter(w,'hellblock'),cmd=createCommand();
const {minX,maxX,minZ,maxZ}=p.parkBounds;
assert.equal((maxX-minX)*(maxZ-minZ),10240000);
assert.equal(p.trains.filter(r=>!r.rail).length,1+courses.length);
assert.deepEqual(new Set(p.thrills.map(a=>a.thrill.type)),new Set(thrills));
let blocked=0,meters=0;
for(const {path:[[x,z],[u,v]]} of p.roads){
  const d=Math.hypot(u-x,v-z);
  for(let j=18;j<d-18;j++){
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
for(const axis of [0,1])for(const sign of [-1,1])for(const lane of [-155,155]){
  const x=axis?sign*1770:lane,z=axis?lane:sign*1770;
  placeFighter(w,f,x,0,z,Math.atan2(axis?-sign:0,axis?0:-sign));
  let steps=0;
  while((axis?f.body.x:f.body.z)*sign>420&&steps<5000){
    stepWorld(w,[cmd]);steps++;
    assert(!f.body.wall.hit);
  }
  console.log('Drive',x,z,steps,f.body.x.toFixed(1),f.body.z.toFixed(1));
  assert(steps<5000);
}
