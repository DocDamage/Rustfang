import {readFile,writeFile} from 'node:fs/promises';
import {registerWorldLoaders,coldWorld,worldByName} from '../../src/stages/world/registry.js';
import {loadElmWorld} from '../../src/stages/elm-city/world-data.js';
import {sample} from '../../src/stages/crossroads/routes.js';
import {deckAt} from '../../src/stages/crossroads/deck.js';
import {south} from './route.mjs';
import {createWorld,addFighter,placeFighter,stepWorld} from '../../src/core/sim.js';
import {forceForm} from '../../src/modes/state.js';
import {createCommand} from '../../src/core/input/actions.js';
global.fetch=async url=>new Response(await readFile(url));
registerWorldLoaders(loadElmWorld);
const name='Downtown New Haven';
await coldWorld(name)();
const p=worldByName(name)(),land=p.colliders.land;
const line=south(p);
const dest=process.argv[2];
const w=createWorld(42,p),f=addFighter(w,'hellblock'),cmd=createCommand();
forceForm(f,'car');
const start=550,end=line.len-12,at=sample(line,start);
placeFighter(w,f,at.x,Math.max(land.heightAt(at.x,at.z),deckAt(p,at.x,at.z,at.dx,at.dz)?.y??-100),at.z,at.yaw);
const placement=f.placement,b=f.body,t=p.transit,frames=[],trail=[];
let d=start,contacts=0,error=0,next=start,last=0,tick=0;
const lane=m=>Math.min(5.35,Math.max(0,(m-6800)*.025),4.45+Math.max(0,(79000-m)*.02));
const details=[650,1130,2610,14800,24310,30350,35100,48620,61150,78650,81000,87200,96000,end-110];
function nearby(cars,x=0,z=0){
 const result=[];
 for(const [i,a]of cars.entries()){
  if(Math.abs(a.x+x-b.x)>245||Math.abs(a.z+z-b.z)>245)continue;
  const {yaw,crash,chase,d,lane}=a;
  result.push([i,a.x,a.y,a.z,yaw,crash,chase,d,lane]);
 }
 return result;
}
console.log('Traffic',t.cars.length);
w.events.on('blast',a=>{if(a.id==='fuel'&&Math.hypot(a.x-b.x,a.z-b.z)<800)console.log('tanker',d|0,a.x|0,a.z|0)});
while(d<end&&tick<300000){
 const aim=sample(line,d+10,lane(d+10));
 const angle=f.yaw-Math.atan2(aim.x-b.x,aim.z-b.z);
 cmd.moveX=Math.min(1,Math.max(-1,2.8*Math.atan2(Math.sin(angle),Math.cos(angle))));
 cmd.throttle=Math.hypot(b.vx,b.vz)<26?1:0;
 const here=sample(line,d),X=b.x,Z=b.z;
 stepWorld(w,[cmd]);tick++;
 if(b.wall.hit&&contacts++%120===0)console.log('contact',d,b.y,b.wall.shape?.road,b.wall.shape?.cx,b.wall.shape?.cz);
 d+=(b.x-X)*here.dx+(b.z-Z)*here.dz;
 for(let j=0;j<2;j++){const a=sample(line,d);d+=(b.x-a.x)*a.dx+(b.z-a.z)*a.dz;}
 const q=sample(line,d,lane(d)),e=Math.hypot(q.x-b.x,q.z-b.z);
 error=Math.max(error,e);
 if(!f.alive||f.placement!==placement||e>8)throw Error('Departed I-95 at '+[d,b.x,b.z,b.y,e,f.armor]);
 if(tick%60===1)trail.push([tick,d,b.x,b.y,b.z,f.armor,contacts]);
 if(tick%1200===0){
  if(d-last<40)throw Error('Stuck at '+d);
  last=d;
  console.log(tick,d|0,f.armor,error.toFixed(1),contacts);
 }
 const clip=details.findIndex(k=>d>=k&&d<k+105);
 if(d>=next||d>=end||clip>=0&&tick%4===0){
  if(d>=next)next+=100;
  frames.push({tick,d,x:b.x,y:b.y,z:b.z,yaw:f.yaw,speed:Math.hypot(b.vx,b.vz),clip,
   cars:nearby(t.cars),city:nearby(p.nycPlan.fleet.cars,-90250,60500)});
 }
}
console.log({start,d,end,tick,error,contacts,armor:f.armor,frames:frames.length});
if(d<end)throw Error('Did not finish');
if(dest)await writeFile(dest,JSON.stringify({start,end,frames,trail,contacts,error,count:t.cars.length}));
