import assert from 'node:assert/strict';
import {fragmentSink} from '../src/render/world/fragment-body.js';
import {Body,Box,Vec3,ConvexPolyhedron} from '../src/vendor/cannon-es/cannon-es.js';
import {BoxGeometry,Mesh,Vector3,CylinderGeometry,SphereGeometry} from 'three';
import {clipFractures} from '../src/render/world/fracture-clip.js';
function check(pts){
 const edges=new Map(),cross=new Vector3();
 let volume=0;
 const key=p=>p.toArray().map(x=>Math.round(x*1e5)).join(',');
 for(let i=0;i<pts.length;i+=3){
   const [a,b,c]=pts.slice(i,i+3);
   volume+=a.dot(cross.crossVectors(b,c))/6;
   const tri=[a,b,c].map(key);
   for(let j=0;j<3;j++){
     const x=tri[j],y=tri[(j+1)%3],f=x+' '+y,r=y+' '+x;
     if(edges.get(r))edges.set(r,edges.get(r)-1);else edges.set(f,(edges.get(f)??0)+1);
   }
 }
 const bad=[...edges].filter(([k,n])=>n);
 assert.equal(bad.length,0,'unmatched oriented edge');
 return volume;
}
const read=g=>Array.from(g.index.array,i=>new Vector3().fromBufferAttribute(g.attributes.position,i));
for(const g of [new BoxGeometry(4,4,1),new CylinderGeometry(2,2,4,16),new SphereGeometry(2,18,12)]){
 const m=new Mesh(g),volume=check(read(g));
 const piece={origin:{x:0,y:0,z:0},age:0,body:new Body({mass:2,shape:new Box(new Vec3(1,1,1))})};
 const sink=fragmentSink({debris:{pieces:[piece]}});
 let removed=0;
 clipFractures(m,[{x:0,z:0,hx:.8,hz:3,y0:-1,y1:1}],false,(ids,world,...rest)=>{
   const pts=ids.map(world);
   removed=check(pts);
   sink(ids,world,...rest);
   assert(piece.body.shapes[0] instanceof ConvexPolyhedron);
   assert.equal(piece.body.shapes[0].surface.coords,piece.fragment);
   assert.equal(piece.fragment.length,pts.length*3);
   for(const [i,p] of pts.entries()){
     const v=new Vector3().fromArray(piece.fragment,i*3).add(piece.body.position);
     assert(v.distanceTo(p)<1e-5);
   }
 });
 const left=check(read(m.geometry));
 assert(removed>0&&left>0&&Math.abs(volume-removed-left)<1e-5);
 console.log('PASS',g.type,'paired edges, volume conservation, posed fragment coordinates and triangle collider');
}
import {TorusGeometry,Raycaster,Group} from 'three';
import {localFragmentSink} from '../src/render/world/fragment-body.js';
{
 const ring=new Mesh(new TorusGeometry(3,1,12,24));
 const volume=check(read(ring.geometry));
 let removed;
 clipFractures(ring,[{x:0,z:0,hx:5,hz:.32,y0:-5,y1:5}],false,(ids,point)=>{removed=check(ids.map(point));});
 assert(Math.abs(check(read(ring.geometry))+removed-volume)<1e-4);
 assert.equal(new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1)).intersectObject(ring).length,0);
 console.log('PASS annular cap keeps the bore open');
}
{
 const parent=new Group(),panel=new Mesh(new BoxGeometry(4,4,1));
 parent.position.set(75,8,11);parent.rotation.y=1.1;parent.add(panel);
 panel.scale.z=2;panel.rotation.x=.34;
 const piece={origin:{x:75,y:8,z:11},age:0,body:new Body({mass:4,shape:new Box(new Vec3(1,1,1))})};
 clipFractures(panel,[{x:0,z:0,hx:.8,hz:1,y0:-1,y1:1}],true,localFragmentSink({debris:{pieces:[piece]}}));
 assert(piece.fragment&&piece.body.position.distanceTo(new Vec3(75,8,11))<.01);
 parent.position.y=90;parent.updateMatrixWorld(true);
 assert(Math.abs(piece.body.position.y-8)<.01);
 console.log('PASS detached piece stays in world space when the mechanism moves');
}
import {PlaneGeometry} from 'three';
import {shellGeometry} from '../src/render/world/sheet-shell.js';
for(const input of [new PlaneGeometry(4,4,3,3),new CylinderGeometry(2,2,4,24,1,true)]){
 const closed=shellGeometry(input);
 const before=check(read(closed));
 const m=new Mesh(input);
 let volume=0;
 clipFractures(m,[{x:.13,z:0,hx:.6,hz:3,y0:-.9,y1:.8}],false,(ids,p)=>{volume+=check(ids.map(p));});
 assert(volume>0);
 assert(Math.abs(before-check(read(m.geometry))-volume)<1e-5);
 console.log('PASS open sheet becomes closed',input.type);
}
{
 const wall=new Mesh(new BoxGeometry(10,6,.35));
 let volume=check(read(wall.geometry));
 for(const x of [-2.4,1.8]){
   clipFractures(wall,[{x,z:0,yaw:.34,hx:.6,hz:.85,y0:-1.3,y1:.68}],false,(ids,p)=>volume-=check(ids.map(p)));
   assert(Math.abs(check(read(wall.geometry))-volume)<1e-5);
 }
 console.log('PASS successive oblique openings');
}

// A reversed triangle used to disqualify the entire connected surface
// from receiving a back face. Exercise both an open panel and a closed box.
import {PlaneGeometry as Panel} from 'three';
import {shellGeometry as orientShell} from '../src/render/world/sheet-shell.js';
for(const original of [new Panel(4,3,3,2),new BoxGeometry(4,3,.012)]){
  const indices=original.index.array;
  [indices[4],indices[5]]=[indices[5],indices[4]];
  const before=indices.slice(),closed=orientShell(original);
  assert.deepEqual(before,indices);
  assert(Math.abs(check(read(closed))-4*3*.012)<1e-5);
  const fixture=new Mesh(original);
  clipFractures(fixture,[{x:.13,z:0,hx:.31,hz:1,y0:-.38,y1:.24,yaw:.18}]);
  const remaining=check(read(fixture.geometry));
  assert(remaining>0&&remaining<4*3*.012);
  console.log('PASS repaired reversed face without changing source',original.type);
}
