import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadRio} from '../src/stages/rio/atlas.js';
import {rioStarts} from '../src/stages/rio/world.js';
import {worldByName} from '../src/stages/world/registry.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadRio();
const p=worldByName('Rio de Janeiro')(),land=p.colliders.land;
const w=createWorld(87,p),f=addFighter(w,'hellblock'),cmd=createCommand();
assert.equal(p.rio.count,948214);
assert.equal(p.roads.length,89094);
assert.equal(p.plan.startDistricts.length,rioStarts.length);
assert.equal(land.heightAt(24567,3555),710);
assert(Number.isFinite(land.waterAt(28000,7000)));
console.log(p.parts.length,'bridge sections',p.coast.length,'landmark sections');
cmd.throttle=1;
for(const [i,[name,cx,cz]] of rioStarts.entries()){
  assert(worldByName(name));
  const starts=p.plan.startDistricts[i];
  assert.equal(starts.length,6);
  let best=0;
  for(const [x,z,yaw] of starts){
    assert(Math.hypot(x-cx,z-cz)<158);
    assert(land.inside(x,z),name);
    placeFighter(w,f,x,land.heightAt(x,z),z,yaw);
    for(let j=0;j<60;j++)stepWorld(w,[cmd]);
    assert([f.body.x,f.body.y,f.body.z].every(Number.isFinite));
    best=Math.max(best,Math.hypot(f.body.x-x,f.body.z-z));
  }
  console.log(name,Math.round(best),'m');
  assert(best>3);
}
const s=p.structures.find(s=>s.ruin&&!s.ruin.down);
const [x,z]=s.polygons[0][0][0];
w.ruin.hurt(x,s.base+2,z,8,10000,f);
assert(s.ruin.down);
p.blocks.trim(true);
assert.equal(p.blocks.get(s.id-20000000),s);
assert(s.ruin.down);
const bay=p.coast[0],shape=bay.collision[0];
w.ruin.hurt(shape.cx,shape.maxY-1,shape.cz,5,10000,f);
assert(bay.ruin.down&&!p.coast[24].ruin.down);
console.log('PASS: district starts, driving, damage after eviction and independent stadium sections');

// Re-enter through the public menu builder for a second match, with fresh damage state.
const district=worldByName('Rio · Maracanã')();
assert(Math.hypot(district.spawn.x-22548,district.spawn.z+846)<100);
const match=createWorld(191,district);
addFighter(match,'hellblock');
startBout(match,district,rivalsOf('hellblock'),1);
assert(match.fighters.every(({body})=>Math.hypot(body.x-22548,body.z+846)<100));
const crew=createCrew(match,match.fighters.slice(1),1);
const commands=[createCommand(),...crew.commands];
for(let i=0;i<420;i++){crew.think();stepWorld(match,commands);}
for(const {body} of match.fighters)assert([body.x,body.y,body.z].every(Number.isFinite));
assert(!district.coast[0].ruin.down);
const decks=district.parts.filter(s=>s.vegas?.kind==='deck');
assert(decks.length>10000);
for(const deck of decks){
  assert(deck.ruin&&deck.width>=4);
  assert(deck.a.concat(deck.b).every(Number.isFinite));
}
console.log('PASS: stadium restart,',match.fighters.length,'fighters, 420 ticks,',
  decks.length,'destructible deck segments');
