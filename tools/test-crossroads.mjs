import assert from 'node:assert/strict';
import {worldByName} from '../src/stages/world/registry.js';
import {gates,network} from '../src/stages/crossroads/network.js';
import {openGround} from '../src/stages/world/plan.js';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
import {createCommand} from '../src/core/input/actions.js';
import {tickTransit} from '../src/stages/crossroads/traffic.js';
import {coastMesh} from '../src/render/world/coast-view.js';
import {wideStreets,widePath} from '../src/ai/wide-route.js';
for(const [name] of gates.filter(([n])=>!process.argv[2]||n.includes(process.argv[2]))){
 assert(worldByName(name));
 const p=network(name),t=p.transit;
 const grid=wideStreets(p.colliders);
 for(const [x,z] of p.plan.starts){
  assert(openGround(p,x,z,2.5),name+' blocked at '+x+','+z);
  const end=widePath(grid,p.spawn.x,p.spawn.z,x,z).at(-1);
  if(x!==p.spawn.x||z!==p.spawn.z)assert(end&&Math.hypot(end[0]-x,end[1]-z)<10,name);
 }
 const w=createWorld(57,p);
 addFighter(w,'hellblock');startBout(w,p,rivalsOf('hellblock'),1);
 const ai=createCrew(w,w.fighters.slice(1),1),cmd=[createCommand(),...ai.commands];
 for(let i=0;i<300;i++){ai.think();stepWorld(w,cmd);}
 for(const {body:b} of w.fighters)assert([b.x,b.y,b.z].every(Number.isFinite));
 if(name==='Q Bridge'){
  for(const a of p.coast){const g=coastMesh([a],true);assert(g.attributes.position.array.every(Number.isFinite));
  g.dispose();}
  const deck=t.decks[4];w.ruin.hurt(deck.x,8.5,deck.z,1,999,w.hero);
  assert(deck.ruin.down&&!p.colliders.list.includes(deck.collision[0]));
 }
 if(name==='Harbor Glassway'){
  const f=t.floods[1],a=f.gates[0];
  w.ruin.hurt(a.x,5,a.z,2,999,w.hero);
  for(let i=0;i<400;i++)tickTransit(w,1/60);
  assert.equal(p.colliders.land.waterAt(f.x,f.z),4);
 }
 if(name==='Prototype Lab')assert(t.boss);
 if(name==='Underground Fight Club')assert(w.fighters.every(f=>f.form==='robot'));
 console.log(name,w.tick,t.clock);
}
