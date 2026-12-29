import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {createCommand,ACT} from '../src/core/input/actions.js';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {destinations} from '../src/stages/tokyo/destinations.js';
import {covers} from '../src/physics/colliders.js';

global.fetch=async url=>new Response(readFileSync(url));
const run=async name=>{
  const p=await tokyoWorld(name).prepare(),w=createWorld(22,p),f=addFighter(w,'hellblock'),cmd=createCommand();
  const step=(pressed=0,held=0)=>{
    for(let i=0;i<10;i++){
      cmd.pressed=i?0:pressed;cmd.held=held;stepWorld(w,[cmd]);
    }
    assert([f.body.x,f.body.y,f.body.z].every(Number.isFinite));
  };
  step();
  return {p,w,b:f.body,step};
};
for(const [name,x,z,region,ref] of destinations.filter(d=>d[4]?.length===3)){
  const {p,w,b,step}=await run(name),land=p.colliders.land;
  const stop=land.tubeAt(b.x,b.z,b.y);
  assert.equal(stop?.ref,ref);
  assert(stop.gate&&stop.covered);
  step(ACT.horn);
  assert(Math.abs(b.y-stop.gate.y)<1.2&&Math.hypot(b.x-stop.gate.x,b.z-stop.gate.z)<3,name);
  step(ACT.horn);
  assert.equal(land.tubeAt(b.x,b.z,b.y)?.ref,ref);
  const s=stop.panels[0].shapes[0];
  w.ruin.hurt(s.cx,s.maxY-1,s.cz,.6,900);
  assert(stop.ruin.down&&stop.shapes.every(s=>w.colliders.list[s.index]!==s));
  console.log('PASS',name,stop.station[0]);
}
{
  const {p,w,b,step}=await run('Tokyo • Shinjuku Suites'),host=p.suites;
  const levels=host.storeys.levels;
  const current=levels.findIndex(l=>Math.abs(b.y-l.y)<.05);
  assert(current>0);
  for(let i=current;i>0;i--){step(ACT.horn,ACT.shield);assert(Math.abs(b.y-levels[i-1].y)<.07);}
  for(const [i,l] of levels.entries()){
    assert(l.items.length&&l.walls.length&&l.items.every(item=>item.ruin));
    if(i)step(ACT.horn);
    assert(Math.abs(b.y-l.y)<.07,'floor '+i);
  }
  step(ACT.horn);
  assert(Math.abs(b.y-p.colliders.land.heightAt(b.x,b.z))<.3,'street exit');
  const wall=levels[current].walls[0],s=wall.shapes[0],h=s.minY+1.5;
  w.ruin.hurt(s.cx,h,s.cz,1.38,29);
  assert(wall.cut&&!wall.ruin.down&&p.colliders.list[s.index]!==s);
  assert(wall.shapes.length>1);
  for(const part of wall.shapes){
    assert.equal(w.ruin.byShape.get(part),wall.ruin);
    assert(!covers(part,s.cx,s.cz,.1)||part.minY>h||part.maxY<h);
  }
  await p.tokyo.prime([{x:1200,z:7000}]);
  await p.tokyo.prime([p.spawn]);
  const restored=w.ruin.owners.find(a=>a.object.id===host.id).object;
  const floors=restored.storeys.levels;
  assert.deepEqual(floors[current].walls[0].cut.holes,wall.cut.holes);
  const {lift}=restored.storeys;
  w.ruin.hurt(lift.x,floors[current].y-.08,lift.z,.05,500);
  assert(floors.slice(current).every(l=>l.slab.ruin.down&&l.items.every(i=>i.ruin.down)&&
    l.walls.every(i=>i.ruin.down)));
  assert(!floors[current-1].slab.ruin.down);
  assert.equal(restored.roof,floors[current].y);
  console.log('PASS',levels.length,'floors, breach persistence and progressive collapse');
}
{
  const {p,w}=await run('Tokyo • Rainbow Bridge');
  const span=w.ruin.owners.find(a=>a.object.cable&&!a.object.pylon);
  const s=span.shapes[0];
  w.ruin.hurt(s.cx,s.maxY,s.cz,1.25,44);
  assert(span.object.cut?.deck&&!span.down);
  assert(span.shapes.every(q=>!covers(q,s.cx,s.cz,.1)));
  console.log('PASS bridge fracture');
}

{
  const {p,w}=await run('Tokyo • Shinjuku');
  const shell=w.ruin.owners.find(({object:o})=>o.rings&&!o.room&&o.rings[0].length===5&&
    o.h>12&&Math.min(o.shapes[0].hx,o.shapes[0].hz)>9);
  const o=shell.object,[[x,z],[X,Z]]=o.rings[0];
  assert(!o.storeys);
  w.ruin.hurt((x+X)/2,o.high+1.45,(z+Z)/2,1,23);
  const panel=o.storeys.levels[0].walls[0];
  assert(panel.cut&&!panel.ruin.down);
  await p.tokyo.prime([{x:1200,z:7000}]);
  await p.tokyo.prime([p.spawn]);
  const restored=w.ruin.owners.find(a=>a.object.id===o.id);
  assert.equal(restored.strength,shell.strength);
  assert.deepEqual(restored.object.storeys.levels[0].walls[0].cut.holes,panel.cut.holes);
  console.log('PASS exterior breach before entry');
}
{
  const {p,w}=await run('Tokyo • Hachioji');
  let buildings=0,floors=0;
  for(const {object:o} of [...w.ruin.owners]){
    if(!o.rings||!p.tokyo.activate(o))continue;
    for(const l of o.storeys.levels){
      assert(l.items.length&&l.items.every(item=>w.ruin.byShape.has(item.shapes[0])));
      floors++;
    }
    if(++buildings===100)break;
  }
  assert.equal(buildings,100);
  console.log('PASS',buildings,'western buildings with',floors,'furnished floors');
}
