import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadNYC} from '../src/stages/nyc/atlas.js';
import {nycWorld} from '../src/stages/nyc/world.js';
import {createWorld,addFighter,placeFighter,stepWorld} from '../src/core/sim.js';
import {createCommand,ACT} from '../src/core/input/actions.js';
import {metroText} from '../src/stages/nyc/subway.js';

global.fetch=async url=>new Response(fs.readFileSync(url));
await loadNYC();
const p=nycWorld(),w=createWorld(21,p),f=addFighter(w,'hellblock'),c=createCommand();
function tick(key=0){c.pressed=key;stepWorld(w,[c]);}
for(const id of ['128','A28','127','A27','725','902','R16']){
  const r=p.stations.get(id);
  console.log(id,r.name,r.x,r.z,r.hall.length);
  placeFighter(w,f,r.x,r.y,r.z,0);
  c.brake=1;tick(ACT.horn);c.brake=0;
  const a=f.passenger;
  assert.equal(a?.ride.id,id);
  assert(a.walk);
  assert.equal(a.walk.stop,r);
  assert(metroText(a,r).includes('board'));
  if(r.hall.ends[r.end].length>1){
    c.brake=1;tick(ACT.horn);c.brake=0;
    assert.notEqual(a.walk.stop,r);
  }
  c.throttle=1;
  const start=[f.body.x,f.body.z];
  for(let i=0;i<1550&&a.walk.stop?.end!==1-r.end;i++)tick();
  assert.equal(a.walk.stop?.end,1-r.end);
  console.log('Transfer',a.walk.stop.id,Math.hypot(f.body.x-start[0],f.body.z-start[1]).toFixed(1),'m');
  c.throttle=0;
  if(id==='128'){
    const seat=a.walk.stop.seats[0],other={};
    seat.rider=other;tick(ACT.horn);tick();
    assert(a.walk.blocked&&seat.rider===other&&a.seat.rider===f);
    seat.rider=null;
  }
  tick(ACT.horn);
  assert(!a.walk&&a.ride.end!==r.end&&a.seat.rider===f&&!r.seats[0].rider);
  tick(ACT.jump);assert(!f.passenger&&!p.metroRiders.has(f));
}
console.log('PASS: seven station entries, transfers in both directions and seat release');
const start=p.stations.get('127');
placeFighter(w,f,start.x,start.y,start.z,0);
tick(ACT.horn);
const trip=f.passenger;
trip.option=start.options.findIndex(o=>o.line==='2'&&o.target.id==='128');
assert(trip.option>=0);
c.throttle=1;tick();c.throttle=0;c.brake=1;
for(let i=0;i<6500&&f.passenger&&!trip.walk;i++)tick();
assert(trip.walk&&trip.ride.id==='128');
c.brake=0;c.throttle=1;
for(let i=0;i<1500&&!trip.walk.stop?.end;i++)tick();
c.throttle=0;tick(ACT.horn);assert.equal(trip.ride.id,'A28');
assert(['A','C','E'].includes(trip.ride.options[trip.option].line));
tick(ACT.jump);
const gate=p.stations.get('128').gateway;
placeFighter(w,f,gate.x,p.colliders.land.heightAt(gate.x,gate.z),gate.z,0);
c.brake=1;tick(ACT.horn);assert(f.passenger?.walk);
tick(ACT.jump);assert(!f.passenger);
const shape=gate.host.collision[0];
w.ruin.hurt(shape.cx,shape.minY+.7,shape.cz,.4,10000,null);
assert(gate.host.ruin.down);
console.log('PASS: Times Square 2 to Penn, concourse to A/C/E, East End Gateway entry and damage');
