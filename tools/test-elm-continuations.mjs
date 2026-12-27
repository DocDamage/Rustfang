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
const {extensions,seams,through,transitions}=p.crossings;
assert.equal(transitions.missing,0);
assert.equal(extensions.length,7);
assert.equal(seams.length,2);
w.calm=true;
p.transit.cars.length=0;
const land=p.colliders.land,cmd=createCommand();
cmd.throttle=.85;
let contacts=0,failed=0;
function drive(label,point,u,v){
 const [x,z,y]=point;
 for(const direction of [1,-1]){
  const dx=u*direction,dz=v*direction;
  const X=x-dx*8,Z=z-dz*8,road=deckAt(p,X,Z,dx,dz,y);
  const start=Math.max(land.heightAt(X,Z),road?.y??-Infinity);
  placeFighter(w,f,X,start,Z,Math.atan2(dx,dz));
  let peak=0,hit=0;
  for(let tick=0;tick<68;tick++){
   const old=f.body.y;
   stepWorld(w,[cmd]);
   peak=Math.max(peak,Math.abs(old-f.body.y));
   if(f.body.wall.hit)hit++;
  }
  const advance=(f.body.x-X)*dx+(f.body.z-Z)*dz;
  const error=Math.abs(f.body.y-y);
  console.log(label,direction,advance.toFixed(2),peak.toFixed(2),hit,error.toFixed(2),start.toFixed(2),y.toFixed(2));
  if(!(advance>13&&peak<1&&error<2))failed++;
  contacts+=hit;
 }
}
for(const [last,first]of seams){
 assert.equal(last.next,first);assert.equal(first.prev,last);
 drive(last.way.id,last.b,last.u,last.v);
}
for(const {id,k,parts,join,first}of extensions){
 const s=parts[join];
 assert(s&&s.prev);
 const terminal=first?parts[0].a:parts.at(-1).b;
 console.log('terminal',id,k,terminal,land.heightAt(...terminal),parts.length);
 if(k===321){
  assert.deepEqual(terminal,through[18].a);
  assert(Math.abs(s.len-3.796388)<.005);
  drive('merge',terminal,through[18].u,through[18].v);
 }
 drive(id+'-'+k,s.a,s.u,s.v);
}
console.log({contacts,failed,ticks:w.tick});
assert.equal(contacts+failed,0);
