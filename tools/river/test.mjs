import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadElmWorld,elmWorld} from '../../src/stages/elm-city/world-data.js';
import {loadWestchester} from '../../src/stages/crossroads/westchester.js';
import {loadNYC} from '../../src/stages/nyc/atlas.js';
import {worldByName} from '../../src/stages/world/registry.js';
import {selectGate} from '../../src/stages/crossroads/join.js';
import {approaches} from '../../src/stages/river/approaches.js';
import {places} from '../../src/stages/river/places.js';
import {openGround} from '../../src/stages/world/plan.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../../src/core/sim.js';
import {createCommand,ACT} from '../../src/core/input/actions.js';
import {covers,queryArea} from '../../src/physics/colliders.js';
import {coastMesh} from '../../src/render/world/coast-view.js';
import {deckAt} from '../../src/stages/crossroads/deck.js';
import {sample,route} from '../../src/stages/crossroads/routes.js';
globalThis.fetch=async u=>new Response(fs.readFileSync(u));
await loadElmWorld();
const connected=process.argv.includes('--connected');
if(connected)await Promise.all([loadWestchester(),loadNYC()]);
const p=connected?worldByName('Foxwoods Resort Casino')():elmWorld('Foxwoods Resort Casino');
assert.equal(p.name,'Foxwoods Resort Casino');
assert.equal(!!p.nycPlan,connected);
const land=p.colliders.land;
console.log('Connected',connected,'blocks',p.river.entries.length,'streets',p.river.roads.length);
assert(land.waterAt(69148,-8911)>land.heightAt(69148,-8911));
assert(p.riverVenues.length===16);
const w=createWorld(571,p),f=addFighter(w,'hellblock'),cmd=createCommand();
w.calm=true;cmd.throttle=.75;
const problems=[];
function drive(name,x,z,yaw,n=42,y=land.heightAt(x,z)){
 placeFighter(w,f,x,y,z,yaw);
 let hits=0;
 for(let j=0;j<n;j++){
  stepWorld(w,[cmd]);
  if(f.body.wall.hit)hits++;
 }
 const dist=(f.body.x-x)*Math.sin(yaw)+(f.body.z-z)*Math.cos(yaw);
 console.log(name,Math.round(x),Math.round(z),y.toFixed(1),dist.toFixed(1),'m',hits,'contacts');
 if(!(Number.isFinite(f.body.y)&&dist>3))problems.push(name);
}
for(const {name} of places){
 assert(worldByName(name));
 selectGate(p,name);
 assert.equal(p.name,name);
 assert.equal(p.plan.starts.length,6);
 for(const [x,z] of p.plan.starts)assert(openGround(p,x,z,2.5),name);
 for(const pose of p.plan.starts){
  drive(name,...pose);
  for(const {a} of p.riverVenues)assert(!a.ruin.down,name+' spawn destroyed '+a.destination.name);
 }
}
for(const b of p.riverVenues){
 assert(b.a.ruin?.shapes.length>0,b.a.label);
 // No hotel wing or adjacent hall may protrude onto another venue's floor.
 const {name,W,D}=b.a.destination;
 const near=[];
 for(let u=-W+3;u<W-2;u+=3)for(let v=-D+3;v<D-2;v+=3){
  const [x,z]=b.at(u,v),n=queryArea(p.colliders,x-1,z-1,x+1,z+1,near);
  for(let i=0;i<n;i++){
   const s=near[i];
   if(s.minY>=b.y+6||s.maxY<=b.y+1||b.a.collision.includes(s)||!covers(s,x,z,.2))continue;
   assert(!p.coast.some(c=>c.collision.includes(s)),name+' overlapping fixture '+s.cx+','+s.cz);
  }
 }
 const mesh=coastMesh([b.a],true);
 assert(mesh.attributes.position.array.every(Number.isFinite));mesh.dispose();
}
const cars=p.coast.filter(a=>a.parked);
assert.equal(new Set(cars.map(a=>a.parked.style)).size,3);
const trim=p.coast.filter(a=>a.scaleModel||a.hull||a.pier||a.gantry||a.parked);
assert.equal(trim.filter(a=>a.gantry).length,3);
assert.equal(trim.filter(a=>a.hull).length,4);
for(const detail of [false,true]){
 const batch=coastMesh(trim,detail);
 for(const key of ['normal','position','uv'])assert(batch.attributes[key].array.every(Number.isFinite));
 batch.dispose();
}
console.log('PASS close and distant harbor trim and',cars.length,'parked cars');
for(const id of [27178417,44051778,45121498,506901725,659449458]){
 const r=p.inland.streets.find(r=>r.id===id),line=route(r.path,1);
 const q=sample(line,line.len*.5);
 const d=deckAt(p,q.x,q.z,q.dx,q.dz);
 assert(d&&d.y>.1,r.name);
 drive(r.name+' '+r.id,q.x,q.z,q.yaw,72,d.y);
}
for(const [name,,path] of approaches){
 const line=route(path,0);
 const blocked=[];
 for(let d=0;d<line.len;d+=2){
  const {x,z}=sample(line,d);
  if(!openGround(p,x,z,1.5))blocked.push([Math.round(x),Math.round(z)]);
 }
 console.log(name,blocked.length,'approach obstructions',blocked[0]??'',blocked.at(-1)??'');
 if(blocked.length)problems.push(name);
}
assert.deepEqual(problems,[]);
console.log('PASS',places.length*6,'spawns and five bridge drives');
// Exercise entry and exit through the real simulation, with the combined
// street, damage and club systems installed. Avoid relying on frame rate.
w.calm=false;cmd.throttle=0;
function hit(pressed=0){
 cmd.pressed=pressed;stepWorld(w,[cmd]);cmd.pressed=0;
}
for(const b of p.riverVenues){
 const a=b.a;
 if(!a.concertRig)continue;
 function visit(u,v){
  const [x,z]=b.at(u,v);
  placeFighter(w,f,x,b.y+.05,z,a.angle+Math.PI);
  hit();hit(ACT.horn);
 }
 if(a.cabinets){
  visit(14,5);assert.equal(w.river.game?.type,'slots');hit(ACT.horn);
  const before=w.river.wallet.rounds;
  hit(ACT.jump);assert.equal(w.river.wallet.rounds,before+1);
  visit(18,35);assert.equal(w.river.menu,'table');hit(ACT.jump);
 }
 visit(0,a.concertRig.z+10.9);
 assert(w.river.room===a,a.destination.name);
 assert(w.river.show,a.destination.name);
 hit(ACT.taunt);assert.equal(w.river.show.view,1);
 hit(ACT.jump);assert.equal(w.river.menu,null);
}
w.calm=true;
console.log('PASS interactive casino and performance triggers across all 14 venues');
// A nearby streamed building must retain damage through eviction and return.
const [slot]=p.blocks.centers.find(([id,x,z])=>id<0&&Math.hypot(x-19869,z+51064)<300);
const block=p.blocks.get(slot),[u,v]=block.polygons[0][0][0];
w.ruin.hurt(u,block.roof-.25,v,4,1800,f);
assert(block.ruin.down);
p.blocks.trim(true);
assert(p.blocks.get(slot).ruin.down);
for(const car of cars){
 const s=car.collision[0];
 assert(s&&car.ruin);
 w.ruin.hurt(s.cx,(s.minY+s.maxY)/2,s.cz,1.1,900,f);
 assert(car.ruin.down&&!car.collision.some(c=>p.colliders.list[c.index]===c));
}
console.log('PASS independent parked vehicle destruction');
for(const {a} of p.riverVenues){
 const shape=a.ruin.shapes[0];
 w.ruin.hurt(shape.cx,(shape.minY+shape.maxY)/2,shape.cz,1.1,900,f);
 assert(a.ruin.down,a.destination.name);
 assert(!a.collision.some(s=>p.colliders.list[s.index]===s),a.destination.name);
}
console.log('PASS streamed damage retention and all 16 venue collision removals');
