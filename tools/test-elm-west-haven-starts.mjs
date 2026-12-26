import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {addFighter,createWorld,stepWorld} from '../src/core/sim.js';
import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
import {createCommand} from '../src/core/input/actions.js';
import {loadElmWorld} from '../src/stages/elm-city/world-data.js';
import {worldByName} from '../src/stages/world/registry.js';
import {openGround} from '../src/stages/world/plan.js';
import {inMilford} from '../src/stages/elm-city/westhaven.js';
globalThis.fetch=async u=>new Response(await readFile(u));await loadElmWorld();
for(const name of ['West Haven Beach','Savin Rock','Park Street','Benham Hill Road','Ocean Avenue',
  'Boston Post Road - Orange','Oyster River Shore']){
  globalThis.gc?.();
  const area=worldByName(name)(),starts=area.plan.starts;assert.equal(area.name,name);assert.equal(starts.length,6);
  for(const [j,[x,z,a]] of starts.entries()){
    assert(openGround(area,x,z,2.5)&&Number.isFinite(a)&&!inMilford(area.geo.wh,x,z));
    assert(starts.slice(0,j).every(([u,v])=>Math.hypot(x-u,z-v)>8));
  }
  const world=createWorld(193,area);addFighter(world,'hellblock');startBout(world,area,rivalsOf('hellblock'),1);
  const crew=createCrew(world,world.fighters.slice(1),1),commands=[createCommand(),...crew.commands];
  for(let i=0;i<420;i++){crew.think();stepWorld(world,commands);}
  assert.equal(world.fighters.length,6);
  for(const {body} of world.fighters)assert([body.x,body.y,body.z].every(Number.isFinite));
  console.log(name,world.fighters.length,'fighters,',world.tick,'ticks');
}
