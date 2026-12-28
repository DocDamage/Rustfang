import {createWorld,addFighter,stepWorld,placeFighter} from '../../src/core/sim.js';
import {createCommand,ACT} from '../../src/core/input/actions.js';
import {at} from '../../src/stages/sports/grounds.js';
import {waterName,rides,docks} from '../../src/stages/coco/park.js';
import {buoys} from '../../src/stages/coco/session.js';
import {openGround} from '../../src/stages/world/plan.js';
import assert from 'node:assert/strict';
export function checkWater(p){
 const c=p.coco,w=createWorld(42,p),f=addFighter(w,'hellblock'),s=w.coco;
 const cmd=createCommand(),step=(pressed=0)=>{cmd.pressed=pressed;stepWorld(w,[cmd]);};
 for(const [x,z] of p.transit.starts.get(waterName))assert(openGround(p,x,z,2.5));
 function move(u,v){
  const [x,z]=at(c,u,v);
  placeFighter(w,f,x,c.y,z,0);step();
 }
 move(0,36);assert(s.lobby);
 for(let i=0;i<rides.length;i++){
  assert.equal(s.index,i);
  step(ACT.horn);assert(s.active);assert(!s.finish);
  for(let j=0;j<4800&&s.active;j++){
   cmd.held=ACT.horn;
   if(i===5&&!s.finish){
    const [x,z]=buoys[s.score];cmd.moveX=Math.sign(x-s.x);cmd.moveY=Math.sign(s.z-z);
   }
   step((i===8?s.lit===1&&!s.splash:j%64===1)?ACT.horn:0);
   assert(Number.isFinite(f.body.x+f.body.y+f.body.z));
   if(i===3&&s.lap||i===4&&s.score===4||i===6&&s.splash||i===7&&s.shot){step(ACT.jump);break;}
  }
  assert(!s.active,rides[i]+' did not exit');
  if(i<3)assert(s.record[i]>0);
  if(i===8)assert(s.record.arcade>0);
  if(i===5)assert.equal(s.score,5);
  cmd.moveX=cmd.moveY=cmd.held=0;
  step();assert(s.lobby);step(ACT.taunt);
  console.log('PASS',rides[i],s.finish||s.lap||s.score||s.splash||s.shot);
 }
 for(const [i,point] of docks.entries()){
  move(...point);assert(s.near&&s.index===i,'walk-up '+rides[i]);
  step(ACT.horn);assert(s.active);step(ACT.jump);assert(!s.active);
 }
 move(55,0);assert(s.near&&s.index===6);step(ACT.horn);
 assert(s.active&&s.outdoor);step(ACT.taunt);assert(!s.outdoor);step(ACT.jump);
 move(-20,25);f.armor=f.def.armor*.5;step(ACT.horn);assert(s.grill&&f.armor>f.def.armor*.7);
 move(0,36);step(ACT.horn);
 move(0,56);assert(!s.active&&!s.near);
 console.log('PASS lobby, grill, nine local stations, exit and relocation');
}
