import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {starts} from '../src/stages/tokyo/starts.js';
import {readPage} from '../src/stages/tokyo/pages.js';
import {createWorld} from '../src/core/sim.js';
import {openGround} from '../src/stages/world/plan.js';
import {worldNames} from '../src/stages/world/registry.js';

const root=new URL('../assets/stages/tokyo/',import.meta.url);
const load=async key=>gunzipSync(readFileSync(new URL(key+'.bin.gz',root)));
const {records}=JSON.parse(readFileSync(new URL('manifest.json',root)));
if(!process.env.QUICK){
  let buildings=0,roads=0,decks=0;
  for(let i=-10;i<9;i++)for(let j=-9;j<10;j++){
    const key=i+'_'+j,page=readPage(key,await load(key));
    for(let a=0;a<8;a++)for(let b=0;b<8;b++){
      const c=page.decode(a,b);
      roads+=c.roads.length;
      for(const o of c.objects){
        if(o.rings){buildings++;assert(o.rings[0].length>=4&&o.h>0);}
        if(o.a){decks++;assert(Number.isFinite(o.y1)&&o.width>0);}
      }
    }
  }
  assert.deepEqual([buildings,roads,decks],[records.b,records.r,records.d]);
  console.log('Decoded all pages',buildings,roads,decks);
}
for(const [name,x,z] of process.env.QUICK?starts.slice(0,2):starts){
  assert(worldNames().includes(name));
  const p=await tokyoWorld(name,load).prepare();
  const distance=Math.hypot(p.spawn.x-x,p.spawn.z-z);
  assert(distance<310);
  assert.equal(p.plan.starts.length,6);
  for(const [u,v] of p.plan.starts)assert(openGround(p,u,v,3));
  const w=createWorld(77,p);
  const objects=[...p.tokyo.cells.values()].flatMap(c=>c.objects);
  assert.equal(w.ruin.owners.length,objects.length);
  for(const o of objects)for(const shape of o.shapes)assert.equal(w.ruin.byShape.get(shape),o.ruin);
  console.log(name,'offset',distance.toFixed(1),'m, destructibles',objects.length);
  if(name.endsWith('Skytree')||name.endsWith('Tokyo Tower')){
    const landmark=objects.find(o=>o.tower);
    assert(landmark);
    w.ruin.hurt(landmark.x,landmark.base+10,landmark.z,2,1000);
    assert(landmark.ruin.down);
  }
}
const p=await tokyoWorld('Tokyo',load).prepare(),w=createWorld(14,p),s=p.tokyo;
const target=w.ruin.owners.find(o=>o.kind==='building'&&o.object.rings[0].length===5);
const {id}=target.object,shape=target.shapes[0];
const strike=amount=>w.ruin.hurt(shape.cx,shape.maxY-.2,shape.cz,1,amount);
strike(target.strength*.4);
assert.equal(target.stage,1);
const {x,y,z}=p.spawn;
w.ruin.hurt(x,y,z,6,42);
const crater=p.colliders.land.heightAt(x,z);
assert(crater<y-.5);
const travel=async()=>{
  await s.prime([{x:5945,z:-3892}]);
  assert(!w.ruin.byShape.has(shape));
  assert(!w.ruin.owners.some(o=>o.object.id===id));
  assert(s.pages.size<=4&&s.cells.size<=40);
  await s.prime([p.spawn]);
  assert.equal(p.colliders.land.heightAt(x,z),crater);
  return w.ruin.owners.find(o=>o.object.id===id);
};
const restored=await travel();
assert.equal(restored.health,target.health);
// A restored hole no longer has collision. Hit the largest surviving
// piece rather than firing the second shot into the empty shaft.
if(restored.object.cut){
  const piece=restored.shapes.reduce((a,b)=>a.hx*a.hz>b.hx*b.hz?a:b);
  const ring=piece.rings[0].slice(0,-1);
  const [u,v]=ring.reduce(([u,v],[x,z])=>[u+x/ring.length,v+z/ring.length],[0,0]);
  w.ruin.hurt(u,piece.maxY-.08,v,.2,2000);
}else strike(2000);
assert(restored.down);
assert(restored.debris.length);
const count=p.colliders.list.length;
const wreck=await travel();
assert(wreck.down&&wreck.fragments.length===restored.debris.length);
assert(wreck.shapes.every(s=>p.colliders.list[s.index]!==s));
assert.equal(p.colliders.list.length,count);
for(const [i,o] of w.ruin.owners.entries())assert.equal(o.index,i);
for(const [i,shape] of p.colliders.list.entries())assert.equal(shape.index,i);
assert.equal(p.ruinChanges.length,0);
for(const kind of ['tree','fixture','coast']){
  const o=w.ruin.owners.find(o=>o.kind===kind&&!o.down);
  if(!o&&process.env.QUICK)continue;
  assert(o,kind);
  const s=o.shapes[0];w.ruin.hurt(s.cx,s.maxY,s.cz,1,1000);
  assert(o.down&&o.shapes.every(s=>p.colliders.list[s.index]!==s));
}
console.log('PASS damage, collapse, debris, terrain, eviction and reload');
