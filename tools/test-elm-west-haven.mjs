import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadElmWorld} from '../src/stages/elm-city/world-data.js';
import {worldByName} from '../src/stages/world/registry.js';
import {moveBody,createBody} from '../src/physics/body.js';
import {DRIVE} from '../src/config/drive.js';
import {whTile,inMilford} from '../src/stages/elm-city/westhaven.js';
import {buildingMesh} from '../src/render/world/architecture.js';
import {coastMesh} from '../src/render/world/coast-view.js';
globalThis.fetch=async u=>new Response(await readFile(u));
await loadElmWorld();
const plan=worldByName('West Haven Beach')(),{land}=plan.colliders,{wh}=plan.geo;
const graph=new Map(),nodes=new Map();
for(const r of plan.corridors.roads){
  if(r.fast||r.link||r.minor||r.t.highway==='service')continue;
  for(let i=1;i<r.g.length;i++){
    const a=r.g[i-1],b=r.g[i];
    if([a,b].some(([x,z])=>x> -950||x< -9800||z<500||z>8300||inMilford(wh,x,z)))continue;
    for(const [p,q] of [[a,b],[b,a]]){
      const k=String(p),j=String(q);
      nodes.set(k,p);nodes.set(j,q);
      if(!graph.has(k))graph.set(k,[]);
      graph.get(k).push({id:j,length:Math.hypot(q[0]-p[0],q[1]-p[1]),name:r.t.name});
    }
  }
}
function nearest(x,z){
  let best=null,d=Infinity;for(const [k,p] of nodes){const l=Math.hypot(p[0]-x,p[1]-z);if(l<d){d=l;best=k;}}
  return best;
}
function path(start,target,prefer=[]){
  const a=nearest(...start),b=nearest(...target),heap=[[0,a]],cost=new Map([[a,0]]),previous=new Map();
  while(heap.length){
    heap.sort((l,r)=>r[0]-l[0]);const [d,k]=heap.pop();if(k===b)break;if(d!==cost.get(k))continue;
    for(const e of graph.get(k)||[]){
      const n=d+e.length*(prefer.length&&!prefer.includes(e.name)?4:1);
      if(n<(cost.get(e.id)??Infinity)){cost.set(e.id,n);previous.set(e.id,k);heap.push([n,e.id]);}
    }
  }
  assert(cost.has(b),'Disconnected '+start+' to '+target);
  const points=[];for(let k=b;k;k=previous.get(k)){points.unshift(nodes.get(k));if(k===a)break;}
  return points;
}
function drive(points,spec=DRIVE){
  const [x,z]=points[0],b=createBody(x,land.heightAt(x,z),z);
  Object.assign(b,spec);let dist=0,low=b.y,high=b.y;
  for(let j=1;j<points.length;j++){
    const [X,Z]=points[j],len=Math.hypot(X-b.x,Z-b.z);dist+=len;
    for(let i=0;i<len*8+150;i++){
      const dx=X-b.x,dz=Z-b.z,l=Math.hypot(dx,dz);if(l<.12)break;
      const speed=Math.min(12,l*60);b.yaw=Math.atan2(dx,dz);b.vx=speed*dx/l;b.vz=speed*dz/l;b.vy-=.5;
      moveBody(plan.colliders,b,1/60);
      low=Math.min(low,b.y);high=Math.max(high,b.y);
    }
    assert(Math.hypot(X-b.x,Z-b.z)<.18,'Blocked at '+[b.x,b.z]+' toward '+[X,Z]+' segment '+j);
  }
  assert([b.x,b.y,b.z].every(Number.isFinite));return {distance:Math.round(dist),
    elevationRange:Math.round((high-low)*10)/10};
}
const tests=[
  ['Boston Post Road to Milford',[-4190,1955],[-8889.087,6353.139],['Boston Post Road']],
  ['West Haven beachfront to Oyster River',[-1434.513,4885.249],[-6046.398,8084.594],['Beach Street',
    'Captain Thomas Boulevard','Ocean Avenue']],
  ['Park Street to Benham Hill',[-1902.655,5124.036],[-6184.903,7395.328],['Park Street','Benham Hill Road']],
];
for(const [label,a,b,prefer] of tests){
  const points=path(a,b,prefer);console.log(label,points.length,'nodes');
  console.log(label,drive(points));
  console.log(label,'return',drive(points.slice().reverse()));
}
// The regional map extends into Milford. Only the standalone map ends at the municipal line.
for(const [label,start,end] of [
  ['US 1 Milford line',[-8889.087,6353.139],[-8917.26,6382.911]],
  ['Ocean Avenue Milford line',[-6046.398,8084.594],[-6062.306,8107.271]]
]){
  const [x,z]=start,dx=end[0]-x,dz=end[1]-z,l=Math.hypot(dx,dz),b=createBody(x,land.heightAt(x,z),z);
  Object.assign(b,DRIVE);
  for(let i=0;i<Math.ceil((l+20)*60/8);i++){
    b.yaw=Math.atan2(dx,dz);b.vx=8*dx/l;b.vz=8*dz/l;b.vy-=.5;moveBody(plan.colliders,b,1/60);
  }
  let dist=Infinity;
  for(const g of wh.boundary)for(let i=1;i<g.length;i++){
    const [a,z0]=g[i-1],[A,Z]=g[i],u=A-a,v=Z-z0,len=u*u+v*v;if(len<.01)continue;
    const t=Math.min(1,Math.max(0,((b.x-a)*u+(b.z-z0)*v)/len));
    dist=Math.min(dist,Math.hypot(b.x-a-t*u,b.z-z0-t*v));
  }
  if(plan.geo.regionalData){
    assert(!inMilford(wh,x,z)&&inMilford(wh,b.x,b.z),label+' crossing blocked '+[b.x,b.z]);
    assert(Math.hypot(b.x-x,b.z-z)>=l+15&&dist>5,label+' stopped at the old map boundary');
    console.log(label,'crossed into Milford',Math.round(dist*10)/10,'m beyond boundary');
    continue;
  }
  assert(dist<6&&dist>.2,label+' missed terminal or blocked early '+[dist,b.x,b.z]);
  assert(!inMilford(wh,b.x,b.z),label+' vehicle crossed town line');
  console.log(label,'stopped on allowed side',Math.round(dist*10)/10,'m from boundary');
}
assert(plan.whPlaces.some(p=>p.name==="App's Ristorante"));
assert(plan.whPlaces.some(p=>p.name==='West Shore Fire Department Benham Hill Station'));
assert(plan.whPlaces.some(p=>p.name==='Riva Bar & Restaurant'));
assert(plan.whPlaces.some(p=>p.name==='Oyster River Beach'));
const hill=plan.corridors.roads.find(r=>r.id===17211719);
const heights=hill.g.map(p=>land.heightAt(...p));
assert(Math.max(...heights)-Math.min(...heights)>25);
console.log('Benham Hill elevation',Math.min(...heights),Math.max(...heights));
for(const entry of [wh.manifest.network,wh.manifest.supplement]){
  const b=await readFile(new URL('../assets/stages/elm-city/'+entry.file,import.meta.url));
  assert.equal(createHash('sha256').update(b).digest('hex'),entry.sha256);
}
for(const part of wh.parts)for(const entry of [part.manifest.ct,part.manifest.ground,...part.manifest.photos]){
  const b=await readFile(new URL('../assets/stages/elm-city/'+entry.file,import.meta.url));
  assert.equal(createHash('sha256').update(b).digest('hex'),entry.sha256);
}
for(const detail of [true,false]){
  const ids=new Set(plan.whPlaces.filter(q=>q.structure).slice(0,40).map(q=>q.structure));
  for(const mesh of [buildingMesh(plan.structures.filter(s=>ids.has(s.id)),detail),coastMesh(plan.coast.filter(a=>
    a.kind.startsWith('wh-')),detail)]){
    assert(mesh.index.count>0);for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
      mesh.dispose();
  }
}
console.log('Map',plan.geo.ortho.tiles.length,plan.structures.length,plan.corridors.roads.length,
  plan.whPlaces.length,plan.whSigns.length);
