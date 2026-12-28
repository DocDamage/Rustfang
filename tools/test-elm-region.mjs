import {wideStreets,wideOpen,widePath} from '../src/ai/wide-route.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {destinations,selectRegion} from '../src/stages/elm-city/region/index.js';
import {worldByName,worldNames} from '../src/stages/world/registry.js';
import {openGround} from '../src/stages/world/plan.js';
import {coastMesh} from '../src/render/world/coast-view.js';
import {terrainTile} from '../src/render/world/terrain.js';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
import {createCommand} from '../src/core/input/actions.js';
const saved=globalThis.fetch;
try{
  globalThis.fetch=async url=>new Response(readFileSync(url));
  await loadElmWorld();
}finally{globalThis.fetch=saved;}
const p=elmWorld(),h=p.colliders.land.heightAt;
assert.equal(p.regionalStarts.size,14);
const grid=wideStreets(p.colliders);
for(const {path} of p.localRoads)for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[u,v]=path[j],n=Math.ceil(Math.hypot(x-u,z-v)/3);
  for(let k=0;k<=n;k++){
    const a=x+(u-x)*k/n,b=z+(v-z)*k/n;
    assert.ok(wideOpen(grid,a,b),'Blocked road at '+a+','+b);
  }
}
const finite=mesh=>{
  assert.ok(mesh.attributes.position.array.every(Number.isFinite));
  mesh.dispose();
};
for(const a of p.regional){
  finite(coastMesh([a],true));
  assert.ok(a.collision.every(s=>s.minY<s.maxY));
}
for(const [name,x,z] of destinations){
  assert.ok(worldNames().includes(name)&&worldByName(name));
  const area=p.northAreas.find(t=>x>=t.x&&x<t.x+t.w&&z>=t.z&&z<t.z+t.l);
  if(area)finite(terrainTile(p,area,5).geometry);
  const starts=p.regionalStarts.get(name);
  assert.equal(starts.length,6);
  const [a,b]=starts[0];
  for(const [u,v] of starts.slice(1)){
    const end=widePath(grid,a,b,u,v).at(-1);
    assert.ok(end&&Math.hypot(end[0]-u,end[1]-v)<9,'Unreachable rival in '+name);
  }
  for(const [u,v] of starts)assert.ok(openGround(p,u,v,3),name);
}
for(let x=-4195;x<3400;x+=10){
  const z=x>=-2600&&x<=600?-3500:-2700;
  assert.ok(Math.abs(h(x,z)-h(x,z-.01))<.1,'seam '+x);
}
assert.ok(p.colliders.land.waterAt(160,-4810)>h(160,-4810));
for(const [name] of destinations){
  selectRegion(p,name);
  const world=createWorld(81,p);
  addFighter(world,'hellblock');
  startBout(world,p,rivalsOf('hellblock'),1);
  assert.equal(world.fighters.length,6);
  const crew=createCrew(world,world.fighters.slice(1),1);
  const commands=[createCommand(),...crew.commands];
  for(let i=0;i<120;i++){crew.think();stepWorld(world,commands);}
  for(const {body:b} of world.fighters)assert.ok([b.x,b.y,b.z].every(Number.isFinite));
  console.log(name,world.tick,'ticks',p.spawn.x.toFixed(0),p.spawn.z.toFixed(0));
  if(name==='Lake Whitney'){
    const target=p.regional.find(a=>a.label==='SLEEPING GIANT'),s=target.collision[0];
    world.ruin.hurt(s.cx,s.maxY,s.cz,2,999,world.hero);
    assert.ok(target.ruin.down&&!p.colliders.list.includes(s));
  }
}
