import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {timberWorld} from '../src/stages/world/timber-world.js';
import {gildedWorld} from '../src/stages/world/gilded-world.js';
import {scar} from '../src/city/scars.js';
import {CAR} from '../src/core/fighter.js';
globalThis.fetch=async u=>new Response(await readFile(u));await loadElmWorld();
const locations=[[-2390,5273],[-5780,6510],[-3477,5966],[-8910,6370],[-1701,-2800],[940,6645],[-1692,503],[-3957,1827]];
const plan=elmWorld(),world=createWorld(19,plan);
const active=s=>world.colliders.list[s.index]===s;
const f=addFighter(world,'hellblock');
function attack(o){
  assert(o&&!o.down);
  const s=o.shapes[0],{cx,cz,minY,maxY}=s;
  // Directly exercise the real event entry point at a collision surface.
  scar(world,cx,(minY+maxY)/2,cz,1.5,o.strength*.75,f);
  // Polygon centroid can lie outside concave buildings; hit the surveyed edge.
  if(!o.stage){const [x,z]=s.rings?.[0]?.[0]??[cx,cz];scar(world,x,(minY+maxY)/2,z,2,o.strength*.75,f);}
  assert(o.stage>=1);
  for(let i=0;i<4&&!o.down;i++){const [x,z]=s.rings?.[0]?.[0]??[cx,cz];scar(world,x,(minY+maxY)/2,z,2,o.strength,f);}
  assert(o.down&&o.shapes.every(s=>!active(s)));
}
for(const [x,z] of locations){
  const o=world.ruin.owners.filter(o=>o.kind==='building'&&!o.down).reduce((best,o)=>{
    const s=o.shapes[0],d=Math.hypot(s.cx-x,s.cz-z);return !best||d<best.d?{o,d}:best;
  },null).o;
  attack(o);console.log('Building collapse',x,z,o.debris.length);
}
for(const kind of ['tree','coast','fixture']){
  const o=world.ruin.owners.find(o=>o.kind===kind&&!o.down);
  attack(o);console.log(kind,'destroyed');
}
const ramTree=world.ruin.owners.find(o=>o.kind==='tree'&&!o.down);
const wall={shape:ramTree.shapes[0],speed:28,hit:true};
f.form=CAR;assert(world.ruin.ram(f,wall,28,0));assert(ramTree.down&&!wall.hit);
const upper=plan.upperPublic[0];assert(upper?.host?.ruin);
const upperHost=upper.host.ruin;
if(!upperHost.down)attack(upperHost);
assert(upper.ruin.down&&upper.collision.every(s=>!active(s)));
assert(plan.ruinChanges.length>=22);
assert(world.ruin.byShape.size>48000);
// The regional map removes legacy municipal collision walls entirely.
const walls=plan.colliders.list.filter(s=>s.minY===-100&&s.maxY===250);
if(plan.geo.regionalData)assert.equal(walls.length,0);
else assert(walls.length>0);
assert(walls.every(s=>!world.ruin.byShape.has(s)));
const stats=Object.groupBy(world.ruin.owners,o=>o.kind);
console.log('Elm damageable groups',Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,v.length])));
for(let i=0;i<300;i++)stepWorld(world,[createCommand()]);
assert(Number.isFinite(f.body.x));
for(const factory of [timberWorld,gildedWorld]){
  const p=factory(),w=createWorld(19,p),part=w.ruin.owners.find(o=>o.kind==='part'&&o.shapes.length);
  assert(part);const s=part.shapes[0];
  w.ruin.hurt(s.cx,(s.minY+s.maxY)/2,s.cz,4,part.strength*2,null);
  assert(part.down&&part.shapes.every(s=>w.colliders.list[s.index]!==s));
  console.log(p.name,w.ruin.owners.length,'destructible objects');
}
