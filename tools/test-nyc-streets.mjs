import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadNYC,nycData} from '../src/stages/nyc/atlas.js';
import {nycStarts} from '../src/stages/nyc/world.js';
import {worldByName} from '../src/stages/world/registry.js';
import {createWorld,addFighter,placeFighter,stepWorld} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {covers} from "../src/physics/colliders.js";

global.fetch=async url=>new Response(fs.readFileSync(url));
await loadNYC();
const data=nycData(),p=worldByName(nycStarts[0][0])(),land=p.colliders.land;
assert.equal(data.stats.buildings,data.xs.length);
assert.equal(data.stats.roads,data.roads.length);
assert.equal(p.stations.size,496);
assert.equal(p.plan.starts.length,6);
const w=createWorld(42,p),f=addFighter(w,'hellblock'),cmd=createCommand();
w.hero=f;
placeFighter(w,f,-34,land.heightAt(-34,4),4,-.506);
p.colliders.ensureArea(-225,-225,225,225);
const rooms=p.structures.filter(s=>s.room);
assert(rooms.length>100);
console.log('Ground floor bays in six by six streamed Midtown tiles',rooms.length);
for(const s of rooms){
 const {entry:[x,z],normal:[a,b]}=s.room;
 for(const d of [1,3,5]){
  assert(!covers(s.shapes[1],x-a*d,z-b*d,.8));
  assert(covers(s.shapes[0],x-a*d,z-b*d,0));
 }
}
const waiting=new Map(),resumed=new Set();
for(let i=0;i<860;i++){
 stepWorld(w,[cmd]);
 for(const a of p.fleet.cars){
  if(a.red&&!waiting.has(a))waiting.set(a,[a.x,a.z]);
  if(!a.red&&waiting.has(a)){
   const [x,z]=waiting.get(a);
   if(Math.hypot(a.x-x,a.z-z)>1)resumed.add(a);
  }
 }
}
console.log('Cars',p.fleet.cars.length,'stopped on red',waiting.size,'continued',resumed.size);
assert(resumed.size);
const taxi=p.fleet.cars.find(a=>a.taxi&&!a.crash);
assert(taxi);
w.ruin.hurt(taxi.x,taxi.y+.8,taxi.z,.35,10000,null);
assert(taxi.ruin.down);
const prop=p.structures.find(s=>s.prop&&!s.ruin.down);
assert(prop);
w.ruin.hurt(prop.prop.x,prop.prop.y+.5,prop.prop.z,.22,10000,null);
assert(prop.ruin.down);
let driven=0;
for(const s of rooms.filter(s=>Math.hypot(...s.room.entry)<180).slice(0,20)){
 const {entry:[x,z],normal:[a,b],floor,name}=s.room;
 placeFighter(w,f,x+a*4,land.heightAt(x+a*4,z+b*4),z+b*4,Math.atan2(-a,-b));
 cmd.throttle=1;
 for(let j=0;j<40;j++)stepWorld(w,[cmd]);
 const depth=(x-f.body.x)*a+(z-f.body.z)*b;
 if(depth>1&&Math.abs(f.body.y-floor)<1.2&&!s.ruin.down){
  console.log('Drove in',name,depth.toFixed(2));driven++;
 }
}
assert(driven>=3);
const shop=rooms.find(s=>!s.ruin.down),r=shop.room;
w.ruin.hurt(r.entry[0],r.ceil+.1,r.entry[1],.3,10000,null);
assert(shop.ruin.down);
p.blocks.trim(true);
for(const s of [prop,shop])assert(p.blocks.get(s.id-20000000).ruin.down);
console.log('PASS: signals, taxi damage, store entry, persistent building and fixture destruction');
