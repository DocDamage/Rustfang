// Test the same world factories and raw downloaded layers as a normal game start.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { DoubleSide,Mesh,Raycaster,MeshBasicMaterial,Vector3 } from 'three';
import { addFighter,createWorld,setPlace,stepWorld } from '../src/core/sim.js';
import { startBout,rivalsOf } from '../src/core/line-up.js';
import { createCrew } from '../src/ai/crew.js';
import { createCommand } from '../src/core/input/actions.js';
import { ROBOT } from '../src/config/robot.js';
import { DRIVE } from '../src/config/drive.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { edgewoodMesh } from '../src/render/world/edgewood.js';
import { loadElmWorld } from '../src/stages/elm-city/world-data.js';
import { worldNames,worldByName } from '../src/stages/world/registry.js';
import { districts } from '../src/stages/elm-city/neighborhoods.js';
import { openGround } from '../src/stages/world/plan.js';
import { blockPlan } from '../src/core/self-test-block.js';

const names=['Edgewood Park',...districts.map(([name])=>name).filter(n=>n!=='Edgewood Park')];
for(const name of names)assert(!worldNames().includes(name));
const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
for(const name of names)assert(worldNames().includes(name));
// A city takes most of a gigabyte. Those built in a call can be let go of when it ends.
async function edgewood(){
  const plan=worldByName(names[0])(),{edgewood:park,geo,colliders}=plan,{land}=colliders;
  assert.deepEqual(colliders.bounds,{minX:-69000,maxX:84000,minZ:-79800,maxZ:40000});
  assert(park.area.every(([x,z])=>x>=-4200&&x<=3400&&z>=-2700&&z<=2700));
  const {manifest,buildings,features,architecture,canopy}=geo.west;
  assert.equal(buildings.length,manifest.buildings);
  assert.equal(features.length,manifest.ways);
  assert.equal(architecture.length,manifest.profiles);
  assert.equal(canopy.length,manifest.crowns);
  assert.equal(geo.ortho.tiles.length,192);
  for(const entry of [manifest.ct,manifest.osm,...manifest.photos]){
    const bytes=await readFile(new URL('../assets/stages/elm-city/'+entry.file,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);
  }
  for(let z=-2698;z<2700;z+=4){
    const gap=Math.abs(land.sourceHeight(-3400.00001,z)-land.sourceHeight(-3400,z));
    assert(gap<.011,'Terrain discontinuity at z='+z+' of '+gap+'m');
  }
  assert.equal(park.spans.length,12);
  assert.equal(park.parts.filter(p=>p.kind==='court').length,9);
  assert.equal(park.parts.filter(p=>p.kind==='goal').length,4);
  assert.equal(park.parts.filter(p=>p.kind==='basket').length,2);
  assert.equal(park.parts.filter(p=>p.kind==='picnic').length,4);
  assert(plan.sundial&&plan.chapelPark);
  const material=new MeshBasicMaterial({side:DoubleSide});
  let checks=0;
  for(const detail of [true,false]){
    const all=edgewoodMesh(park.parts,detail);
    for(const attr of Object.values(all.attributes))assert(attr.array.every(Number.isFinite));
    console.log('Edgewood',detail?'near':'far',all.index.count/3,'triangles');
    all.dispose();
    for(const item of park.parts.filter(p=>p.kind==='bridge')){
      const g=edgewoodMesh([item],detail),m=new Mesh(g,material),s=item.span;
      for(let i=1;i<30;i++){
        const [x,y,z]=s.at(s.l*i/30,0);
        const hit=new Raycaster(new Vector3(x,y+.8,z),new Vector3(0,-1,0)).intersectObject(m)[0];
        assert(hit&&Math.abs(hit.point.y-y)<.058,'Bridge '+s.id);
        assert(Math.abs(y-land.heightAt(x,z))<.01);
        checks++;
      }
      g.dispose();
    }
  }
  material.dispose();
  console.log(checks,'deck samples matched collision');
  function drive(route,spec=DRIVE){
    const [x,z]=route[0],body=createBody(x,land.heightAt(x,z),z);
    const {radius,height,step,axle=0,snap}=spec;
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
    assert([body.x,body.y,body.z].every(Number.isFinite));
    return distance;
  }
  function both(route,spec){
    const len=drive(route,spec);
    assert(Math.abs(drive(route.slice().reverse(),spec)-len)<.001);
    return len;
  }
  for(const s of park.spans){
    const pt=d=>{const [x,,z]=s.at(d,0);return [x,z];};
    if(s.street)both([pt(-5),pt(s.l+5)]);
    else both([pt(.25),pt(s.l-.25)],ROBOT);
  }
  assert.equal(plan.wooster.length,2);
  assert.equal(plan.yorkWays.length,13);
  const wooster=plan.wooster.reduce((n,r)=>n+both(r),0);
  // Assemble the ways through shared nodes, testing the junctions without resetting the car.
  const york=[];
  let start=plan.yorkWays.find(w=>w.id===17219219);
  while(start){
    york.push(...start.geometry.slice(york.length?1:0));
    const [x,z]=york.at(-1);
    start=plan.yorkWays.find(w=>w.geometry[0][0]===x&&w.geometry[0][1]===z);
  }
  assert.equal(york.length,1+plan.yorkWays.reduce((n,w)=>n+w.geometry.length-1,0));
  console.log('Both directions on Wooster',wooster.toFixed(2),'m and York',both(york).toFixed(2),'m');
  const passages=plan.structures.filter(s=>s.passage);
  assert.equal(passages.length,2);
  assert.equal(passages.find(s=>s.passage.kind==='garage').polygons[0].length,4);
  for(const [x,z,X,Z] of [[-1626.661,404.374,-1595.161,347.678],[-1749.271,570.689,-1716.275,555.478]]){
    for(const offset of [-3,0,3]){
      const k=offset/Math.hypot(X-x,Z-z),a=k*(z-Z),b=k*(X-x);
      for(const spec of [DRIVE,ROBOT])both([[x+a,z+b],[X+a,Z+b]],spec);
    }
  }
  console.log('24 car and robot passage runs');
}
await edgewood();
function visit(name){
  const area=worldByName(name)(),starts=area.plan.starts;
  assert.equal(area.name,name);
  assert.equal(area.stage.id,'elm-city');
  assert.equal(starts.length,6);
  for(const [j,[x,z,a]] of starts.entries()){
    assert(openGround(area,x,z,2.5)&&Number.isFinite(a));
    assert(starts.slice(0,j).every(([u,v])=>Math.hypot(x-u,z-v)>8));
  }
  const world=createWorld(193,area);
  addFighter(world,'hellblock');
  startBout(world,area,rivalsOf('hellblock'),1);
  assert.deepEqual(world.bout.stageStarts,starts);
  for (const {body: {x, y, z}} of world.fighters) {
    const street = area.colliders.land.heightAt(x, z);
    assert(Math.abs(y - street) < 1, name + ' must start on the road below any overhead structures');
  }
  const crew=createCrew(world,world.fighters.slice(1),1),commands=[createCommand(),...crew.commands];
  for(let i=0;i<420;i++){crew.think();stepWorld(world,commands);}
  assert.equal(world.fighters.length,6);
  for(const {body} of world.fighters)assert([body.x,body.y,body.z].every(Number.isFinite));
  console.log(name,world.fighters.length,'fighters,',world.tick,'ticks');
  // Leave the city as the game does, which keeps one world and changes the place in it.
  setPlace(world,blockPlan());
}
for(const name of names){
  visit(name);
  // Weak references hold on until the next turn of the event loop.
  await new Promise((done)=>setImmediate(done));
  globalThis.gc?.();
}
