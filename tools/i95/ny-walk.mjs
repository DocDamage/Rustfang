import {readFile} from 'node:fs/promises';
import {registerWorldLoaders,coldWorld,worldByName} from '../../src/stages/world/registry.js';
import {loadElmWorld} from '../../src/stages/elm-city/world-data.js';
import {createBody,moveBody} from '../../src/physics/body.js';
import {ROBOT} from '../../src/config/robot.js';
import {nyClubs} from '../../src/stages/crossroads/ny-clubs.js';
import {H} from '../../src/stages/crossroads/ny-rooms.js';
import {walk} from './walk.mjs';
global.fetch=async url=>new Response(await readFile(url));
registerWorldLoaders(loadElmWorld);
const name=nyClubs[0].name;
await coldWorld(name)();
const p=worldByName(name)();
const ct=await walk(p);
console.log(ct);
if(ct.failures.length||ct.clubs!==13||p.clubs.length!==19)process.exitCode=1;
for(const {club:o,layout,y} of p.clubs.filter(a=>a.club.ny)){
 const {x,z,W,D,c,s}=o;
 const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
 const b=createBody(x,y,z);
 for(const k of ['height','radius','snap','step'])b[k]=ROBOT[k];
 b.axle=0;
 const goals=layout.floors.flatMap((f,i)=>f.goals.map(([n,u,v])=>[f.name+' '+n,u,v,y+i*H]));
 const seen=new Set(),queue=[[0,Math.round(D+3),y]],found=new Set();
 for(const [u,v,Y] of queue){
  if(Math.abs(u)>=W||v< -D||v>D+4||found.size===goals.length)continue;
  for(const [n,i,j,h] of goals)if(Math.abs(h-Y)<.8&&Math.hypot(i-u,j-v)<1.55)found.add(n);
  for(const [du,dv] of [[0,-1],[1,0],[-1,0],[0,1]]){
   const [X,Z]=point(u,v);
   Object.assign(b,{x:X,z:Z,y:Y,grounded:true,vx:(du*c+dv*s)*6,vz:(dv*c-du*s)*6,vy:-1});
   moveBody(p.colliders,b,1/6);
   const [A,B]=point(u+du,v+dv);
   if(Math.hypot(b.x-A,b.z-B)>.085||b.y>Y+.91||b.y<y-.8||!b.grounded)continue;
   const key=[u+du,v+dv,Math.round((b.y-y)*4)].join();
   if(seen.has(key))continue;
   seen.add(key);queue.push([u+du,v+dv,b.y]);
  }
 }
 // Independently test each return flight at the fixed simulation rate.
 for(let i=1;i<layout.floors.length;i++){
  const [X,Z]=point(W-2.2,-10.4);
  Object.assign(b,{x:X,z:Z,y:y+i*H,grounded:true,vy:0});
  for(let t=0;t<210;t++){
   Object.assign(b,{vx:s*6,vz:c*6,vy:b.vy-ROBOT.gravity/60});
   moveBody(p.colliders,b,1/60);
  }
  const [A,B]=point(W-2.2,10.6);
  if(Math.hypot(A-b.x,B-b.z,b.y-y-(i-1)*H)>.2)throw Error(o.name+' descent '+i);
 }
 console.log(o.title,found.size,'/',goals.length,'missed',goals.filter(([n])=>!found.has(n)),
  'return flights',layout.floors.length-1);
 if(found.size!==goals.length)process.exitCode=1;
}
