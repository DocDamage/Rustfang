import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {townStarts,towns} from '../src/stages/crossroads/towns.js';
import {selectGate} from '../src/stages/crossroads/join.js';
import {openGround} from '../src/stages/world/plan.js';
import {worldByName} from '../src/stages/world/registry.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
import {deckAt} from '../src/stages/crossroads/deck.js';
import {sample} from '../src/stages/crossroads/routes.js';
import {freewayMesh} from '../src/render/world/freeway.js';
global.fetch=async u=>new Response(fs.readFileSync(u));
await loadElmWorld();
const p=elmWorld(townStarts[0]),{land}=p.colliders;
const {streets,blocks,trees,drives,signs,parts}=p.inland;
assert(p.inland.pitched>3000);
console.log({pitched:p.inland.pitched,streets:streets.length,blocks,trees,drives:drives.length,
  signs:signs.length,parts:parts.length});
const w=createWorld(122,p),f=addFighter(w,'hellblock'),cmd=createCommand();
w.calm=true;cmd.throttle=.85;
function drive(label,x,z,yaw){
 const deck=deckAt(p,x,z,Math.sin(yaw),Math.cos(yaw));
 placeFighter(w,f,x,Math.max(land.heightAt(x,z),deck?.y??-Infinity),z,yaw);
 let hits=0;
 for(let i=0;i<72;i++){
  stepWorld(w,[cmd]);if(f.body.wall.hit)hits++;
 }
 const advance=(f.body.x-x)*Math.sin(yaw)+(f.body.z-z)*Math.cos(yaw);
 console.log(label,Math.round(x),Math.round(z),advance.toFixed(1),hits);
 assert(Number.isFinite(f.body.y)&&advance>4,label);
}
for(const [i,name] of townStarts.entries()){
 assert(worldByName(name));
 selectGate(p,name);
 assert.equal(p.plan.starts.length,6);
 for(const [x,z] of p.plan.starts)assert(openGround(p,x,z,2.5),name);
 const [,a,b]=towns[i];
 assert(Math.hypot(p.spawn.x-a-1000,p.spawn.z-b-1000)<750);
 drive(name,...p.plan.starts[0]);
}
for(const name of ['I 84','I 691','CT 8','CT 9','CT 10','CT 40','CT 15','US 5;CT 15','I 91']){
 assert(streets.some(r=>r.name===name),name);
}
assert(parts.length>4000&&signs.length>100&&blocks>30000);
assert(streets.filter(r=>r.kind===1).length>800);
for(const r of streets.filter(r=>r.kind===1&&r.path.length>3).slice(0,12)){
 const a=r.path[0],b=r.path[1];
 drive('Ramp '+r.id,...a,Math.atan2(b[0]-a[0],b[1]-a[1]));
}
for(const r of drives.filter(r=>r.len>1800)){
 const q=sample(r,r.len*.45);
 drive(r.name,q.x,q.z,q.yaw);
}
for(let i=0;i<parts.length;i+=150){
 const geo=freewayMesh(parts.slice(i,i+150),true);
 assert(geo.attributes.position.array.every(Number.isFinite));geo.dispose();
}
