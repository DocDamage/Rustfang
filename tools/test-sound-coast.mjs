import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {soundStarts,westStarts} from '../src/stages/crossroads/sound-roads.js';
import {selectGate} from '../src/stages/crossroads/join.js';
import {createWorld,addFighter,placeFighter,stepWorld} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {spawnHeight} from '../src/physics/queries.js';
global.fetch=async url=>new Response(await readFile(url));
await loadElmWorld();
const p=elmWorld(soundStarts[0][0]),w=createWorld(12,p),f=addFighter(w,'hellblock');
console.log(p.sound.spec,p.soundSections.length,p.soundLines.length,p.roads.length,p.transit.cars.length);
const cmd=createCommand();cmd.throttle=1;
for(const [name]of soundStarts){
 selectGate(p,name);
 assert.equal(p.plan.starts.length,6);
 let moved=0;
 for(const [x,z,yaw]of p.plan.starts){
  const y=spawnHeight(w.colliders,x,z);
  placeFighter(w,f,x,y,z,yaw);
  for(let i=0;i<60;i++)stepWorld(w,[cmd]);
  const b=f.body;
  assert(Number.isFinite(b.x+b.y+b.z));
  const distance=Math.hypot(b.x-x,b.z-z);
  if(westStarts.some(r=>r[0]===name))assert(distance>3,name+' blocked at '+x+','+z);
  moved=Math.max(moved,distance);
 }
 console.log(name,Math.round(moved));
 assert(moved>3);
}
const match=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.1;
for(const [id,name,town,kind,old,a,b] of p.sound.audit){
 const found=p.roads.find(r=>r.name===name&&match(a,r.path[0])&&match(b,r.path.at(-1)));
 assert(found,name+' '+id+' '+town);
 assert.equal(!!found.sound,!old,name);
}
console.log('Verified',p.sound.audit.length,'CTDOT ramp records');
for(const s of p.soundSections){
 assert(s.ruin&&s.collision[0]&&s.len>0&&Number.isFinite(s.h+s.width));
}
import {sample} from '../src/stages/crossroads/routes.js';
import {deckAt} from '../src/stages/crossroads/deck.js';
console.log('Upgraded approaches',p.soundUpgrades);
const stalled=[];let runs=0;
for(const name of ['95-N','95-S']){
 const car=p.transit.cars.find(a=>a.path.name===name);
 assert(car.len>50000&&car.path.path[0][1]>34000&&car.path.path.at(-1)[0]>-17000);
}
p.transit.cars.length=0;
w.calm=true;
assert.equal(p.interstate.signs.filter(s=>s.border).length,4);
assert.equal(p.sound.audit.length,376);
assert.equal(p.sound.spec.total-p.sound.westStart,103345);
const road=(name,town)=>p.soundLines.find(r=>r.name===name&&r.way.town===town);
let seams=0;
for(const route of ['95','15']){
 const towns=route==='95'?['GREENWICH','STAMFORD','DARIEN','NORWALK','WESTPORT','FAIRFIELD','BRIDGEPORT']:
  ['GREENWICH','STAMFORD','NEW CANAAN','NORWALK','WESTPORT'];
 for(const dir of ['N','S']){
  const name=route+'-'+dir;
  for(let j=1;j<towns.length;j++){
   const a=road(name,towns[j-1]),b=road(name,towns[j]);
   assert.deepEqual(a.path.at(-1),b.path[0],name+' '+towns[j]);
   const north=dir==='N',q=north?sample(a,a.len-7):sample(b,7);
   const y=Math.max(p.colliders.land.heightAt(q.x,q.z),deckAt(p,q.x,q.z,q.dx,q.dz)?.y??-Infinity);
   placeFighter(w,f,q.x,y,q.z,q.yaw+(north?0:Math.PI));
   for(let i=0;i<64;i++)stepWorld(w,[cmd]);
   const advance=((f.body.x-q.x)*q.dx+(f.body.z-q.z)*q.dz)*(north?1:-1);
   assert(advance>10&&Math.abs(f.body.y-y)<3,name+' seam '+towns[j]+' '+advance+' '+(f.body.y-y));
   seams++;
  }
 }
}
console.log('PASS highway seam drives',seams);
for(const [id,name,town,kind,old,a,b] of p.sound.audit){
 const r=p.crossings.lines.concat(p.soundLines).find(r=>r.name===name&&match(a,r.path[0])&&match(b,r.path.at(-1)));
 assert(r,name);
 const q=sample(r,r.len*.5);
 const y=Math.max(p.colliders.land.heightAt(q.x,q.z),deckAt(p,q.x,q.z,q.dx,q.dz)?.y??-Infinity);
 placeFighter(w,f,q.x,y,q.z,q.yaw);
 for(let i=0;i<32;i++)stepWorld(w,[cmd]);
 const dist=Math.hypot(f.body.x-q.x,f.body.z-q.z);
 if(!(dist>2))stalled.push([id,name,dist]);
 runs++;
}
console.log('Ramp midpoint drives',runs,'stalled',stalled);
assert.deepEqual(stalled,[]);
for(const town of ['STRATFORD','BRIDGEPORT','FAIRFIELD','WESTPORT','NORWALK','DARIEN','STAMFORD','GREENWICH']){
 const s=p.soundSections.find(s=>s.way.name==='95-N'&&s.way.town===town&&s.h>p.colliders.land.heightAt(s.x,s.z)+4);
 assert(s,town);w.ruin.hurt(s.x,s.h,s.z,2,999,f);assert(s.ruin.down,town);
 console.log(town,'deck destroyed');
}
for(const [,x,z]of soundStarts){
 const nearest=p.blocks.centers.find(([,a,b])=>Math.hypot(x-a,z-b)<140);
 assert(nearest);
 const s=p.blocks.get(nearest[0]),q=s.shapes[0];
 w.ruin.hurt(q.cx,s.roof-.5,q.cz,5,1500,f);assert(s.ruin.down);
 p.blocks.trim(true);assert(p.blocks.get(nearest[0]).ruin.down);
}
console.log('PASS persistent building destruction');
{
 const land=p.colliders.land,x=-23047,z=14448.6;
 const y=land.heightAt(x,z),v=land.visualHeightAt(x,z);
 w.ruin.hurt(x,y,z,6,180,f);
 assert(land.heightAt(x,z)<y-1&&land.visualHeightAt(x,z)<v-1);
 console.log('PASS Bridgeport crater collision and terrain');
}
const joints=new Map();
let shared=0;
for(const line of p.soundLines){
 if(line.type==='B')continue;
 for(const [x,z,h] of [line.path[0],line.path.at(-1)]){
  const key=x+','+z;
  if(joints.has(key)){
   assert.equal(joints.get(key),h,line.name+' joint '+key);
   shared++;
  }
  joints.set(key,h);
 }
}
assert(shared>0);
console.log('Matched CTDOT elevation joints',shared);
