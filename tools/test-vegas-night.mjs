import assert from 'node:assert/strict';
import { createWorld,addFighter,stepWorld,placeFighter } from '../src/core/sim.js';
import { createCommand,ACT } from '../src/core/input/actions.js';
import { loadVegas } from '../src/stages/vegas/map.js';
import { vegasWorld } from '../src/stages/world/vegas.js';
import { inPolygon } from '../src/physics/prisms.js';
import { openGround } from '../src/stages/world/plan.js';

await loadVegas();
const p=vegasWorld('Vegas • Red Light District');
const {night,life,colliders:set}=p;
const w=createWorld(901,p),f=addFighter(w,'hellblock'),cmd=createCommand();
const press=key=>{cmd.pressed=key;stepWorld(w,[cmd]);cmd.pressed=0;};
assert.equal(life.minutes,1335);
assert.equal(p.plan.starts.length,6);
assert.equal(p.districts.at(-1).street,'Highland Drive');
assert.equal(night.rooms.length,19);
assert.equal(night.sites.size,13);
const gates=p.parts.filter(a=>a.kind==='nightArch');
assert.equal(gates.length,3);
assert.equal(p.parts.filter(a=>a.kind==='nightValet').length,8);
for(const a of gates)assert(openGround(p,a.piece.x,a.piece.z,2));
assert(p.parts.filter(a=>a.kind==='nightPalm').length>=150);
press(0);assert.equal(life.target.type,'night');
for(const r of night.rooms){
  const s=p.blocks.get(r.index),{W,D,title}=r.club;
  for(const k of [-1,1])for(const z of [-D+.1,0,D-.1])
    assert(inPolygon(s.polygons[0],...r.at((W-.1)*k,z)),title);
  for(let k=-4;k<=5;k+=.5)assert(openGround(p,...r.at(0,D+k),.84),title);
  assert(Math.abs(set.land.heightAt(r.x,r.z)-r.y)<.001,title);
  const move=v=>{
    const [x,z]=r.at(0,D-v);
    placeFighter(w,f,x,r.y,z,r.angle+Math.PI);
    press(ACT.horn);
  };
  move(-1);assert(!life.visited.has(title),title);
  move(3.5);assert(life.visited.has(title),title);
}
press(0);
assert.match(life.action,/complete/);
for(const type of ['delivery','food','repair','home']){press(ACT.taunt);assert.equal(life.target.type,type);}
console.log('19 check-ins, all doors, rooms, gates and activity switching passed');
// Drive the actual player through each entrance, with steering neutral.
for(const r of night.rooms){
  const [x,z]=r.at(0,r.club.D+5);
  placeFighter(w,f,x,set.land.heightAt(x,z),z,r.angle+Math.PI);
  cmd.throttle=1;
  let depth=0;
  for(let i=0;i<180&&depth<3;i++){
    stepWorld(w,[cmd]);
    depth=r.camera.local(f.body.x,f.body.z)[1];
  }
  assert(depth>=3,r.club.title+' drive-in depth '+depth);
  cmd.throttle=0;
}
console.log('Hellblock drove through all 19 doorways');
const room=night.rooms.find(r=>r.club.style==='diner');
const host=p.blocks.get(room.index),owner=host.ruin;
const hit=(u,v,radius,power)=>{
  const [x,z]=room.at(u,v);
  w.ruin.hurt(x,room.y+.9,z,radius,power,f);
};
const counter=owner.shapes.find(b=>b.interior&&Math.hypot(b.cx-room.at(-6,0)[0],b.cz-room.at(-6,0)[1])<.01);
assert(counter);
hit(-6,0,1.6,48);
assert(!owner.down&&!w.ruin.byShape.has(counter)&&owner.cuts.length);
const furniture=owner.shapes.filter(a=>a.interior);
const cuts=owner.cuts.length;
hit(7,room.club.D,2.7,48);
assert(!owner.down&&owner.cuts.length>cuts);
p.blocks.trim(true);
assert.equal(p.blocks.get(room.index),host);
assert(furniture.every(a=>owner.shapes.includes(a)&&w.ruin.byShape.get(a)===owner));
assert(openGround(p,...room.at(0,room.club.D),1));
assert(openGround(p,...room.at(7,room.club.D),.6));
hit(-7,room.club.D,4,10000);
assert(owner.down&&!room.camera.occupies());
assert(furniture.every(a=>!w.ruin.byShape.has(a)));
console.log('Counter fracture, second wall opening, re-stream and collapse passed');
