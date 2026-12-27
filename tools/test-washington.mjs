import {covers,queryArea} from '../src/physics/colliders.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadElmWorld();
const p=elmWorld('East Haven Center');
const w=createWorld(80,p),f=addFighter(w,'hellblock'),b=p.washington,set=p.colliders;
const cmd=createCommand();
const near=[];
function count(){
 const n=queryArea(set,b.x-1,b.z-1,b.x+1,b.z+1,near);
 return near.slice(0,n).filter(a=>a.road==='ct-00327'&&covers(a,b.x,b.z,.2)).length;
}
p.transit.cars.length=0;
// The Sound building stream evicts distant prisms independently of the lift.
const permanent=()=>set.list.length-p.structures.reduce((n,s)=>n+(s.sound?s.shapes.length:0),0);
const shapes=permanent(),base=count();
const decks=b.leaves.flatMap(l=>l.pieces.map(s=>s.collision[0]));
assert(base>0);
placeFighter(w,f,b.x,13,b.z,1.31);
b.clock=47.99;stepWorld(w,[cmd]);stepWorld(w,[cmd]);assert(!b.closed);
placeFighter(w,f,b.x-70,12,b.z-19,1.31);
for(let j=0;j<2;j++){
 for(let i=0;i<15*60;i++)stepWorld(w,[cmd]);
 assert(b.closed&&b.angle>1.1&&b.bars.length===2);
 assert.equal(count(),0);
 const tips=b.leaves.map((l,i)=>l.pieces.at(i?0:-1).collision[0].maxY);
 assert(tips.every(y=>y>32));
 console.log('raised',b.angle,tips);
 for(let i=0;i<21*60;i++)stepWorld(w,[cmd]);
 assert(!b.closed&&b.angle===0);
 assert.equal(count(),base);assert.equal(permanent(),shapes);
 assert(decks.every(q=>set.list[q.index]===q));
 b.clock=48;
}
console.log('two lift cycles, occupancy, gate and collider restoration passed',w.tick);
