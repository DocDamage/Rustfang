// Run the shipped movement solver over the same map, furniture, slabs and doorways used in play.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3 } from 'three';
import { DRIVE } from '../src/config/drive.js';
import { ROBOT } from '../src/config/robot.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { castSegment } from '../src/physics/queries.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { venueGeometry } from '../src/render/world/venue-view.js';

const prior=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=prior;}
const plan=elmWorld(),{colliders:set,unhRooms}=plan;
const material=new MeshBasicMaterial({side:DoubleSide});
const swept=(a,b)=>castSegment(set,...a,...b);
function geometry(g){
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  assert(g.index.count>0&&g.index.array.every(i=>i<g.attributes.position.count));
  return new Mesh(g,material);
}
function ray(obj,a,b){
  const p=new Vector3(...a),d=new Vector3(...b).sub(p);
  return new Raycaster(p,d.clone().normalize(),0,d.length()).intersectObject(obj).length;
}
function drive(r,route,{radius,height,step,snap,gravity,axle=0}){
  const [x,,z]=r.point(route[0][0],0,route[0][1]),body=createBody(x,set.land.heightAt(x,z),z);
  Object.assign(body,{radius,height,step,snap,axle});
  let meters=0;
  for(const [k,[u,v]] of [...route.slice(1),...route.slice(0,-1).reverse()].entries()){
    const [a,,b]=r.point(u,0,v),length=Math.hypot(a-body.x,b-body.z);
    meters+=length;
    const i=k<route.length-1?k:2*route.length-3-k;
    const [from,to]=[route[i],route[i+1]];
    const t=r.point(to[0],0,to[1]),f=r.point(from[0],0,from[1]);
    // Back out of the room on the same heading used on the way in.
    body.yaw=Math.atan2(t[0]-f[0],t[2]-f[2]);
    for(let frame=0;frame<length*10+90;frame++){
      const dx=a-body.x,dz=b-body.z,d=Math.hypot(dx,dz);
      if(d<.091)break;
      const speed=Math.min(8,d*60);
      body.vx=speed*dx/d;body.vz=speed*dz/d;body.vy-=gravity/60;
      moveBody(set,body,1/60);
      assert(Number.isFinite(body.y)&&!body.afloat,r.id+' lost floor');
      if(r.local(body.x,body.z)[1]>1)assert(Math.abs(body.y-r.y)<.08,r.id+' wrong floor '+body.y);
    }
    const at=r.local(body.x,body.z).map(x=>+x.toFixed(3));
    assert(Math.hypot(a-body.x,b-body.z)<.124,r.id+height+' obstruction at '+at+' towards '+[u,v]);
  }
  return meters;
}

const routes={
  hazell:[[[0,-6],[0,4.7],[6.862,4.7],[6.862,14],[0,25],[0,39],[-6.88,39],[-6.88,4.7],[0,4.7]]],
  winchester:[[
    [0,-5],[0,3.513],[-2.854,3.87],[-3.626,4.247],[-6.19,4.247],[-8.424,4.247],[-8.85,4.42],[-9.28,5.088],
    [-9.626,6.61],[-9.626,8.688],[-9.274,9.782],[-8.369,10.654],[-7.41,10.886],[49.85,10.886],
  ]],
  westside:[
    [[0,-6],[0,3.8],[-23.19,3.8],[-23.19,14.869],[-61.09,14.869]],
    [[0,-6],[0,3.8],[16.074,3.8],[16.074,-40.55]],
    [[0,-6],[0,3.8],[2.978,3.8],[2.978,14.8]],
    [[0,-6],[0,3.8],[-5.43,4.678],[-5.43,14.8]],
  ],
};
const fixture={hazell:[1.38,8.64],winchester:[-2.57,6.43],westside:[-49.24,18.94],'westside-common':[1,4.93]};
assert.deepEqual(unhRooms.map(r=>r.id),Object.keys(fixture));
for(const r of unhRooms){
  const {id,point,H,clear}=r,s=plan.structures.find(s=>s.unhRooms?.includes(r));
  const room=geometry(venueGeometry(r));
  const [u,v]=fixture[id],a=point(u,1.74,v),b=point(u,.01,v);
  assert(swept(a,b)<1&&ray(room,a,b)>0,id+' fixture');
  assert(swept(point(0,.61,1),point(0,-.11,1))<1,id+' slab');
  assert(swept(point(0,1,1),point(0,H+.11,1))<1,id+' roof');
  if(routes[id]){
    for(const detail of [false,true]){
      const shell=geometry(buildingMesh([s],detail));
      for(const u of [-1.05,0,1.05])for(const h of [.32,1.53,clear-.121]){
        const a=point(u,h,-2.7),b=point(u,h,.43);
        assert.equal(swept(a,b),1,id+' door');
        assert.equal(ray(shell,a,b)+ray(room,a,b),0,id+' glazing');
      }
      shell.geometry.dispose();
    }
    let distance=0;
    for(const route of routes[id])distance+=drive(r,route,DRIVE);
    if(id==='hazell')drive(r,routes[id][0],ROBOT);
    console.log(id,Math.round(distance)+' m returned to street');
  }
  console.log(id,room.geometry.index.count/3,'interior triangles');
  room.geometry.dispose();
}
material.dispose();
