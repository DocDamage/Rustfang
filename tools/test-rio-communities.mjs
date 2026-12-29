import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadRio,rioData} from '../src/stages/rio/atlas.js';
import {hillsideStarts} from '../src/stages/rio/communities.js';
import {worldByName} from '../src/stages/world/registry.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {openGround} from '../src/stages/world/plan.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadRio();
const r=rioData(),areas=new Map(),ids=[29,43,45,3,93,141,35,42];
let total=0;
for(let i=0;i<r.count;i++)if(r.community[i]&&r.refs[i]!==0xffffffff){
  const code=r.community[i];
  total++;areas.set(code,(areas.get(code)??0)+1);
}
console.log(total,'active community buildings in',areas.size,'codes;',r.paths.length,
  'paths,',r.steps.length,'stairways');
assert(areas.size>850&&total>150000);
const p=worldByName(hillsideStarts[0][0])(),w=createWorld(41,p),driver=addFighter(w,'hellblock');
const cmd=createCommand();cmd.throttle=1;
const level=p.colliders.land.heightAt;
for(const asset of ['Feira','Poste','Bandeirinhas']){const objects=p.coast.filter(o=>o.asset===asset);
console.log(asset,objects.length);assert(objects.length>0);}
for(const [i,[name,x,z]] of hillsideStarts.entries()){
  assert(worldByName(name));
  const code=ids[i];
  const list=[];
  for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    for(const key of r.index.tiles.get((Math.floor(x/100)+a)*1000+Math.floor(z/100)+b)??[]){
      if(r.community[key]===code)list.push(key);
    }
  }
  assert(list.length>10);
  const id=list.find(k=>p.blocks.get(k).tank);
  assert(id!==undefined);
  const s=p.blocks.get(id),t=s.tank;
  assert.equal(s.shapes.length,s.room?3+s.room.boxes.filter(b=>b.solid).length:2);
  for(const shape of s.shapes)assert.equal(w.ruin.byShape.get(shape),s.ruin);
  assert.equal(w.ruin.byShape.get(s.shapes[1]),s.ruin);
  w.ruin.hurt(t.x,s.roof+1.02,t.z,.19,20000,null);
  assert(s.ruin.down);
  p.blocks.trim(true);
  assert.equal(p.blocks.get(id),s);
  console.log(name,areas.get(code),'buildings, rooftop hit persisted');
}
for(const key of ['Escadaria','Beco','Feira','Poste','Bandeirinhas']){
  const o=p.coast.find(a=>a.asset===key&&a.ruin&&!a.ruin.down);
  const shape=o.collision[0];
  w.ruin.hurt(shape.cx,shape.maxY,shape.cz,.1,10000,null);
  assert(o.ruin.down);
}
for(const [x,z,yaw] of p.plan.starts){
  assert(openGround(p,x,z,1.3));
  placeFighter(w,driver,x,level(x,z),z,yaw);
  for(let i=0;i<30;i++)stepWorld(w,[cmd]);
  assert(Math.hypot(driver.body.x-x,driver.body.z-z)>1);
}
console.log('PASS: eight communities, destructible stairs, walks and rooftop tanks, six Santa Marta starts');
const fields=p.coast.filter(a=>['Quadra','Basquete'].includes(a.asset));
assert(fields.length===r.courts.list.length&&fields.length>60);
for(const a of fields){
  assert(a.ruin&&a.collision.every(s=>w.ruin.byShape.get(s)===a.ruin));
  const shape=a.collision[0];
  assert(Math.abs(shape.maxY-level(a.x,a.z))<.24);
  if(!a.ruin.down)w.ruin.hurt(a.x,shape.maxY,a.z,.12,10000,null);
  assert(a.ruin.down);
}
console.log('PASS:',fields.length,'mapped courts with collision and independent damage');
