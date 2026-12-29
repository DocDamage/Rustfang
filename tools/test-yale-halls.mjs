// Drive every mapped public threshold and both branches with the actual body solver.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DoubleSide,Mesh,MeshBasicMaterial,PerspectiveCamera,Raycaster,Vector3 } from 'three';
import { addFighter,createWorld } from '../src/core/sim.js';
import { createCameraRig } from '../src/render/camera-rig.js';
import { CAMERA } from '../src/config/camera.js';
import { DRIVE } from '../src/config/drive.js';
import { castSegment } from '../src/physics/queries.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { hospitalView } from '../src/render/world/yale-halls.js';
import { driveBothWays } from './elm-driving.mjs';

const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
const plan=elmWorld(),drive=driveBothWays(plan),set=plan.colliders,rooms=plan.hospitalRooms;
assert.equal(rooms.length,6);
const mat=new MeshBasicMaterial({side:DoubleSide});
function hits(mesh,a,b){
  const start=new Vector3(...a),dir=new Vector3(...b).sub(start);
  const ray=new Raycaster(start,dir.clone().normalize(),0,dir.length());
  return ray.intersectObject(mesh).length;
}
for(const site of plan.structures.filter(s=>s.hospital)){
  const model=hospitalView(site.hospital);
  const outside=[false,true].map(detail=>new Mesh(buildingMesh([site],detail),mat));
  for(const [i,r] of site.hospital.rooms.entries()){
    const {id,point,clear}=r,inside=model.children[i];
    assert(plan.indoorRooms.includes(r),id+' camera');
    for(const attr of Object.values(inside.geometry.attributes))assert(attr.array.every(Number.isFinite));
    const floor=point(0,-.22,2.69),eye=point(0,1.5,2.69);
    assert(castSegment(set,...eye,...floor)<1&&hits(inside,eye,floor)>0,id+' floor');
    const [u,v,,d,,,a,style]=r.fixtures[0];
    const f=['information','pharmacy','smilow','admitting'].includes(style)?d/2-.42:0;
    const x=u+f*Math.sin(a),z=v-f*Math.cos(a);
    const base=point(x,.06,z),top=point(x,2.26,z);
    assert(castSegment(set,...top,...base)<1&&hits(inside,top,base)>0,id+' fixture');
    console.log(id,inside.geometry.index.count/3,'triangles');
    if(r.court){
      assert.equal(r.court,13.716);
      // The public balconies take the west side, from -13.1 to -7.8. Everything east of them is open.
      for(const [u,v] of [[-5,14],[0,5],[4,11],[8,19]]){
        const a=point(u,1.92,v),b=point(u,12.64,v),c=point(u,14,v);
        assert.equal(castSegment(set,...a,...b),1,id+' open above court');
        assert(castSegment(set,...a,...c)<1,id+' skylight');
        for(const mesh of outside)assert.equal(hits(mesh,a,b),0,id+' no upper facade in court');
      }
    }
    if(!r.exit)continue;
    for(const dx of [-DRIVE.radius,0,DRIVE.radius])for(const y of [.33,DRIVE.height,clear-.11]){
      const a=point(dx,y,-2.68),b=point(dx,y,3.2);
      const msg=id+' portal '+dx+','+y;
      assert.equal(castSegment(set,...a,...b),1,msg+' physics');
      assert.equal(castSegment(set,...b,...a),1,msg+' return');
      for(const mesh of [...outside,inside])assert.equal(hits(mesh,a,b),0,msg+' mesh');
    }
    for(const side of [-1,1]){
      const a=point(side*(r.throat+.25),1.37,-1.9),b=point(side*(r.throat+.25),1.37,2.55);
      assert(castSegment(set,...a,...b)<1,id+' jamb');
    }
  }
  for(const mesh of [...model.children,...outside])mesh.geometry.dispose();
}
const route=(id,...points)=>{
  const room=rooms.find(r=>r.id==='yale-'+id);
  return points.map(([u,v])=>{const [x,,z]=room.point(u,0,v);return [x,z];});
};
const main=route('atrium',[0,-5.5],[0,29]),
  west=route('childrens',[0,23],[0,-5.5]),north=route('smilow',[0,25],[0,-5.5]),
  chapel=route('raphael',[0,-5.5],[0,16.9]);
// Between the public lift and the corner of the lobby wall, into the children's entrance.
const past=[[-4.95,24.65],[-7.4,27.6],[-11.2,30.2]];
const paths=[
  [...main,...route('crossing',[0,6],[-4.26,14],[-4.32,21],...past),...west],
  [...main,...route('crossing',[0,6],[4.26,14],[4.32,20],[10,27]),...north],
  [...west.slice().reverse(),...route('crossing',...past.slice().reverse(),[-5,24],[6,24],[10,27]),...north],
  [...chapel,...route('verdi',[-4.5,3.75],[-43,3.75],[28,3.75],[-4.5,3.75]),...chapel.slice().reverse()],
];
let distance=0;
for(const path of paths)distance+=2*drive(path);
console.log(distance.toFixed(1),'m round trip, four entrances, three York Street paths and Verdi to Main Building.');

// Test the live chase camera under the overlapping entrance canopy, glazing, vestibule and lintel.
const world=createWorld(123,plan),fighter=addFighter(world,'hellblock');
let samples=0;
for(const r of rooms.filter(room=>room.exit)){
  const lens=new PerspectiveCamera(CAMERA.car.fov,16/9,.3,700);
  const rig=createCameraRig(lens,fighter);
  for(const back of [false,true]){
    const look={yaw:Math.atan2(r.t,-r.c),pitch:CAMERA.restPitch,back};
    for(let i=-48;i<=48;i++){
      const v=i*(back?-.2:.2),[x,y,z]=r.point(0,.01,v);
      Object.assign(fighter.body,{x,y,z,grounded:true});
      if(i===-48)rig.snap(fighter.body);
      rig.update(fighter.body,look,world,1/60,world.time);
      world.time+=1/60;
      const eye=lens.position,[,d]=r.local(eye.x,eye.z);
      assert(eye.toArray().every(Number.isFinite),r.id);
      assert.equal(castSegment(set,x,y+1.45,z,eye.x,eye.y,eye.z),1,r.id+' blocked view at '+v);
      if(Math.abs(d)<1.85)assert(eye.y<r.y+r.clear-.09,r.id+' camera in portal');
      if(d>2.1&&d<r.D)assert(eye.y<r.y+r.H-.22,r.id+' camera in ceiling');
      samples++;
    }
  }
}
console.log(samples,'chase camera samples through four entrances.');
