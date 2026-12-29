// Repeatable in-game checks at the entry, middle and exit of every route, using normal car commands.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {routes,route,sample} from '../src/stages/crossroads/routes.js';
import {ramps,roads} from '../src/stages/crossroads/connections.js';
import {deckAt} from '../src/stages/crossroads/deck.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {selectGate} from '../src/stages/crossroads/join.js';
import {startBout,rivalsOf} from '../src/core/line-up.js';
import {createCrew} from '../src/ai/crew.js';
global.fetch=async url=>new Response(fs.readFileSync(url));
await loadElmWorld();
const p=elmWorld('Undercliff Road'),w=createWorld(867,p),f=addFighter(w,'hellblock'),cmd=createCommand();
const cases=[...routes,...roads.filter(([n])=>/^(691-[EW]|71-N|UNDERCLIFF RD|15-S|91-S|95-S)$/.test(n))
 .map(([name,,path])=>({...route(path,9),name})),...ramps.map(([name,,path])=>({...route(path,7),name}))];
// Without the New York map the Connecticut roads end at a breakable closure on the state line. Start past the barrier.
const closures=p.interstate.signs.filter(s=>s.border&&s.sub.endsWith('ROAD ENDS'));
const opening=({x,z})=>closures.some(s=>Math.hypot(s.x-x,s.z-z)<60)?5:0;
w.calm=true;
let fails=0,hits=0;
console.log('loaded',cases.length,p.structures.length);
for(const r of process.argv[2]?[]:cases){
 const dist=[];
 for(const fraction of [0,.5,1]){
  const d=Math.max(opening(sample(r,0)),Math.max(0,r.len-12)*fraction),q=sample(r,d),deck=deckAt(p,q.x,q.z,q.dx,q.dz);
  const y=deck?.y??p.colliders.land.heightAt(q.x,q.z);
  placeFighter(w,f,q.x,y,q.z,q.yaw);
  cmd.throttle=.82;
  for(let i=0;i<48;i++){
   const aim=sample(r,Math.min(r.len,d+7+Math.hypot(f.body.x-q.x,f.body.z-q.z)));
   const angle=f.yaw-Math.atan2(aim.x-f.body.x,aim.z-f.body.z);
   cmd.moveX=Math.min(1,Math.max(-1,2*Math.atan2(Math.sin(angle),Math.cos(angle))));
   stepWorld(w,[cmd]);
   if(f.body.wall.hit){hits++;console.error("contact",r.name,d,i,f.body.wall.shape?.road);}
   assert([f.body.x,f.body.y,f.body.z].every(Number.isFinite),r.name);
  }
  const advance=Math.hypot(f.body.x-q.x,f.body.z-q.z);
  dist.push(+advance.toFixed(2));if(advance<2)fails++;
 }
 console.log(r.name,...dist);
}
console.log({ticks:w.tick,hits,fails});
for(const [i,[x,z]] of p.transit.gates.entries()){
 placeFighter(w,f,x,p.colliders.land.heightAt(x,z),z,0);
 stepWorld(w,[createCommand()]);
 assert(Math.abs(f.body.x-p.transit.gates[1-i][0])<1);
}
console.log('round trip OK');
for(const name of p.transit.starts.keys()){
 if(process.argv[2] && !new RegExp(process.argv[2]).test(name))continue;
 globalThis.gc?.();
 selectGate(p,name);
 startBout(w,p,rivalsOf('hellblock'),1);
 const ai=createCrew(w,w.fighters.slice(1),1),cmds=[createCommand(),...ai.commands];
 for(let i=0;i<200;i++){ai.think();stepWorld(w,cmds);}
 for(const {body:b} of w.fighters)assert([b.x,b.y,b.z].every(Number.isFinite));
 console.log('bout',name);
}
assert.equal(fails,0);
