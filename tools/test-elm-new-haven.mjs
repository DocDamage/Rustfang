import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadElmWorld} from '../src/stages/elm-city/world-data.js';
import {worldByName} from '../src/stages/world/registry.js';
import {moveBody,createBody} from '../src/physics/body.js';
import {coastMesh} from '../src/render/world/coast-view.js';
import {buildingMesh} from '../src/render/world/architecture.js';
import {DRIVE} from '../src/config/drive.js';
import {tickPublicLifts} from '../src/stages/elm-city/upper-public.js';
globalThis.fetch=async u=>new Response(await readFile(u));
await loadElmWorld();
const plan=worldByName('Newhallville')(),{land}=plan.colliders;
const graph=new Map();
for(const r of plan.corridors.roads){
  if(r.fast||r.link)continue;
  for(let i=1;i<r.g.length;i++){
    const a=r.g[i-1],b=r.g[i];
    if(Math.max(a[1],b[1])>0||Math.min(a[1],b[1])<-3500||Math.min(a[0],b[0])<-2600||Math.max(a[0],b[0])>600)continue;
    for(const [p,q] of [[a,b],[b,a]]){
      const k=String(p);
      if(!graph.has(k))graph.set(k,[]);
      graph.get(k).push(String(q));
    }
  }
}
const nearest=(x,z)=>[...graph.keys()].reduce((best,k)=>{
  const [a,b]=k.split(',').map(Number),d=Math.hypot(x-a,z-b);
  return !best||d<best.d?{k,d}:best;
},null).k;
const start=nearest(-1702,-2995),target=nearest(-1955,-726);
const todo=[start],seen=new Map([[start,null]]);
for(let i=0;i<todo.length;i++){
  const node=todo[i];if(node===target)break;
  for(const next of graph.get(node)||[]){if(!seen.has(next)){seen.set(next,node);todo.push(next);}}
}
assert(seen.has(target),'No road connection');
const route=[];for(let at=target;at;at=seen.get(at))route.unshift(at.split(',').map(Number));
console.log('Newhallville to Whalley route:',route.length,'nodes');
function drive(points,spec=DRIVE){
  const [x,z]=points[0],b=createBody(x,land.heightAt(x,z),z);
  Object.assign(b,spec);
  let dist=0;
  for(let j=1;j<points.length;j++){
    const [X,Z]=points[j],len=Math.hypot(X-b.x,Z-b.z);dist+=len;
    for(let i=0;i<len*8+150;i++){
      const dx=X-b.x,dz=Z-b.z,l=Math.hypot(dx,dz);if(l<.09)break;
      const s=Math.min(10,l*60);b.yaw=Math.atan2(dx,dz);b.vx=s*dx/l;b.vz=s*dz/l;b.vy-=.5;
      moveBody(plan.colliders,b,1/60);
    }
    assert(Math.hypot(X-b.x,Z-b.z)<.13,'Blocked at '+[b.x,b.z]+' toward '+[X,Z]);
  }
  return dist;
}
console.log('North drive distances:',drive(route),drive(route.slice().reverse()));
// Hillhouse is a full campus now. Its surveyed footprint must be gone and the campus must stand on the same block.
assert(!plan.structures.some(s=>s.id===1215270),'old school footprint');
const campus=plan.campuses.find(c=>c.title==='James Hillhouse High School');
assert(plan.coast.some(a=>a.school?.title==='Hillhouse • Academics'));
const around=plan.structures.filter(s=>Math.hypot(s.polygons[0][0][0][0]-campus.x,s.polygons[0][0][0][1]-campus.z)<350);
assert(around.length>20);
for(const detail of [true,false]){
  for(const mesh of [coastMesh(plan.coast,detail),buildingMesh(around,detail)]){
    assert(mesh.index.count>0);
    for(const attr of Object.values(mesh.attributes))assert(attr.array.every(Number.isFinite));
    mesh.dispose();
  }
}
assert(plan.coast.some(s=>s.kind==='pavilion'));
assert(plan.coast.some(s=>s.kind==='fishing-pier'));
const pierRoute=[[1005,4388],[1000,4391],[907,4446]];
console.log('Fort fishing pier:',drive(pierRoute),'m');
const pavilion=plan.coast.find(s=>s.kind==='pavilion');
const at=(u,v)=>[pavilion.x+u*Math.cos(pavilion.yaw)+v*Math.sin(pavilion.yaw),pavilion.z+
  v*Math.cos(pavilion.yaw)-u*Math.sin(pavilion.yaw)];
const walk=[at(0,-pavilion.d/2-4),at(0,-pavilion.d/2+4),at(11,-pavilion.d/2+6),at(11,17),at(0,18),at(0,pavilion.d/2+4)];
console.log('Pavilion floor:',drive(walk),'m');
for(const site of plan.upperPublic){
  const l=site.lifts[0],b=createBody(l.x,l.base,l.z);
  Object.assign(b,DRIVE);
  const world={place:{...plan,upperPublic:[site]},fighters:[{body:b}]};
  const arrived=new Set();
  for(let i=0;i<2100;i++){
    tickPublicLifts(world,1/60);
    b.vx=0;b.vz=0;b.vy-=.5;moveBody(plan.colliders,b,1/60);
    assert(Math.abs(b.y-l.height)<.26,site.id+' passenger lost at '+i+' y='+b.y+' lift='+l.height);
    if(l.dwell>0)arrived.add(l.at);
  }
  assert.equal(arrived.size,l.stops.length);
  console.log(site.id,'completed',arrived.size,'stops with passenger');
}
