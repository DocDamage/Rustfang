import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DRIVE } from '../src/config/drive.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { groundAt } from '../src/physics/queries.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { pearlHarborMesh } from '../src/render/world/q-bridge.js';
import { freewayMesh } from '../src/render/world/freeway.js';
const digest='497e031199b099be24cb7980ce23eb50a447d0525bec7fbed627b77c280d33dc';
const data=await readFile(new URL('../assets/stages/elm-city/interstate.json.gz',import.meta.url));
assert.equal(createHash('sha256').update(data).digest('hex'),digest);
const old=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=old;}
const plan=elmWorld(),{colliders:set}=plan;
// The Q Bridge junction from OpenStreetMap. Regional highways carry named ids and have their own tests.
const ways=plan.interstate.ways.filter(w=>typeof w.id==='number');
function drive(path,label,limit=22){
  const [x,z,h]=path[0],b=createBody(x,h+.08,z);
  const {radius,height,axle,step,snap,gravity}=DRIVE;
  Object.assign(b,{radius,height,axle,step,snap});
  let sum=0;
  for(let j=1;j<path.length;j++){
    const [X,Z,H]=path[j],[x,z]=path[j-1],len=Math.hypot(X-x,Z-z);
    sum+=len;
    for(let k=0;k<Math.ceil(len*60/limit)+36;k++){
      const dx=X-b.x,dz=Z-b.z,l=Math.hypot(dx,dz);
      if(l<.085)break;
      const speed=Math.min(limit,l*60);
      b.yaw=Math.atan2(dx,dz);
      b.vx=speed*dx/l;b.vz=speed*dz/l;b.vy-=gravity/60;
      moveBody(set,b,1/60);
    }
    if(Math.hypot(X-b.x,Z-b.z)>.12||Math.abs(b.y-H)>.64){
      const s=b.wall.shape;
      const wall=s?.road??s?.guard??s?.group;
      assert.fail(label+' sample '+j+' at '+[b.x,b.z,b.y]+' expected '+[X,Z,H]+' near '+wall);
    }
  }
  return sum;
}
const key=([x,z])=>x+','+z;
const terminal=new Set(plan.geo.interstate.joins.map(key));
assert.equal(terminal.size,21);
assert.equal(ways.length,188);
assert.equal(ways.filter(w=>w.t.highway==='motorway_link').length,101);
assert.equal(plan.interstate.signs.filter(s=>!s.regional).length,10);
assert.equal(plan.pearlHarbor.towers.length,6);
for(const row of plan.pearlHarbor.anchors){
  assert.equal(row.length,16);
  for(const point of row)assert(point.every(Number.isFinite));
}
for(const s of plan.interstate.sections){
  if(s.bridge)assert.equal(s.width,s.half,'A Q Bridge segment lost its shoulder');
}
for(const {x,z,h} of plan.trees){
  assert(!plan.interstate.clear(x,z,Math.min(7.6,h*.35)),'Tree intersects a carriageway');
}
let joins=0,d=0,links=0,surface=0,localTerminals=0,turns=0;
for(const w of ways){
  d+=drive(w.p,w.id);
  for(const v of ways){
    if(key(w.p.at(-1))!==key(v.p[0]))continue;
    assert.deepEqual(w.p.at(-1),v.p[0]);
    drive([...w.p.slice(-6),...v.p.slice(1,6)],w.id+' to '+v.id);
    joins++;
  }
}
assert.equal(joins,195);
console.log('Highway network',d.toFixed(2),'m,',joins,'directed transitions');
for(const sign of [1,-1]){
 const main=ways.filter(w=>w.main&&(w.p.at(-1)[0]-w.p[0][0])*sign>0);
 const chain=main.sort((a,b)=>sign*(a.p[0][0]-b.p[0][0]));
 assert.equal(chain.length,33);
 for(let j=1;j<chain.length;j++)assert.deepEqual(chain[j-1].p.at(-1),chain[j].p[0]);
 const line=chain.flatMap((w,j)=>w.p.slice(j===0?0:1));

 for(const offset of [0,-3.35,3.35]){
  const track=line.map(([x,z,h],i)=>{
   const [u,v]=line[Math.max(0,i-1)],[a,b]=line[Math.min(line.length-1,i+1)],k=offset/Math.hypot(a-u,b-v);
   return [x+(b-v)*k,z-(a-u)*k,h];
  });
  const label=(sign===1?'I-95 North':'I-95 South')+' offset '+offset;
  const length=drive(track,label);
  assert(length>8000);
  console.log(label,length.toFixed(2),'m');
 }
}
for(const p of plan.geo.interstate.joins){
 const src=plan.geo.interstate.roads.filter(w=>w[2].some(q=>String(q)===String(p)));
 if(src.length)localTerminals++;
 for(const [id,t,g] of src){
  const j=g.findIndex(q=>String(q)===String(p));
  for(const d of [-1,1]){
   const line=[];
   let l=0;
   for(let k=j;g[k]&&l<50;k+=d){
    const [x,z]=g[k];
    let y=set.land.heightAt(x,z);
    if(k!==j)y=line.at(-1)[2];
    line.push([x,z,groundAt(set,x,z,y+1,.4,.3,{}).y]);
    if(k!==j)l+=Math.hypot(x-g[k-d][0],z-g[k-d][1]);
   }
   if(line.length>1){
    surface+=drive(line,id+' '+t.name,10);
    links++;
    for(const w of ways){
      const out=key(w.p.at(-1))===key(p),into=key(w.p[0])===key(p);
      if(!(out||into))continue;
      if(t.oneway==='yes'&&(out?d<0:d>0))continue;
      const a=w.p[out?w.p.length-2:1],b=line[1];
      const dx=a[0]-p[0],dz=a[1]-p[1],u=b[0]-p[0],v=b[1]-p[1];
      if(dx*u+dz*v>Math.hypot(dx,dz)*Math.hypot(u,v)*.47)continue;
      const path=out?[...w.p.slice(-7),...line.slice(1)]:[...line.slice().reverse(),...w.p.slice(1,7)];
      drive(path,w.id+' / '+id,8);
      turns++;
    }
   }
  }
 }
}

assert.equal(localTerminals,17); // Other ties are the I-91 and I-95 continuations at the edge of the cut.
assert.equal(links,41);
assert.equal(turns,47);
console.log('Ramp and street transitions',turns);
console.log('Adjacent street arms',links,surface.toFixed(2),'m');
for(const detail of [true,false]){
  const bridge=pearlHarborMesh(plan.pearlHarbor,detail);
  const validate=mesh=>{
    for(const attr of Object.values(mesh.attributes))assert(attr.array.every(Number.isFinite));
    assert(mesh.index.count>0);
    mesh.dispose();
  };
  validate(bridge);
  const parts=plan.interstate.sections;
  for(let i=0;i<parts.length;i+=220)validate(freewayMesh(parts.slice(i,i+220),detail));
}
