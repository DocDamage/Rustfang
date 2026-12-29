import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadRio} from '../src/stages/rio/atlas.js';
import {summit} from '../src/stages/rio/corcovado.js';
import {X,Z,H,yaw} from '../src/stages/rio/redeemer.js';
import {worldByName} from '../src/stages/world/registry.js';
import {createWorld,addFighter,placeFighter,stepWorld} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
import {openGround} from '../src/stages/world/plan.js';

global.fetch=async u=>new Response(fs.readFileSync(u));
await loadRio();
const p=worldByName(summit)(),w=createWorld(93,p),f=addFighter(w,'hellblock');
const at=(u,v)=>[X+u*Math.cos(yaw)+v*Math.sin(yaw),Z+v*Math.cos(yaw)-u*Math.sin(yaw)];
const local=(x,z)=>(x-X)*Math.sin(yaw)+(z-Z)*Math.cos(yaw);
const where=asset=>p.coast.find(a=>a.asset===asset);
const figure=where('Cristo Redentor'),chapel=where('Capela de Nossa Senhora Aparecida');
assert(figure.ruin&&chapel.ruin);
const xyz=figure.art.flatMap(([kind,a,b,r])=>kind==='panel'?a:kind==='pipe'?[a,b]:[[a[0],a[1]+r,a[2]]]);
assert(xyz.flat().every(Number.isFinite));
const u=xyz.map(([x,,z])=>(x-X)*Math.cos(yaw)-(z-Z)*Math.sin(yaw));
assert(Math.abs(Math.max(...u)-Math.min(...u)-32)<.4);
assert(Math.abs(Math.max(...xyz.map(a=>a[1]))-H-38)<.1);
for(const [x,z] of p.plan.starts)assert(openGround(p,x,z,1.25));
console.log('Summit',p.spawn,'figure elements',figure.art.length,'trees',p.trees.length);
const cmd=createCommand();cmd.throttle=.6;
placeFighter(w,f,p.spawn.x,p.spawn.y,p.spawn.z,p.spawn.yaw);
for(let n=0;n<180&&local(f.body.x,f.body.z)>8;n++)stepWorld(w,[cmd]);
console.log('Lookout drive',local(f.body.x,f.body.z),f.body.y);
assert(local(f.body.x,f.body.z)<9&&f.body.y>=709.9);
for(let i=0;i<420;i++){
  const d=-12-i*.1;
  const delta=p.colliders.land.heightAt(...at(0,d))-p.colliders.land.heightAt(...at(0,d-.1));
  assert(delta>=-1e-6&&delta<.065);
}
assert(openGround(p,...at(0,-4.1),1));
assert(openGround(p,...at(0,0),.9));
const hit=a=>{
  const shape=a.ruin.shapes[0];
  w.ruin.hurt(shape.cx,(shape.minY+shape.maxY)/2,shape.cz,.18,10000,null);
  assert(a.ruin.down,a.asset);
};
// The railway is a ride now, so its car belongs to the boarding stops instead of the scenery.
const train=p.boarding.find(s=>/Corcovado/.test(s.label)).seats[0].car;
assert.equal(train.asset,'Trem do Corcovado');
hit(chapel);assert(figure.ruin.down);
assert(!where('Estação Corcovado').ruin.down);
for(const a of [where('Estação Corcovado'),where('Café do Corcovado'),train,p.trees[0]])hit(a);
for(let i=0;i<190;i++)stepWorld(w,[createCommand()]);
assert(figure.ruin.down);
const fresh=worldByName(summit)(),match=createWorld(94,fresh);
addFighter(match,'hellblock');
startBout(match,fresh,rivalsOf('hellblock'),1);
assert.equal(match.fighters.length,6);
for(const {body} of match.fighters)console.log("Spawn",body.x,body.y,body.z);
for(const {body} of match.fighters)assert(Math.abs(body.y-H)<.5);
const crew=createCrew(match,match.fighters.slice(1),1);
const cmds=[createCommand(),...crew.commands];
for(let i=0;i<420;i++){crew.think();stepWorld(match,cmds);}
for(const {body} of match.fighters)assert([body.x,body.y,body.z].every(Number.isFinite));
console.log('PASS: dimensions, access, destruction, restart, six fighters and 420 simulation ticks');
