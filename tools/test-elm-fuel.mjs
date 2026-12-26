// Exercise the production collision solver under each surveyed canopy, then ram a dispenser.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DRIVE } from '../src/config/drive.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { fuelMesh } from '../src/render/world/fuel.js';
import { covers,queryArea } from '../src/physics/colliders.js';

const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
const p=elmWorld(),set=p.colliders;
const lanes=new Map([
  ['241 Kimberly Ave',0],['14 Kimberly Ave',2.63],['670 Ella T Grasso Blvd',0],
  ['161 Boston Post Rd',0],['810 First Ave',-8],['750 First Ave',0],['62 Elm St',-3.34],
  ['658 Campbell Ave',5.35],['345 Elm St',-7.8],
]);
assert.equal(p.fuel.length,lanes.size);
function car(f,u,v,yaw){
  const [x,z]=f.at(u,v),{radius,height,step,axle,snap}=DRIVE;
  return Object.assign(createBody(x,set.land.heightAt(x,z),z),{radius,height,step,axle,snap,yaw});
}
function advance(body,dist){
  for(let i=0;i<Math.ceil(dist*10);i++){
    body.vx=6*Math.sin(body.yaw);body.vz=6*Math.cos(body.yaw);body.vy-=.5;
    moveBody(set,body,1/60);
    if(body.wall.hit)return body.wall.shape;
  }
}
let count=0;
for(const f of p.fuel){
  const {address,at,islands,yaw,d}=f,u=lanes.get(address);
  assert(Number.isFinite(u),address);
  if(f.sign)assert(!p.corridors.inRoad(f.sign.x,f.sign.z),address);
  lanes.delete(address);
  for(const detail of [true,false]){
    const g=fuelMesh(f,detail);
    assert(g.index.count>0);
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
    g.dispose();
  }
  const s=p.structures.find(s=>s.id===f.id);
  assert(s.fuelRoof&&s.shapes[0].minY>f.base+3.7);
  const run=car(f,u,-d*.5,yaw);
  const hit=advance(run,d);
  if(hit)console.log(address,'blocked by',hit.cx,hit.cz,hit.minY,hit.maxY);
  assert(!hit,address);
  const [X,Z]=at(u,d*.5);
  assert(Math.hypot(X-run.x,Z-run.z)<.13,address);
  for(const island of islands)for(const v of island.pumps){
    const [x,z]=at(island.u,v),out=[];
    const n=queryArea(set,x-.12,z-.12,x+.12,z+.12,out);
    const pump=out.slice(0,n).find(b=>covers(b,x,z,0)&&b.group===s.group&&b.minY<=island.y+.3&&b.maxY>island.y+2);
    assert(pump,address);
    const side=(island.u>0?-1:1)*(address==='345 Elm St'&&Math.abs(island.u)<5?-1:1);
    const crash=car(f,island.u+side*3.1,v,yaw-side*Math.PI*.5);
    const obstacle=advance(crash,3.1);
    if(obstacle!==pump)console.log(address,'crash',island.u,v,obstacle?.cx,obstacle?.cz);
    assert(obstacle===pump,address);
    count++;
  }
}
assert.equal(lanes.size,0);
console.log(p.fuel.length,'forecourts,',count,'pump impacts, all lanes traversed.');
