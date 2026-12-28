import assert from 'node:assert/strict';
import {network} from '../src/stages/crossroads/network.js';
import {routes,sample,tunnel,bridge} from '../src/stages/crossroads/routes.js';
import {openGround} from '../src/stages/world/plan.js';
const p=network('I-95 Milford');
for(const r of routes){
 let bad=[];
 for(let d=0;d<r.len;d+=3){
  if(!r.id&&Math.abs(d-bridge)<185)continue;
  for(const s of [5,-5]){
   const {x,z}=sample(r,d,s);
   if(!openGround(p,x,z,1.3))bad.push([d,s,Math.round(x),Math.round(z)]);
  }
 }
 assert.deepEqual(bad,[],r.name);console.log(r.name,r.len.toFixed(3),'m');
}
import {groundAt} from '../src/physics/queries.js';
for(let s of [-5,5]){
 let prev=0,bad=[];
 for(let d=-186;d<=186;d+=.5){
  const {x,z}=sample(routes[0],bridge+d,s);
  const y=groundAt(p.colliders,x,z,prev,1,.5,{}).y;
  if(Math.abs(y-prev)>.25||Math.abs(d)<119&&y<8.9)bad.push([d,y]);prev=y;
 }
 assert.deepEqual(bad,[],'bridge approach');
}
const measured=[36605.411,34028.831,109376.067,21061.308,38303.381,22874.897];
for(const r of routes){
 assert(Math.abs(measured[r.id]-r.len)<.001);
 for(const seg of r.segments){
  const {x,z}=sample(r,seg.start);
  assert(Math.hypot(x-seg.x,z-seg.z)<1e-6);
 }
}
