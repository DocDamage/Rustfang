// Run every distinct bridge polygon/carriageway match through the integrated car controller.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {sample} from '../src/stages/crossroads/routes.js';
import {ramps} from '../src/stages/crossroads/connections.js';
import {deckAt} from '../src/stages/crossroads/deck.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadElmWorld();
const p=elmWorld('Undercliff Road'),w=createWorld(122,p),f=addFighter(w,'hellblock');
const {added,existing,lines}=p.crossings;
const inventory=p.geo.regionalData.inventory;
assert.equal(inventory.audit.length,441);
assert.equal(p.crossings.other.length,9);
for(const {id,pieces} of p.crossings.other)assert(pieces.every(s=>s.collision.length&&Number.isFinite(s.h)),id);
assert.equal(new Set(inventory.spans.map(row=>row[0])).size,399);
assert.equal(inventory.widths.slice(-ramps.length).filter(a=>a.length).length,ramps.length);
assert.equal(added.length+existing.length,inventory.spans.length);
for(const line of lines.slice(inventory.widths.length-ramps.length,inventory.widths.length)){
 assert(line.profiles?.length,line.name);
 for(const q of line.profiles){
  assert(q.left>=0&&q.right>=0&&Math.abs(q.flow)===1,line.name);
  const half=q.lanes.reduce((a,b)=>a+b,0)/2;
  assert(Math.abs(q.width/2-half-q.offset-q.left)<1e-5,line.name);
  assert(Math.abs(q.width/2-half+q.offset-q.right)<1e-5,line.name);
 }
}
console.log('approaches',p.crossings.transitions);
w.calm=true;
// Isolate static deck collisions. test-ramp-game.mjs covers the active traffic simulation.
p.transit.cars.length=0;
console.log('new',added.length,'existing',existing.length);
const cmd=createCommand();cmd.throttle=.86;
let failures=0,hits=0;
for(const [id,k,lo,hi,parts] of [...added,...existing]){
 const line=lines[k];
 for(const d of [Math.max(0,lo-2),(lo+hi)/2,Math.max(0,hi-2)]){
  const q=sample(line,d);
  const piece=parts?.find(s=>!s.approach);
  const deck=deckAt(p,q.x,q.z,q.dx,q.dz);
  const top=parts?.slice().sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];
  const y=Math.max(p.colliders.land.heightAt(q.x,q.z),top?.h??deck?.y??-Infinity);
  assert(Number.isFinite(y),id);
  if(parts){
   assert(piece&&parts.every(s=>Number.isFinite(s.h)&&s.width>0&&s.collision.length),id);
  }
  placeFighter(w,f,q.x,y,q.z,q.yaw);
  for(let i=0;i<32;i++){
   stepWorld(w,[cmd]);
   if(f.body.wall.hit){hits++;console.log('touch',id,k,i,f.body.wall.shape?.road);}
   assert([f.body.x,f.body.y,f.body.z].every(Number.isFinite),id);
  }
  const along=(f.body.x-q.x)*q.dx+(f.body.z-q.z)*q.dz;
  if(along<2){failures++;console.log('blocked',id,k,q.x,q.z,y,along,f.body.wall.shape?.road);}
 }
}
console.log({ticks:w.tick,hits,failures});
assert.equal(failures,0);
assert.equal(hits,0);
