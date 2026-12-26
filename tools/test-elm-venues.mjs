// Drive the measured entrances and market lanes on the same colliders the game streams.
// Check mesh occlusion separately so glazed or decorated openings cannot silently become walls.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3 } from 'three';
import { DRIVE } from '../src/config/drive.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { castSegment } from '../src/physics/queries.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { venueView } from '../src/render/world/venue-view.js';
import { fleaMesh } from '../src/render/world/flea.js';
import { framed } from '../src/render/arena/boxes.js';

const prior=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=prior;}
const plan=elmWorld(),{colliders:set,flea,venues}=plan,{land}=set;
const shot=(a,b)=>castSegment(set,...a,...b);
function geometry(g){
  assert(g.index.count>0);
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
  assert(g.index.array.every(i=>i<g.attributes.position.count));
}
function hits(mesh,a,b){
  const start=new Vector3(...a),dir=new Vector3(...b).sub(start);
  const ray=new Raycaster(start,dir.clone().normalize(),0,dir.length());
  return ray.intersectObject(mesh).length;
}
function drive(route,name,reverse=false){
  const [x,z]=route[0],car=createBody(x,land.heightAt(x,z),z);
  const {radius,height,axle,step,snap,gravity}=DRIVE;
  Object.assign(car,{radius,height,axle,step,snap});
  let total=0;
  for(let j=1;j<route.length;j++){
    const [a,b]=route[j-1],[u,v]=route[j],length=Math.hypot(u-a,v-b);
    total+=length;
    for(let i=0;i<length*8+120;i++){
      const dx=u-car.x,dz=v-car.z,d=Math.hypot(dx,dz);
      if(d<.09)break;
      // Hold the car's nose toward the building when backing through the same portal.
      car.yaw=Math.atan2(dx,dz)+(reverse?Math.PI:0);
      const speed=Math.min(10,d*60);
      car.vx=speed*dx/d;car.vz=speed*dz/d;car.vy-=gravity/60;
      moveBody(set,car,1/60);
      assert(Number.isFinite(car.y)&&!car.afloat,name+' lost ground');
    }
    assert(Math.hypot(u-car.x,v-car.z)<.12,name+' blocked at '+car.x+','+car.z+' going to '+u+','+v);
  }
  return total;
}
function roundTrip(route,name){
  const distance=drive(route,name);
  assert(Math.abs(distance-drive([...route].reverse(),name+' reverse',true))<.001);
  return distance*2;
}

// Stop before the service line. The final pair probes a dining table or Toad's mixing position.
const cases={
  pepe:[8.7,-.159,1.167],spot:[8.4,3.067,1.626],sally:[4.47,4.391,1.32],
  zeneli:[4.67,4.413,1.054],toads:[17.54,5.046,5.86],yorkside:[13,-.73,1.719],
};
assert.deepEqual(venues.map(v=>v.id).sort(),Object.keys(cases).sort());
const mat=new MeshBasicMaterial({side:DoubleSide});
for(const r of venues){
  const {id,door,point,H,L,R,D,clear}=r,[depth,u,v]=cases[id];
  const site=plan.structures.find(s=>s.venue===r),room=venueView(r);
  assert(site&&room.children.length);
  const inside=room.children[0];
  assert(inside.material.vertexColors&&inside.material.side===DoubleSide);
  geometry(inside.geometry);
  const road=t=>{const [x,,z]=point(door,0,t);return [x,z];};
  const meters=roundTrip([road(-5.6),road(depth)],id);
  const mouth=point(door,1,-3),end=point(door,1,depth);
  assert.equal(shot(mouth,end),1,id+' sight line');
  assert.equal(shot(end,mouth),1,id+' return fire');
  for(const side of [-1,1]){
    const a=door+side*(r.throat+.173);
    assert(shot(point(a,1.2,-.78),point(a,1.2,.76))<1,id+' missing jamb');
  }
  const top=point(u,1.71,v),base=point(u,.23,v);
  assert(shot(top,base)<1&&hits(inside,top,base)>0,id+' furniture');
  assert(shot(point(door,.5,1),point(door,-.21,1))<1,id+' floor');
  assert(shot(point(door,1.23,1),point(door,H+.5,1))<1,id+' ceiling');
  assert(shot(point(door,1.21,D-.69),point(door,1.21,D+.4))<1,id+' rear');
  assert(shot(point((L+R)/2,1.53,1),point(R+.3,1.53,1))<1,id+' side');
  for(const detail of [false,true]){
    const outside=new Mesh(buildingMesh([site],detail),mat);
    geometry(outside.geometry);
    for(const dx of [-DRIVE.radius,0,DRIVE.radius])for(const y of [.33,DRIVE.height,clear-.11]){
      const a=point(door+dx,y,-2.68),b=point(door+dx,y,.433);
      const msg=id+' portal '+dx+','+y;
      assert.equal(shot(a,b),1,msg+' physics');
      assert.equal(hits(outside,a,b),0,msg+' facade');
      assert.equal(hits(inside,a,b),0,msg+' interior');
    }
    outside.geometry.dispose();
  }
  console.log(id,meters.toFixed(1)+' m round trip',inside.geometry.index.count/3,'interior triangles');
  inside.geometry.dispose();inside.material.dispose();
}
assert.equal(flea.lanes.length,7);
assert.deepEqual(flea.loop[0],flea.loop.at(-1));
assert.equal(new Set(flea.stalls.map(s=>s.kind)).size,7);
assert(flea.vans.length&&flea.stalls.length>100);
// A single continuous route. Come off the boulevard, cross all seven aisles in succession,
// then follow the outer loop past the vendor office, without teleporting between lane ends.
const {approach,loop,lanes:[first,second,third,fourth,fifth,sixth,seventh]}=flea;
const route=[...approach,loop[10],loop[11],first[1],first[0],loop[2],...second,
  third[1],third[0],loop[3],...fourth,fifth[1],fifth[0],...sixth,seventh[1],seventh[0],
  ...loop.slice(7),...loop.slice(1,11),...approach.slice().reverse()];
const distance=roundTrip(route,'500 Ella T. Grasso, all seven lanes and perimeter');
const booth=framed(flea.office),height=flea.office.y+1.24;
assert(shot(booth(0,height,3),booth(0,height,-1))<1,'vendor office');
for(const s of flea.stalls){
  const p=framed(s);
  assert(shot(p(0,s.y+.74,2.5),p(0,s.y+.74,0))<1,'vendor display');
}
let count=0;
for(const detail of [false,true]){
  const g=fleaMesh(flea,detail);geometry(g);
  assert(g.index.count>count);count=g.index.count;
  g.dispose();
}
mat.dispose();
console.log('Boulevard Flea Market',distance.toFixed(1)+' m in both directions',flea.stalls.length,'pitches');
