import {loadOrlando,orlandoReady} from '../src/stages/world/grift-orlando.js';
import {townStarts} from '../src/stages/world/grift-town.js';
import fs from 'node:fs';
global.fetch=async url=>new Response(fs.readFileSync(url));
import assert from 'node:assert/strict';
import {parkStarts} from '../src/stages/world/griftworld.js';
import {worldNames,worldByName} from '../src/stages/world/registry.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
import {openGround} from '../src/stages/world/plan.js';

if(process.argv.includes('--damage'))await loadOrlando();
for(const [name,x,z] of process.argv.includes('--damage')?[]:parkStarts){
  global.gc?.();
  if(townStarts.some(a=>a[0]===name))await loadOrlando();
  assert(worldNames().includes(name));
  const p=worldByName(name)(),w=createWorld(93,p);
  assert.equal(p.plan.startDistricts.length,parkStarts.length-(orlandoReady()?0:townStarts.length));
  for(const [u,v] of p.plan.starts){
    assert(Math.hypot(x-u,z+37-v)<130);
    assert(openGround(p,u,v,2));
  }
  addFighter(w,"hellblock");
  startBout(w,p,rivalsOf('hellblock'),1);
  assert.equal(w.fighters.length,6);
  const ai=createCrew(w,w.fighters.slice(1),1),cmds=[createCommand(),...ai.commands];
  cmds[0].throttle=.9;
  for(let i=0;i<360;i++){
    ai.think();stepWorld(w,cmds);
    for(const {body:b} of w.fighters)assert([b.x,b.y,b.z].every(Number.isFinite));
  }
  console.log(name,'six fighters',w.tick);
}
global.gc?.();
{
const p=worldByName('Griftworld')(),w=createWorld(93,p);
const original=p.coast.flatMap(a=>a.collision);
original.push(...p.destructibleFixtures.flatMap(f=>f.shapes));
const train=p.trains[0].cars[0],start=train.shape.cx;
for(let i=0;i<120;i++)stepWorld(w,[]);
assert(Math.abs(train.shape.cx-start)>1);
const {cx,cz,minY,maxY}=train.shape;
w.ruin.hurt(cx,(minY+maxY)/2,cz,.15,1000,null);
assert(train.ruin.down);
for(const a of p.coast){
  assert(a.ruin&&!a.ruin.down,a.asset);
  for(const s of a.collision)assert.equal(w.ruin.byShape.get(s),a.ruin);
}
for(const a of p.coast){
  if(a.ruin.down)continue;
  const s=a.collision[0],args=[s.cx,(s.minY+s.maxY)/2,s.cz,.2];
  w.ruin.hurt(...args,1,null);
  assert(!a.ruin.down);
  w.ruin.hurt(...args,1000,null);
  assert(a.ruin.down,a.asset);
}
for(const a of [...p.structures,...p.trees,...p.parts]){
  assert(a.ruin);
  if(a.ruin.down)continue;
  const s=a.ruin.shapes[0],[x,z]=a.polygons?.[0][0][0]??[s.cx,s.cz];
  w.ruin.hurt(x,(s.minY+s.maxY)/2,z,.25,2000,null);
  assert(a.ruin.down,'damage '+a.id);
}
assert(w.ruin.owners.every(o=>o.down));
console.log('All damage owners destroyed',w.ruin.owners.length);
const active=new Set(p.colliders.list);
assert(!original.some(s=>active.has(s)));
console.log('Destroyed',p.coast.length+p.destructibleFixtures.length,'assemblies and removed',
  original.length,'colliders');
const land=p.colliders.land;
assert.equal(land.heightAt(155,155),0);
w.ruin.hurt(155,0,155,9,200,null);
assert(land.heightAt(155,155)<-2);
assert.equal(land.heightAt(175,155),0);
for(let i=0;i<60;i++)stepWorld(w,[]);
const removed=new Set(original);
assert(!p.colliders.list.some(s=>removed.has(s)));
console.log('Ground deformation passed. No destroyed rides reappeared.');
}
global.gc?.();
const jumps=worldByName('Griftworld')(),run=createWorld(93,jumps),driver=addFighter(run,'hellblock');
for(let j=0;j<4;j++){
  const w=run,f=driver,cmd=createCommand();
  const angle=j*Math.PI/2,u=Math.sin(angle),v=Math.cos(angle);
  placeFighter(w,f,119*u,0,119*v,angle+Math.PI);
  cmd.throttle=1;
  let peak=0,hit=0,r=119;
  for(let i=0;i<360&&r>62;i++){
    stepWorld(w,[cmd]);const b=f.body;
    r=b.x*u+b.z*v;peak=Math.max(peak,b.y);if(b.wall.hit)hit++;
  }
  assert(peak>7&&r<=62&&hit===0);
  console.log('jump',j,r,peak,hit);
}
