import {checkWater} from "./water.mjs";
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {loadElmWorld,elmWorld} from '../../src/stages/elm-city/world-data.js';
import {valleyNames} from '../../src/stages/valley/install.js';
import {campusNames} from '../../src/stages/schools/install.js';
import {createBody,moveBody} from '../../src/physics/body.js';
import {at} from '../../src/stages/sports/grounds.js';
import {openGround} from '../../src/stages/world/plan.js';
import {sample} from '../../src/stages/crossroads/routes.js';
global.fetch=async url=>new Response(await readFile(url));
await loadElmWorld();
const p=elmWorld(campusNames[0]),land=p.colliders.land;
const problems=[];
for(const name of [...valleyNames,...campusNames]){
 const starts=p.transit.starts.get(name);
 assert.equal(starts.length,6);
 for(const [x,z] of starts)if(!openGround(p,x,z,2.5))problems.push([name,x,z,"blocked start"]);
}
console.log('starts OK',p.name,p.river.entries.length-p.river.firstHome,'new buildings');
function walk(c,u,v,H,U,V,Y){
 const [x,z]=at(c,u,v),b=createBody(x,c.y+H,z);
 b.radius=.46;b.height=1.88;b.grounded=true;
 const count=Math.ceil(Math.hypot(U-u,V-v)*10);
 for(let i=1;i<=count;i++){
  const q=at(c,u+(U-u)*i/count,v+(V-v)*i/count);
  b.vx=60*(q[0]-b.x);b.vz=60*(q[1]-b.z);b.vy-=.5;
  moveBody(p.colliders,b,1/60);
  if(b.wall.hit||Math.hypot(q[0]-b.x,q[1]-b.z)>.18){
   problems.push([c.title,u,v,H,U,V,i,'wall',b.wall.shape?.group]);return;
  }
 }
 if(Math.abs(b.y-c.y-Y)>.18)problems.push([c.title,u,v,H,U,V,'height',b.y-c.y]);
}
for(const c of p.campuses){
 const main=p.coast.find(a=>a.school?.name===c.name&&a.school.kind==='school');
 assert.equal(main.school.rooms.length,40);
 assert.equal(new Set(main.school.rooms.map(r=>r.number)).size,40);
 for(const {u,v,h} of main.school.rooms)walk(c,u,0,h,u,v,h);
 walk(c,0,24,0,0,-22,0);
 for(const s of [1,-1]){
  walk(c,62.7*s,-12,0,62.7*s,12,5);
  walk(c,62.7*s,12,5,56.9*s,12,5);
  walk(c,56.9*s,12,5,56.9*s,0,5);
  walk(c,56.9*s,0,5,0,0,5);
  walk(c,56.9*s,0,0,56.9*s,-12,0);
  walk(c,56.9*s,-12,0,62.7*s,-12,0);
 }
 console.log(c.title,'40 doors, entrance hall and two ramps',problems.length,'issues');
}
for(const [j,r] of p.historyRoutes.entries()){
 let wet=0;
 for(let d=0;d<r.len;d+=15){
  const {x,z}=sample(r,d);
  if(land.waterAt(x,z)>land.heightAt(x,z)&&!p.interstate.query(x,z)?.length)wet++;
 }
 console.log(valleyNames[j],Math.round(r.len),'m, uncovered wet samples',wet);
}
const spine=p.river.land[4].filter(([,t])=>t.highway);
const ids=new Set(p.inland.streets.map(a=>a.id));
assert(spine.every(([i])=>ids.has(i)));
console.log(spine.length,'CT 80 road ids,',p.coast.filter(a=>a.estate).length,'estates,',
  p.coast.filter(a=>a.parcel).length,'plots');
console.log(problems.slice(0,6));assert.equal(problems.length,0);
checkWater(p);
for(const s of [-1,1])walk(p.coco,17.4*s,15,0,0,15,6.07);
assert.deepEqual(problems,[]);
console.log('PASS both stairways to the Parrot’s Perch bridge');
