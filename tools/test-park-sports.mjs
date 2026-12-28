// Full stitched map, including streamed buildings, real vehicle contact and live commands.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {registerWorldLoaders,coldWorld,worldByName} from '../src/stages/world/registry.js';
import {loadElmWorld} from '../src/stages/elm-city/world-data.js';
import {createBody,moveBody} from '../src/physics/body.js';
import {DRIVE} from '../src/config/drive.js';
import {createWorld,addFighter,placeFighter,stepWorld} from '../src/core/sim.js';
import {createCommand,ACT} from '../src/core/input/actions.js';
import {at} from '../src/stages/sports/grounds.js';
import {sportStarts} from '../src/stages/sports/map.js';
import {openGround,nearestOpen} from '../src/stages/world/plan.js';
import {sportsShot,parkPlay} from '../src/render/world/park-play.js';
import {PerspectiveCamera} from 'three';

global.fetch=async url=>new Response(await readFile(url));
registerWorldLoaders(loadElmWorld);
const name='Harlem · Holcombe Rucker Park';
await coldWorld(name)();
const p=worldByName(name)(),land=p.colliders.land;
assert.equal(p.name,name);
assert.equal(p.parkRoads.length,16);
console.log("Block infill",p.parkBlocks.length,[...new Set(p.parkBlocks.map(b=>b.name))]);
assert(p.parkBlocks.some(b=>b.x<0)&&p.parkBlocks.some(b=>b.x>0));
const w=createWorld(42,p),f=addFighter(w,'hellblock'),cmd=createCommand(),s=w.sports;
const camera=new PerspectiveCamera(60,1.6,.1,450),view=parkPlay();
const failures=[];
function tick(hit=0){cmd.pressed=hit;stepWorld(w,[cmd]);}
function drive(a){
 const b=createBody(a.X,land.heightAt(a.X,a.Z),a.Z);
 for(const key of ['radius','height','axle','step','snap'])b[key]=DRIVE[key];
 b.yaw=Math.atan2(a.x-a.X,a.z-a.Z);
 const last=a.outer?12:Math.min(9,(a.side?a.w:a.d)-3);
 for(let d=.25;d<a.length-last;d+=.25){
  const x=a.X+Math.sin(b.yaw)*d,z=a.Z+Math.cos(b.yaw)*d;
  b.vx=60*(x-b.x);b.vz=60*(z-b.z);b.vy-=DRIVE.gravity/60;
  const y=b.y;
  moveBody(p.colliders,b,1/60);
  assert(!b.wall.hit&&Math.hypot(x-b.x,z-b.z)<.35&&b.y>=land.waterAt(x,z)&&Math.abs(y-b.y)<1,
   'access at '+[x,z,b.y,b.wall.shape?.group]);
 }
}
function round(a){
 let point;
 if(a.name){
  assert(worldByName(a.name));
  drive(a);
  sportStarts(p,a.name);
  assert.equal(p.plan.starts.length,6);
  for(const [x,z] of p.plan.starts)assert(openGround(p,x,z,2.5),'blocked start');
  point=[p.spawn.x,p.spawn.z];
 }else point=nearestOpen(p,...at(a,0,a.sport==='pickleball'?3:5),1.5,14);
 assert(point,'no open spot');
 const [x,z]=point;
 placeFighter(w,f,x,land.heightAt(x,z),z,a.yaw);
 tick();
 assert(s.here===a,'found '+s.here?.title);
 tick(ACT.horn);
 assert(s.active,'no session');
 for(let j=0;j<5;j++){
  assert.equal(s.phase,'aim');
  const step=(hit=0)=>s.tick(f,{...cmd,pressed:hit},1/60,true);
  for(let i=0;i<120&&s.meter<s.offset/s.span&&j!==4;i++)step();
  step(ACT.horn);
  for(let i=0;i<120&&s.meter<0;i++)step();
  step(ACT.horn);
  for(let i=0;i<400&&s.phase==='flight';i++){
   step();view.update(s);sportsShot(s,camera,false);
   assert(camera.matrixWorld.elements.every(Number.isFinite));
  }
  assert.equal(s.phase,'result');
  assert.equal(s.score,Math.min(j+1,4),s.result);
  if(j<4)for(let i=0;i<61&&s.phase==='result';i++)step();
 }
 assert.equal(s.best,4);
 tick(ACT.horn);assert(s.active&&s.score===0&&s.tries===0);
 tick(ACT.jump);assert(!s.active);
 console.log(a.title,a.sport,'OK');
}
for(const a of p.sports){
 try{round(a);}catch(e){failures.push([a.title,e.message.slice(0,200)]);}
}
assert.deepEqual(failures,[]);
assert.equal(new Set(p.sports.map(a=>a.sport)).size,7);
console.log('PASS',p.sports.length,'playable facilities');
