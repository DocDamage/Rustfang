import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadNYC,nycData} from '../src/stages/nyc/atlas.js';
import {nycStarts,grid} from '../src/stages/nyc/world.js';
import {worldByName} from '../src/stages/world/registry.js';
import {createWorld,addFighter,placeFighter,stepWorld} from '../src/core/sim.js';
import {createCommand,ACT} from '../src/core/input/actions.js';
import {rideTrain} from '../src/stages/nyc/subway.js';

global.fetch=async url=>new Response(fs.readFileSync(url));
await loadNYC();
const data=nycData(),p=worldByName(nycStarts[0][0])(),land=p.colliders.land;
assert.equal(data.stats.buildings,data.xs.length);
assert.equal(data.stats.roads,data.roads.length);
assert.equal(p.stations.size,496);
assert.equal(p.plan.starts.length,6);
assert.equal(p.bores.flatMap(r=>r.ways).length,data.stats.flag2);
assert.equal(new Set(p.parts.filter(a=>a.kind==='deck').map(a=>a.road.wayId)).size,data.stats.flag1);
const w=createWorld(42,p),f=addFighter(w,'hellblock'),cmd=createCommand();
function tick(action=0){cmd.pressed=action;stepWorld(w,[cmd]);}
const boroughs=new Set();
cmd.throttle=1;
for(const [name,x,z] of nycStarts){
  assert(worldByName(name));
  const spot=grid(p,{name,x,z})[0];
  assert(spot,name);
  const [X,Z,yaw]=spot;
  boroughs.add(land.cover(X,Z)&7);
  placeFighter(w,f,X,land.heightAt(X,Z),Z,yaw);
  for(let i=0;i<35;i++)tick();
  const d=Math.hypot(f.body.x-X,f.body.z-Z);
  assert(d>3&&Number.isFinite(f.body.y)&&Number.isFinite(d)&&f.alive,name);
  console.log(name,'spawn',Math.round(X),Math.round(Z),'travel',d.toFixed(2));
}
assert.equal(boroughs.size,5);
let links=0;
for(const r of p.boarding){
  for(let option=0;option<r.options.length;option++){
    const trip={ride:r,option,boarding:0};
    rideTrain(trip,.5);
    assert(trip.pose.every(Number.isFinite));
    assert(rideTrain(trip,5000)===r.options[option].target);
    links++;
  }
}
console.log('Subway',p.stations.size,'stop records',p.boarding.length,'boarding locations',links,'directional links');
const station=p.boarding.find(r=>r.label.includes('Times Sq')&&r.options.length>1);
assert(station);
placeFighter(w,f,station.x,station.y,station.z,0);
cmd.throttle=0;tick(ACT.horn);
assert(f.passenger);
cmd.moveX=1;tick();cmd.moveX=0;
assert.equal(f.passenger.option,1);
const trip=f.passenger.ride.options[1];
cmd.throttle=1;
for(let i=0;i<18000&&f.passenger;i++)tick();
assert(!f.passenger);
assert(Math.hypot(f.body.x-trip.target.x,f.body.z-trip.target.z)<110);
console.log('Full simulated trip',station.label,trip.line,trip.target.name,trip.arc.at(-1).toFixed(1),'m');
placeFighter(w,f,station.x,station.y,station.z,0);
cmd.throttle=0;tick(ACT.horn);
const first=f.passenger.ride;
const via=first.options.findIndex(o=>o.next!==undefined);
assert(via>=0);
f.passenger.option=via;
const leg=first.options[via],second=leg.target.options[leg.next];
assert.equal(second.line,leg.line);
cmd.throttle=1;tick();tick(ACT.horn);
assert(f.passenger.stay);
for(let i=0;i<18000&&f.passenger?.ride===first;i++)tick();
assert.equal(f.passenger?.ride.id,leg.target.id);
assert.equal(f.passenger.option,leg.next);
assert(!first.seats[0].rider);
for(let i=0;i<18000&&f.passenger;i++)tick();
assert(!f.passenger&&!leg.target.seats[0].rider);
assert(Math.hypot(f.body.x-second.target.x,f.body.z-second.target.z)<110);
console.log('Two stops',first.name,leg.line,leg.target.name,second.target.name);
for(const name of ['Brooklyn Bridge','Manhattan Bridge','Verrazzano','George Washington Bridge','Williamsburg Bridge']){
  const deck=p.parts.filter(s=>s.road?.name.includes(name)).sort((a,b)=>b.a[1]-a.a[1])[0];
  const {piece:{x,z},angle,a,b}=deck;
  placeFighter(w,f,x,(a[1]+b[1])/2+.05,z,angle);
  for(let i=0;i<45;i++)tick();
  const d=Math.hypot(f.body.x-x,f.body.z-z);
  console.log(name,'deck drive',d.toFixed(1),'m');
  assert(d>3&&Math.abs(f.body.y-a[1])<4);
}
const rows=data.roads.filter(r=>r.kind==='motorway'||r.kind.endsWith('_link'));
for(const r of rows)assert(r.lanes>0&&r.width>0&&r.path.every(v=>v.every(Number.isFinite)));
console.log(rows.length,'motorway and link records',p.parts.length,'bridge sections',p.bores.length,'tunnel chains');
for(const kind of ['motorway','motorway_link']){
  const segments=[];
  for(const r of rows)if(!r.flag&&r.kind===kind)for(let j=1;j<r.path.length;j++){
    const [x,z]=r.path[j-1],dx=r.path[j][0]-x,dz=r.path[j][1]-z,l=Math.hypot(dx,dz);
    if(l>100&&land.inside(x+dx*.4,z+dz*.4))segments.push({x:x+dx*.4,z:z+dz*.4,l,yaw:Math.atan2(dx,dz)});
  }
  for(const {x,z,yaw} of segments.sort((a,b)=>b.l-a.l).slice(0,6)){
    placeFighter(w,f,x,land.heightAt(x,z)+.06,z,yaw);
    for(let i=0;i<60;i++)tick();
    const d=Math.hypot(f.body.x-x,f.body.z-z);
    console.log(kind,Math.round(x),Math.round(z),'travel',d.toFixed(1));
    assert(d>5);
  }
}
for(const {road,points} of p.bores.filter(b=>b.road.width>=7).slice(0,6)){
  const a=points[10],b=points[11];
  placeFighter(w,f,a.x,a.y+.06,a.z,Math.atan2(b.x-a.x,b.z-a.z));
  for(let i=0;i<45;i++)tick();
  const d=Math.hypot(f.body.x-a.x,f.body.z-a.z);
  console.log(road.name||road.kind,'tunnel travel',d.toFixed(1));
  assert(d>4&&Math.abs(f.body.y-a.y)<5);
}
for(const asset of ['TKTS · Duffy Square','Statue of Liberty','Grand Central · main concourse',
  'Empire State Building','One World Trade Center · glass','Brooklyn Bridge tower']){
  const a=p.coast.find(s=>s.asset===asset&&!s.ruin?.down);
  const q=a.collision[0];
  w.ruin.hurt(q.cx,(q.minY+q.maxY)/2,q.cz,.35,100000,null);
  assert(a.ruin.down,asset);
}
const building=p.blocks.get(128);
const [x,z]=building.polygons[0][0][0];
w.ruin.hurt(x,building.base+4,z,3,100000,null);
assert(building.ruin.down);
p.blocks.trim(true);
assert(p.blocks.get(128).ruin.down);
console.log('PASS: five boroughs, map integrity, subway, bridge samples and persistent damage');
