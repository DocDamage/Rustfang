// Follow both I-95 centre lines with the live 60 Hz wall and ground solver.
// Tangent velocity is prescribed. No teleports, AI, combat or traffic in the clearance test.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {createBody,moveBody} from '../src/physics/body.js';
import {DRIVE} from '../src/config/drive.js';
import {sample} from '../src/stages/crossroads/routes.js';
import {deckAt} from '../src/stages/crossroads/deck.js';
global.fetch=async url=>new Response(await readFile(url));
await loadElmWorld();
const p=elmWorld('Bridgeport • Downtown'),land=p.colliders.land;
for(const [name,dir]of [['95-S',-1],['95-N',1]]){
 const line=p.transit.cars.find(c=>c.path.name===name).path;
 const start=dir>0?12:line.len-12;
 const a=sample(line,start);
 const b=createBody(a.x,Math.max(land.heightAt(a.x,a.z),deckAt(p,a.x,a.z,a.dx,a.dz)?.y??-Infinity),a.z);
 for(const key of ['radius','height','axle','step','snap'])b[key]=DRIVE[key];
 let hits=0,peak=0;
 for(let d=.5;d<line.len-24;d+=.5){
  const q=sample(line,start+dir*d);
  b.yaw=Math.atan2(dir*q.dx,dir*q.dz);
  b.vx=60*(q.x-b.x);b.vz=60*(q.z-b.z);b.vy-=DRIVE.gravity/60;
  const y=b.y;
  moveBody(p.colliders,b,1/60);
  if(b.wall.hit)hits++;
  peak=Math.max(peak,Math.abs(y-b.y));
  const gap=Math.hypot(b.x-q.x,b.z-q.z);
  assert(gap<1.5,name+' blocked at '+[b.x,b.y,b.z]+' by '+b.wall.shape?.road);
  if(d%1000===0)p.blocks.trim(true);
 }
 assert.equal(hits,0,name+' centreline wall contacts');
 console.log(name,Math.floor(line.len-24),'metres',hits,'wall contacts, largest height change',peak);
}
