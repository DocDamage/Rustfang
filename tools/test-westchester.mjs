// Real vehicle collision solver with prescribed steering, 30 m/s, one continuous run per direction.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {registerWorldLoaders,coldWorld,worldByName} from '../src/stages/world/registry.js';
import {loadElmWorld} from '../src/stages/elm-city/world-data.js';
import {createBody,moveBody} from '../src/physics/body.js';
import {DRIVE} from '../src/config/drive.js';
import {route,sample} from '../src/stages/crossroads/routes.js';
import {deckAt} from '../src/stages/crossroads/deck.js';
import {nyStarts} from '../src/stages/crossroads/ny-starts.js';
import {DX,DZ} from '../src/stages/crossroads/westchester.js';
global.fetch=async url=>new Response(await readFile(url));
registerWorldLoaders(loadElmWorld);
const start=process.env.START||'New York City · Times Square';
await coldWorld(start)();
const p=worldByName(start)(),land=p.colliders.land;
assert.equal(p.name,start);
for(const [name] of nyStarts)assert.equal(p.transit.starts.get(name).length,6);
console.log('Combined world',p.spawn,p.sound.westchester.count,p.nycPlan.nyc.refs.length);
const levels=new Map(),ids=new Set();
for(const [,,id,,,,path] of p.sound.westchester.highways){
 ids.add(id);
 for(const [x,z,y] of [path[0],path.at(-1)]){
  const key=x+','+z;
  if(levels.has(key))assert.equal(y,levels.get(key),'Vertical seam at '+key);
  levels.set(key,y);
 }
}
for(const id of [23470442,23471442,113526863,113526864])assert(ids.has(id),'Missing airport ramp '+id);
let through;
function drive(name,path){
 const line=route(path,0),a=sample(line,1);
 if(name==='95-S')through=line;
 const b=createBody(a.x,Math.max(land.heightAt(a.x,a.z),deckAt(p,a.x,a.z,a.dx,a.dz)?.y??-Infinity),a.z);
 for(const key of ['radius','height','axle','step','snap'])b[key]=DRIVE[key];
 let hits=0,peak=0,gap=0,wet=0;
 for(let d=1.5;d<line.len-1;d+=.5){
  const q=sample(line,d);
  b.yaw=q.yaw;
  b.vx=60*(q.x-b.x);b.vz=60*(q.z-b.z);b.vy-=DRIVE.gravity/60;
  const y=b.y;
  moveBody(p.colliders,b,1/60);
  if(b.wall.hit&&hits++<4)console.log('hit',d,b.x,b.z,b.y,b.wall.shape?.road,b.wall.shape?.group);
  if(b.y<land.waterAt(b.x,b.z))wet++;
  if(Math.abs(y-b.y)>1)console.log('jump',b.x,b.z,b.y,y);
  peak=Math.max(peak,Math.abs(y-b.y));
  gap=Math.max(gap,Math.hypot(b.x-q.x,b.z-q.z));
  if(d%1000===0)p.blocks.trim(true);
 }
 console.log(name,Math.floor(line.len),'m',{hits,peak,gap,wet});
 if(hits||peak>1.5||gap>1||wet)process.exitCode=1;
}
for(const [label,ny] of [['95','I 95'],['15','Hutchinson River Parkway']]){
 for(const dir of ['S','N']){
  const south=dir==='S',name=label+'-'+dir;
  const ct=p.soundLines.find(a=>a.name===name&&a.way.town==='GREENWICH');
  const path=ct.path.slice(0,14).reverse(),roads=p.soundLines.filter(a=>a.name===ny);
  const seen=new Set();
  while(true){
   const [x,z]=path.at(-1);
   const road=roads.find(r=>{const [u,v]=r.path.at(south?0:-1);return u===x&&v===z;});
   if(!road)break;
   assert(!seen.has(road));seen.add(road);
   path.push(...(south?road.path:road.path.slice().reverse()).slice(1));
  }
  assert(seen.size>=40,name+' disconnected after '+seen.size);
  const [x,z]=path.at(-1);
  const city=p.nycPlan.roads.find(r=>{
   const [u,v]=r.path.at(south?0:-1);
   return r.kind==='motorway'&&Math.hypot(u+DX-x,v+DZ-z)<.25;
  });
  assert(city,'Missing NYC approach '+name);
  const approach=city.path.map(([u,v])=>[u+DX,v+DZ]);
  path.push(...(south?approach:approach.reverse()).slice(1));
  drive(name,south?path:path.reverse());
 }
}
// Check every motorway and ramp way independently from its first to last surveyed station.
let failed=0,total=0,touches=0,ramps=0,maxGap=0;
for(const [name,kind,id,town,,,path] of p.sound.westchester.highways)if(kind==='XR'||kind==='M'){
 if(kind==='XR')ramps++;
 const line=route(path,0),a=sample(line,0);
 const b=createBody(a.x,Math.max(land.heightAt(a.x,a.z),path[0][2]),a.z);
 for(const key of ['radius','height','axle','step','snap'])b[key]=DRIVE[key];
 let gap=0,peak=0,hits=0;
 for(let d=.5;d<line.len;d+=.5){
  const q=sample(line,d),y=b.y;
  b.yaw=q.yaw;b.vx=60*(q.x-b.x);b.vz=60*(q.z-b.z);b.vy-=DRIVE.gravity/60;
  moveBody(p.colliders,b,1/60);
  if(b.wall.hit)hits++;
  if(Math.abs(y-b.y)>1)console.log('jump',b.x,b.z,b.y,y);
  peak=Math.max(peak,Math.abs(y-b.y));
  gap=Math.max(gap,Math.hypot(b.x-q.x,b.z-q.z));
  if(gap>1.5)break;
 }
 total++;touches+=hits;maxGap=Math.max(gap,maxGap);
 if(gap>1.5||peak>1.5){failed++;console.log('road issue',id,town,hits,gap,peak,b.x,b.z,b.wall.shape?.road);}
 if(total%35===0)p.blocks.trim(true);
}
console.log({total,ramps,failed,touches,maxGap});
assert.equal(ramps,1014);
assert.equal(total,2177);
assert.equal(failed,0);
assert.equal(touches,0);
// Transit and streamed destruction must continue to use world coordinates.
const {createWorld,addFighter,placeFighter,stepWorld}=await import('../src/core/sim.js');
const {createCommand,ACT}=await import('../src/core/input/actions.js');
p.blocks.trim(true);
const w=createWorld(42,p),f=addFighter(w,'hellblock'),cmd=createCommand();
const station=p.boarding.find(r=>r.label.includes('Times Sq')&&r.options.length>1);
placeFighter(w,f,station.x+DX,station.y,station.z+DZ,0);
cmd.pressed=ACT.horn;stepWorld(w,[cmd]);cmd.pressed=0;
assert(f.passenger);
const trip=f.passenger.ride.options[0];
cmd.throttle=1;
for(let i=0;i<18000&&f.passenger;i++)stepWorld(w,[cmd]);
assert(!f.passenger);
assert(Math.hypot(f.body.x-trip.target.x-DX,f.body.z-trip.target.z-DZ)<110);
console.log('Connected subway',station.label,trip.target.name);
p.colliders.ensureArea(DX-100,DZ-100,DX+100,DZ+100);
const s=p.nycPlan.structures.find(s=>s.ruin&&s.polygons&&s.shapes.length===1&&!s.room);
assert(s&&s.proxy.shapes[0].cx===s.shapes[0].cx+DX);
const [[x,z],[u,v]]=s.polygons[0][0];
w.ruin.hurt((x+u)/2+DX,s.base+1,(z+v)/2+DZ,4,250,null);
assert(s.ruin.health<s.ruin.strength||s.proxy.shell);
p.blocks.trim(true);
assert(p.nycPlan.structures.includes(s));
console.log('NYC damage persisted',s.id);
// Run an uninterrupted southbound car trip with game inputs only.
// Park ambient traffic for repeatability. The browser test retains traffic.
const {forceForm}=await import('../src/modes/state.js');
const parked=p.transit.cars.splice(0);
forceForm(f,'car');
const road=through,startPoint=sample(road,1);
const first=deckAt(p,startPoint.x,startPoint.z,startPoint.dx,startPoint.dz);
placeFighter(w,f,startPoint.x,first.y,startPoint.z,startPoint.yaw);
const placement=f.placement;
let d=1,error=0,contacts=0;
for(let i=0;i<65000&&d<road.len-12;i++){
 const b=f.body,aim=sample(road,d+10);
 const angle=f.yaw-Math.atan2(aim.x-b.x,aim.z-b.z);
 cmd.moveX=Math.min(1,Math.max(-1,2.8*Math.atan2(Math.sin(angle),Math.cos(angle))));
 cmd.throttle=Math.hypot(b.vx,b.vz)<29?1:0;
 const here=sample(road,d),X=b.x,Z=b.z;
 stepWorld(w,[cmd]);
 if(b.wall.hit)contacts++;
 d+=(b.x-X)*here.dx+(b.z-Z)*here.dz;
 const q=sample(road,d);
 error=Math.max(error,Math.hypot(q.x-b.x,q.z-b.z));
 assert(f.alive&&f.placement===placement&&error<5,'Departed I-95 at '+[d,b.x,b.z,b.y,error]);
 if(i%10000===0)console.log('I-95 controls',i,d,error,contacts);
}
console.log('I-95 trip',d,error,contacts);
assert(d>=road.len-12&&contacts===0);
p.transit.cars.push(...parked);
