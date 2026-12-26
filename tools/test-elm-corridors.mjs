// Join actual source nodes first. Test the full connected runs without resetting at tile or way ends.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { driveBothWays } from './elm-driving.mjs';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { openGround } from '../src/stages/world/plan.js';
import { spanMesh } from '../src/render/world/south-spans.js';

const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
const plan=elmWorld(),{colliders,geo,corridors}=plan,{land}=colliders;
const {roads,spans,junctions}=corridors,{manifest}=geo.south;
for(const entry of [manifest.ct,manifest.ground,manifest.network,...manifest.photos]){
  const bytes=await readFile(new URL('../assets/stages/elm-city/'+entry.file,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);
}
for(let x=-4199;x< -1000;x+=4){
  const gap=Math.abs(land.sourceHeight(x,2700)-land.sourceHeight(x,2700.00001));
  assert(gap<.001,'South terrain seam at '+x);
}
for(const s of spans)for(const detail of [true,false]){
  const g=spanMesh(s,detail);
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  g.dispose();
}
function route(start,end,labels){
  const links=new Map();
  const link=(a,b)=>{
    if(!links.has(String(a)))links.set(String(a),[]);
    links.get(String(a)).push(b);
  };
  for(const {g,t} of roads)if(labels.includes(t.name))for(let i=1;i<g.length;i++){
    link(g[i-1],g[i]);link(g[i],g[i-1]);
  }
  const queue=[start],prev=new Map([[String(start),null]]);
  for(const p of queue){
    if(String(p)===String(end)){
      const path=[];
      for(let u=p;u;u=prev.get(String(u)))path.push(u);
      return path.reverse();
    }
    for(const v of links.get(String(p))??[])if(!prev.has(String(v))){
      queue.push(v);prev.set(String(v),p);
    }
  }
  throw Error('Disconnected '+labels.join('/'));
}
const both=driveBothWays(plan);
const grasso='Ella T. Grasso Boulevard',post='Boston Post Road',campbell='Campbell Avenue';
const first='First Avenue',columbus='Columbus Avenue',fork=roads.find(r=>r.id===524785043).g[0];
const byId=id=>roads.find(r=>r.id===id).g;
const start=byId(39366556).at(-1),south=byId(340206271)[0];
const split=byId(93989309).at(-1),pharmacy=[-3370.55,3254.462];
const runs=[
  [grasso,route(start,south,[grasso]),4000],
  ['Columbus to pharmacy',route(byId(17210934).at(-1),pharmacy,[columbus,'Congress Avenue',post,campbell]),4400],
  [first,route(split,byId(17211589)[0],[first]),3400],
  ['Alling Street',route(byId(618776351)[0],byId(17204680)[0],['Alling Street']),470],
  ['Alling east',byId(168807734),58],
  ['Dana Street',byId(17225329),320],
  ['Campbell to Elm',route(pharmacy,byId(658581104)[0],[campbell]),850],
];
assert(runs[1][1].some(p=>String(p)===String(fork)));
let total=0;
for(const [name,path,minimum] of runs){
  const length=both(path);
  console.log(name,length.toFixed(2),'m each way');
  assert(length>minimum);
  total+=2*length;
}
const axes=new Set(roads.filter(r=>r.main).flatMap(r=>r.g.map(String)));
const streets=new Set();
for(const [id,t,g] of geo.south.roads){
  if(!t.name||!g.some(p=>axes.has(String(p))))continue;
  assert(roads.some(r=>r.id===id),'Missing connecting way '+id);
  streets.add(t.name);
}
console.log(total.toFixed(1),'m round trips,',streets.size,'connected names,',junctions.length,'junctions');
assert(junctions.some(j=>j.main===campbell&&j.side==='Dana Street'));
assert(junctions.some(j=>j.main===campbell&&j.side==='Alling Street'));
const starts=[grasso,'Boulevard Flea Market',campbell,first,'West Haven Pharmacy',
  'University of New Haven','DellaCamera Stadium'];
for(const name of starts){
  const p=elmWorld(name);
  assert.equal(p.name,name);
  assert.equal(p.plan.starts.length,6);
  for(const [i,[x,z,yaw]] of p.plan.starts.entries()){
    assert(openGround(p,x,z,2.5)&&Number.isFinite(yaw));
    assert(p.plan.starts.slice(0,i).every(([a,b])=>Math.hypot(x-a,z-b)>8),name+' starts overlap');
  }
}
// Test the first 35 m of every mapped street arm attached to the requested axes.

let access=0;
const blocked=[];
for(const r of roads){
  if(!r.t.name||r.main)continue;
  for(const [j,[x,z]] of r.g.entries()){
    if(!axes.has(String([x,z]))||x< -4120||z>5010||z< -1170)continue;
    for(const d of [-1,1]){
      let remaining=35;
      const path=[[x,z]];
      for(let i=j+d;r.g[i]&&remaining>.05;i+=d){
        const [a,b]=path.at(-1),[u,v]=r.g[i],m=Math.hypot(u-a,v-b);
        if(m<.01)continue;
        const f=Math.min(1,remaining/m);
        path.push([a+(u-a)*f,b+(v-b)*f]);
        remaining-=m;
      }
      if(path.length<2)continue;
      try{both(path);access++;}
      catch(e){blocked.push([r.t.name,r.id,e.message]);}
    }
  }
}
console.log(access,'side street arms, both directions');
assert.deepEqual(blocked,[]);

// Boston Post Road to the UNH main drive, then across the inner campus and back to US 1.
const {campus}=geo,{roads:drives,paths,lots,markers}=plan.university;
assert(drives.length>=90&&paths.length>=200&&lots.length===24&&markers.length===5);
assert(plan.unhSports&&plan.unhEntry&&plan.structures.some(s=>s.unhCore));
const m=campus.manifest;
for(const entry of [m.ct,m.ground,m.network,...m.photos]){
  const bytes=await readFile(new URL('../assets/stages/elm-city/'+entry.file,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);
}
for(let z=501;z<3500;z+=4){
  assert(Math.abs(land.sourceHeight(-4200,z)-land.sourceHeight(-4200.00001,z))<.001);
}
const main=byId(729371158).slice().reverse(),inner=byId(727496770).slice().reverse(),west=byId(103700258);
const join=west.findIndex(p=>inner.some(q=>String(q)===String(p)));
const index=inner.findIndex(p=>String(p)===String(west[join]));
assert(join>0&&index>0);
const approach=route(fork,main[0],[post]);
const loop=[...approach,...main.slice(1),...inner.slice(1,index+1),...west.slice(0,join).reverse()];
const metres=both(loop);
console.log('Boston Post through UNH to the west entrance',metres.toFixed(2),'m each way');
assert(metres>750);
for(const id of [17228636,103700257,168522009,729371163,1112403576,1112403580,1358108716,1470013174]){
  assert(both(byId(id))>10);
}
