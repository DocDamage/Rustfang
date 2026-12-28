import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadNYC} from '../src/stages/nyc/atlas.js';
import {nycWorld} from '../src/stages/nyc/world.js';
import {createWorld,addFighter,placeFighter,stepWorld} from '../src/core/sim.js';
import {ACT,createCommand} from '../src/core/input/actions.js';
import {rideTrain} from '../src/stages/nyc/subway.js';
import {fightOnRail,railInput} from '../src/stages/nyc/rail-combat.js';
import {enterHall} from '../src/stages/nyc/concourse.js';

global.fetch=async url=>new Response(fs.readFileSync(url));
await loadNYC();
const p=nycWorld(),w=createWorld(42,p),f=addFighter(w,'hellblock'),cmd=createCommand();
const tick=(button=0)=>{cmd.pressed=button;stepWorld(w,[cmd]);};
const enter=(r,hall=false)=>{
  cmd.held=0;cmd.throttle=0;cmd.brake=hall?1:0;
  placeFighter(w,f,r.x,r.y,r.z,0);tick(ACT.horn);cmd.brake=0;
  assert.equal(f.passenger?.ride.id,r.id,r.name);
  assert.equal(!!f.passenger.walk,hall);
  return f.passenger;
};
let count=0;
for(const r of p.commuter.values()){
  const a=enter(r);
  for(let option=0;option<r.options.length;option++){
    const leg=r.options[option],trip={ride:r,option,boarding:0};
    assert(leg.target.options.length);
    assert(leg.arc.at(-1)>=Math.hypot(leg.path[0][0]-leg.path.at(-1)[0],leg.path[0][1]-leg.path.at(-1)[1])-.01);
    const duration=leg.arc.at(-1)/34+34/3;
    for(let j=0;j<20;j++){
      const sample={ride:r,option,boarding:0};
      rideTrain(sample,duration*j/20);
      assert(sample.pose.every(Number.isFinite));
      assert(Math.abs(sample.pose[1])<175);
    }
    for(const t of [0,1,5]){rideTrain(trip,t);assert(trip.pose.every(Number.isFinite));}
    assert(rideTrain(trip,6000)===leg.target);
    count++;
  }
  tick(ACT.jump);assert(!a.seat.rider);
}
console.log('Commuter boarding',p.commuter.size,'directional legs sampled',count);
for(const id of ['lirr237','mnr1']){
  const r=p.commuter.get(id),a=enter(r);
  const shortest=r.options.reduce((m,l,j)=>l.arc.at(-1)<r.options[m].arc.at(-1)?j:m,0);
  for(let k=0;k<shortest;k++){
    cmd.moveX=1;tick();cmd.moveX=0;
    while(a.lock>0)tick();
  }
  assert.equal(a.option,shortest);
  const leg=r.options[a.option];
  cmd.throttle=1;tick();cmd.throttle=0;
  for(let j=0;j<40000&&f.passenger;j++)tick();
  assert(!f.passenger);
  assert(Math.hypot(f.body.x-leg.target.x,f.body.z-leg.target.z)<90);
  console.log('Full simulated trip',r.label,leg.line,leg.target.name,leg.arc.at(-1).toFixed(1),'m');
}
let tested=0;
for(const r of [...p.stations.values(),...p.commuter.values()]){
  if(!r.options.length)continue;
  const a={ride:r};
  enterHall(a);
  const state=r.hall.platform??r.hall,copy=state.broken;
  state.broken=new Set();
  railInput(a,{held:ACT.fire,pressed:0,moveX:0});
  fightOnRail({passenger:a},{place:{metroRiders:[]}},.016);
  assert(state.broken.size>=4);
  state.broken=copy;tested++;
}
console.log('Station records with destructible sections',tested);
const r=p.stations.get('128'),a=enter(r,true);
cmd.held=ACT.fire;tick();cmd.held=0;
assert([...r.hall.broken].some(k=>k.endsWith(':floor')));
const initial=new Set(r.hall.broken);
const hp=f.armor;
for(let i=0;i<205;i++)tick();
console.log('Enemy return fire',hp,f.armor);
assert(f.armor<hp);
cmd.held=ACT.gun;for(let i=0;i<120;i++)tick();
assert(a.battle.kills>=1);
// Enemy kills can now take out additional individual parts after the first volley.
for(const key of initial)assert(r.hall.broken.has(key));
const saved=new Set(r.hall.broken);
cmd.held=0;tick(ACT.jump);
enter(r,true);assert.deepEqual(r.hall.broken,saved);
tick(ACT.jump);
const t=enter(p.commuter.get('mnr1'),true);
cmd.held=ACT.fire;tick();cmd.held=0;for(let j=0;j<87;j++)tick();cmd.held=ACT.shield;
const before=f.armor;
for(let j=0;j<78;j++)tick();
assert(t.battle.guard&&f.armor===before&&!t.battle.incoming);
for(let j=0;j<90;j++)tick();assert(!t.battle.guard);
cmd.held=0;
assert(t.ride.broken.size>0);tick(ACT.horn);assert(!t.walk);
tick(ACT.fire);assert(t.battle.shots.length>0);
console.log('PASS: damage, station re-entry, enemy fire, shield, kills, boarding and roof weapons');

for(const r of p.boarding){
  const active=enter(r,true);
  cmd.held=ACT.fire;tick();cmd.held=0;
  const state=active.walk.hall.platform??active.walk.hall;
  assert(state.broken.size>0);
  tick(ACT.jump);assert(!f.passenger);
}
console.log('PASS: entered, fired in and exited',p.boarding.length,'boarding locations');
const pieces=p.coast.filter(c=>c.asset?.startsWith('Grand Central · ')&&!c.asset.includes('façade'));
assert.equal(pieces.length,293);
for(const part of pieces){
  const s=part.collision[0];
  w.ruin.hurt(s.cx,(s.minY+s.maxY)/2,s.cz,.1,1e5,null);
  assert(part.ruin.down,part.asset);
}
console.log('PASS:',pieces.length,'Grand Central interior sections destroyed');
enter(p.stations.get('127'),true);
const rival=addFighter(w,'hellblock'),c2=createCommand();
const west=p.stations.get('A27');
placeFighter(w,rival,west.x,west.y,west.z,0);
cmd.pressed=0;c2.brake=1;c2.pressed=ACT.horn;stepWorld(w,[cmd,c2]);
assert(rival.passenger?.walk);
c2.pressed=0;c2.brake=0;cmd.throttle=c2.throttle=1;
for(let i=0;i<1350&&Math.hypot(f.body.x-rival.body.x,f.body.z-rival.body.z)>20;i++)stepWorld(w,[cmd,c2]);
cmd.throttle=c2.throttle=0;
const armor=rival.armor;
cmd.held=ACT.gun;stepWorld(w,[cmd,c2]);
assert(rival.armor<armor);
console.log('PASS: opposing riders in the same Times Square passage dealt damage',armor-rival.armor);
const jamaica=p.commuter.get('lirr102');
const crossing={ride:jamaica,option:0,boarding:0};
rideTrain(crossing,1419/60);
assert(Math.hypot(crossing.pose[0]-15486.54,crossing.pose[2]-6268.83)<2);
assert(crossing.pose[1]-3.6>23.23);
console.log('PASS: 158th Street underpass, train base', (crossing.pose[1]-3.6).toFixed(2),'m');
