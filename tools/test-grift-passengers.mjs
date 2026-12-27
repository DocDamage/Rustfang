import assert from 'node:assert/strict';
import {griftworld} from '../src/stages/world/griftworld.js';
import {createWorld,stepWorld,placeFighter,addFighter} from '../src/core/sim.js';
import {ACT,createCommand} from '../src/core/input/actions.js';
const p=griftworld(),w=createWorld(4,p),f=addFighter(w,'hellblock'),cmd=createCommand();
const tick=(pressed=0)=>{cmd.pressed=pressed;stepWorld(w,[cmd]);};
const errors=[];
for(const r of p.boarding){
  placeFighter(w,f,r.x,0,r.z,0);cmd.throttle=0;
  tick(ACT.horn);
  if(f.passenger?.ride!==r){errors.push([r.label,r.x,r.z,f.passenger?.ride.label,f.state]);continue;}
  const {x,y,z}=f.body;
  cmd.throttle=1;
  for(let j=0;j<48;j++)tick();
  const moved=Math.hypot(f.body.x-x,f.body.z-z,f.body.y-y);
  if(!(moved>.001))errors.push(['stationary',r.label,r.x,r.z]);
  if(r.slide){
    for(let j=0;j<800&&f.passenger;j++)tick();
  }else tick(ACT.horn);
  assert(!f.passenger);
}
console.log('Boarding tests',p.boarding.length,'failures',errors.length,errors.slice(0,8));
assert.equal(errors.length,0);
const r=p.boarding[0];
placeFighter(w,f,r.x,0,r.z,0);tick(ACT.horn);
const s=f.passenger.seat.shape;
w.ruin.hurt(s.cx,(s.minY+s.maxY)/2,s.cz,.25,1000,f);
tick();assert(!f.passenger);assert(f.body.vy>0);
console.log('Destroyed car ejected rider');
let floors=0;
for(const l of p.lifts){
  assert(l.host.ruin);
  const {x,z}=l;
  placeFighter(w,f,x,0,z,0);cmd.throttle=0;
  for(let j=1;j<=l.levels;j++){
    tick(ACT.horn);
    for(let n=0;n<5;n++)tick();
    assert(Math.abs(f.body.y-4*(j%l.levels))<.25,'Floor '+j+' '+f.body.y);
    floors++;
  }
  cmd.brake=1;tick(ACT.horn);
  assert.equal(f.body.y,4*(l.levels-1));cmd.brake=0;
}
console.log('Hotel and shop lifts',p.lifts.length,'floor stops',floors);
