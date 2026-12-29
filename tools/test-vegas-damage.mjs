// Walk the complete index in small batches so this also detects unreleased collider/owner records.
import assert from 'node:assert/strict';
import { loadVegas } from '../src/stages/vegas/map.js';
import { vegasWorld } from '../src/stages/world/vegas.js';
import { createWorld,addFighter,stepWorld } from '../src/core/sim.js';
import { createCommand } from '../src/core/input/actions.js';
import { scar } from '../src/city/scars.js';

await loadVegas();
const p=vegasWorld(),w=createWorld(271,p),f=addFighter(w,'hellblock');
const {blocks,colliders:set}=p,{owners,byShape}=w.ruin;
blocks.trim(true);
const base=owners.length,count=set.list.length;
let buildings=0;
for(const o of [...p.parts,...p.trees])assert(o.ruin?.strength>0);
for(const [id] of blocks.centers){
  const s=blocks.get(id);
  assert(s.roof>s.base&&s.ruin.strength>0);
  for(const a of s.shapes){
    assert.equal(byShape.get(a),s.ruin);
    assert.equal(set.list[a.index],a);
    assert(a.cells.length>0);
  }
  if(++buildings%300===0)blocks.trim(true);
}
blocks.trim(true);
assert.equal(owners.length,base);assert.equal(set.list.length,count);assert.equal(byShape.size,count);
console.log('Checked',buildings+base,'static damage owners. Clean structures unload back to',count,'shapes.');

const landmark=p.vegas.buildings.findIndex(a=>a[0]===976405284);
const [,cx,cz]=blocks.centers.find(([id])=>id===landmark);
let angle=0;
const hit=()=>{
  const x=cx+78.3*Math.cos(angle),z=cz+78.3*Math.sin(angle);
  scar(w,x,set.land.terrain(cx,cz)+34,z,3,270,f);
  angle+=Math.PI/2;
};
hit();
const shell=blocks.get(landmark);
assert.equal(shell.ruin.stage,1);
blocks.trim(true);
assert.equal(shell,blocks.get(landmark));
hit();hit();
assert(shell.ruin.down);
blocks.trim(true);
assert.equal(blocks.get(landmark),shell);
assert(shell.shapes.every(s=>set.list[s.index]!==s));
console.log('Remote hit, partial damage and collapse survive eviction.');

const cmd=createCommand();
stepWorld(w,[cmd]);
const cars=p.fleet.cars;
assert(cars.length>0&&cars.length<=14);
const positions=new Map(cars.map(a=>[a,[a.x,a.z]]));
for(let i=0;i<45;i++)stepWorld(w,[cmd]);
const car=cars.find(a=>positions.has(a)&&Math.hypot(a.x-positions.get(a)[0],a.z-positions.get(a)[1])>1);
assert(car);
const shape=car.shape;
assert.equal(byShape.get(shape),car.ruin);
scar(w,car.x,car.y+1,car.z,1,70,f);
assert(car.ruin.down&&set.list[shape.index]!==shape);
for(let i=0;i<440;i++)stepWorld(w,[cmd]);
assert(!cars.includes(car)&&!byShape.has(shape));
assert(cars.length<=14);
assert(owners.every((o,i)=>o.index===i));
assert(set.list.every((s,i)=>s.index===i));
console.log('Moving traffic took damage, released collision and retired the wreck.');
