import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { addFighter,createWorld,stepWorld } from '../src/core/sim.js';
import { startBout,rivalsOf } from '../src/core/line-up.js';
import { createCrew } from '../src/ai/crew.js';
import { createCommand } from '../src/core/input/actions.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { serviceMesh } from '../src/render/world/poplar-view.js';
import { DRIVE } from '../src/config/drive.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { loadElmWorld } from '../src/stages/elm-city/world-data.js';
import { FAIR_ENTRY } from '../src/stages/elm-city/fair-haven.js';
import { worldNames,worldByName } from '../src/stages/world/registry.js';
import { openGround } from '../src/stages/world/plan.js';

assert(!worldNames().includes(FAIR_ENTRY));
const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
assert(worldNames().includes(FAIR_ENTRY));
const plan=worldByName(FAIR_ENTRY)(),{poplar,grand,crossings,signs,junction}=plan.fairHaven;
const land=plan.colliders.land;
assert.equal(plan.name,FAIR_ENTRY);
assert.equal(plan.stage.id,'elm-city');
assert.deepEqual(junction,[1487.01,-25.554]);
assert.deepEqual(plan.fairHaven.center,[1620.597,-38.266]);
assert.deepEqual(crossings.map(s=>s.name),['River Street','Chapel Street','Saltonstall Avenue','Wolcott Street',
  'Exchange Street','Woolsey Street','Grand Avenue','Clay Street','Pine Street','Chatham Street','Lombard Street']);
assert.equal(signs.length,12);
for(const s of signs)assert.equal(land.coverAt(s.x,s.z),8);
assert(crossings.every(c=>signs.some(s=>s.name===c.name)));
assert.equal(plan.plan.startDistricts.length,1);
assert.equal(plan.plan.starts.length,6);
for(const [x,z] of plan.plan.starts)assert(openGround(plan,x,z,2.5));
// Towns further out use the same house fronts. Only Fair Haven's face a surveyed street line.
const homes=plan.structures.filter(s=>s.poplar?.streetX!==undefined);
assert.equal(homes.length,119);
assert.equal(homes.filter(s=>s.shapes[0].roofProfile).length,77);
const groups=new Set(plan.colliders.list.filter(s=>!s.rings&&s.hx===.79).map(s=>s.group));
assert(homes.every(s=>s.poplar.front&&groups.has(s.group)));
const shops=plan.structures.filter(s=>[1162467,1214840,1209681].includes(s.id));
assert.equal(shops.length,3);
const {poles}=plan.fairHaven;
for(const detail of [true,false]){
  for(const g of [buildingMesh(homes,detail),buildingMesh(shops,detail),serviceMesh(poles,detail)]){
    assert(g.attributes.position.count>0);
    for(const key of ['position','normal','uv'])assert(g.attributes[key].array.every(Number.isFinite));
    g.dispose();
  }
}
console.log(FAIR_ENTRY,homes.length,'house fronts,',poles.length,'service poles,',crossings.length,'cross streets');
function drive(route){
  const [x,z]=route[0],body=createBody(x,land.heightAt(x,z),z);
  const {radius,height,step,axle,snap}=DRIVE;
  Object.assign(body,{radius,height,step,axle,snap});
  let distance=0;
  for(const [j,[X,Z]] of route.entries()){
    if(!j)continue;
    const length=Math.hypot(X-route[j-1][0],Z-route[j-1][1]);
    distance+=length;
    for(let i=0;i<length*8+120;i++){
      const dx=X-body.x,dz=Z-body.z,l=Math.hypot(dx,dz);
      if(l<.09)break;
      const speed=Math.min(10,l*60);
      body.yaw=Math.atan2(dx,dz);
      body.vx=speed*dx/l;body.vz=speed*dz/l;body.vy-=.5;
      moveBody(plan.colliders,body,1/60);
    }
    assert(Math.hypot(X-body.x,Z-body.z)<.12,`Blocked at ${body.x},${body.z} en route to ${X},${Z}`);
  }
  console.log('Traversed',distance.toFixed(2),'m from',x,z);
  return distance;
}
const east=grand.slice(grand.findIndex(([x])=>x===junction[0]));
for(const way of [poplar,poplar.slice().reverse()])assert(Math.abs(drive(way)-1440.77)<.01);
for(const way of [east,east.slice().reverse()])assert(Math.abs(drive(way)-785.86)<.01);
// The mapped street name changes at the middle of the swing span. Include both East Grand ways.
const far=east.slice();
for(const id of [17225072,1384298530]){
  const way=plan.geo.osm.features.find(w=>w.id===id&&w.tags.name==='East Grand Avenue');
  assert.deepEqual(far.at(-1),way.geometry[0]);
  far.push(...way.geometry.slice(1));
}
for(const way of [far,far.slice().reverse()])assert(drive(way)>887);
drive([[1483.026,-46.429],[1493,-46.429],[1506,-47],[1517,-49]]);
const world=createWorld(193,plan);
addFighter(world,'hellblock');
startBout(world,plan,rivalsOf('hellblock'),1);
assert.deepEqual(world.bout.stageStarts,plan.plan.starts);
const crew=createCrew(world,world.fighters.slice(1),1),commands=[createCommand(),...crew.commands];
for(let i=0;i<600;i++){crew.think();stepWorld(world,commands);}
for(const {body} of world.fighters)assert([body.x,body.y,body.z].every(Number.isFinite));
console.log(world.fighters.length,'fighters,',world.tick,'ticks in Fair Haven');
