import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadRio} from '../src/stages/rio/atlas.js';
import {rioWorld} from '../src/stages/rio/world.js';
import {hillsideStarts} from '../src/stages/rio/communities.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {ACT,createCommand} from '../src/core/input/actions.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadRio();
const p=rioWorld('Rio · Trem do Corcovado'),w=createWorld(42,p),f=addFighter(w,'hellblock');
const cmd=createCommand(),land=p.colliders.land;
function tick(action=0){cmd.pressed=action;stepWorld(w,[cmd]);}
assert.equal(p.services.length,4);
for(const {stops,leg,points,car} of p.services){
  for(const r of stops){
    const to=stops[1-r.index],start=r.index*leg;
    w.time=start+.05;p.moveRides(w.time);
    placeFighter(w,f,r.x,r.y,r.z,0);
    tick(ACT.horn);
    assert.equal(f.passenger?.ride.label,r.label);
    for(const fraction of [.22,.5,.91]){
      w.time=start+leg*fraction;
      for(let i=0;i<10;i++)tick();
      assert(f.passenger&&Math.abs(car.shape.cx-f.body.x)<.01);
      assert(Math.hypot(f.body.x-r.x,f.body.z-r.z)>10);
    }
    w.time=start+leg+.05;tick();
    assert(!f.passenger&&Math.hypot(f.body.x-to.x,f.body.z-to.z)<6);
    console.log('Arrived',r.label,Math.round(points.at(-1).d),'plan metres');
  }
}
const bores=p.bores.sort((a,b)=>b.points.at(-1).d-a.points.at(-1).d);
assert.equal(bores.flatMap(s=>s.ways).length,p.roads.filter(r=>r.flag===2).length);
let count=0,offset=0;
for(const {points} of bores)for(const a of points){
  const y=land.heightAt(a.x,a.z);
  assert(Number.isFinite(y));
  if(Math.abs(y-a.y)>.5){offset++;console.log("Overlap",a.x,a.z,y,a.y);}
  count++;
}
console.log(bores.length,'bores,',count,'profile samples,',offset,'overlaps >0.5 m');
assert.equal(offset,0);
cmd.throttle=1;
for(const {road,points} of bores.slice(0,6)){
  const a=points[10],b=points[11];
  placeFighter(w,f,a.x,a.y+.05,a.z,Math.atan2(b.x-a.x,b.z-a.z));
  for(let i=0;i<60;i++)tick();
  const distance=Math.hypot(f.body.x-a.x,f.body.z-a.z);
  console.log(road.name,Math.round(distance),'m',f.body.y-a.y);
  assert(distance>4&&Math.abs(f.body.y-a.y)<5);
}
const major=p.roads.filter(r=>r.kind==='motorway'||r.kind==='trunk'||r.kind?.endsWith('_link'));
let length=0;
for(const road of major){
  assert(road.lanes>0&&road.width>0);
  for(let j=1;j<road.path.length;j++){
    const [x,z]=road.path[j],[a,b]=road.path[j-1];
    assert(Number.isFinite(land.heightAt(x,z)));
    length+=Math.hypot(x-a,z-b);
  }
}
console.log(major.length,'motorway, trunk and link ways',Math.round(length),'m',
  p.parts.filter(a=>a.pier).length,'piers');
for(const type of ['motorway','trunk','motorway_link','trunk_link']){
  const routes=major.filter(r=>r.kind===type&&!r.flag);
  const sections=routes.flatMap(r=>r.path.slice(1).map(([x,z],i)=>{
    const [a,b]=r.path[i];
    return {x:a,z:b,dx:x-a,dz:z-b,l:Math.hypot(x-a,z-b)};
  })).sort((a,b)=>b.l-a.l);
  for(const {x,z,dx,dz} of sections.slice(0,4)){
    const X=x+dx*.35,Z=z+dz*.35;
    placeFighter(w,f,X,land.heightAt(X,Z)+.05,Z,Math.atan2(dx,dz));
    for(let j=0;j<60;j++)tick();
    const d=Math.hypot(f.body.x-X,f.body.z-Z);
    console.log(type,X,Z,Math.round(d),'m');
    assert(d>4);
  }
}
const seen=new Set();
for(const [name,x,z] of hillsideStarts){
  p.colliders.ensureArea(x-180,z-180,x+180,z+180);
  const list=p.structures.filter(s=>s.room&&Math.hypot(s.room.door[0]-x,s.room.door[1]-z)<180);
  for(const s of list)seen.add(s.room.kind);
  console.log(name,list.length,'rooms within 180 m');
}
assert.equal(seen.size,4);
const s=p.structures.find(s=>s.room&&!s.ruin.down);
for(const [x,z,yaw] of [[17952.25,-6699.875,-Math.PI/2],[18143.504,-6715.43,1.52]]){
  placeFighter(w,f,x,land.heightAt(x,z)+.03,z,yaw);
  for(let j=0;j<39;j++)tick();
  assert((f.body.x-x)*Math.sin(yaw)>6,'Vehicle blocked at doorway');
  console.log('doorway',x,z,'to',f.body.x,f.body.z,f.body.y);
}
assert(s.shapes.every(q=>w.ruin.byShape.get(q)===s.ruin));
const item=s.shapes.at(-1);
w.ruin.hurt(item.cx,item.maxY,item.cz,.22,20000,null);
assert(s.ruin.down);
const {stops,car}=p.services[0],r=stops[0];
w.time=0;p.moveRides(0);
placeFighter(w,f,r.x,r.y,r.z,0);tick(ACT.horn);
assert(f.passenger);
w.ruin.hurt(car.shape.cx,car.shape.maxY-1,car.shape.cz,.4,20000,null);
tick();
assert(car.ruin.down&&!f.passenger);
console.log('PASS: boarding, both directions, arrival, tunnel driving, furniture and vehicle damage');
