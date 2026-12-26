// Exercise court entrances and the two heights of the backboard with the same collision solver used by combat.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3 } from 'three';
import { createColliders } from '../src/physics/colliders.js';
import { castSegment } from '../src/physics/queries.js';
import { mapChapelPark,courtPoint } from '../src/stages/elm-city/chapel-park.js';
import { decodeTerrain,terrainHeight } from '../src/stages/elm-city/load.js';
import { chapelParkMesh } from '../src/render/world/chapel-park.js';
import { createBody,moveBody } from '../src/physics/body.js';
import { DRIVE } from '../src/config/drive.js';

const read=file=>JSON.parse(gunzipSync(readFileSync(new URL('../assets/stages/elm-city/'+file+'.json.gz',
  import.meta.url))));
const grid=decodeTerrain(read('tile-5-4').terrain),heightAt=(x,z)=>terrainHeight(grid,x,z);
const colliders=createColliders(3400,{heightAt}),plan={geo:{osm:read('osm-context')},colliders};
mapChapelPark(plan);
const park=plan.chapelPark;
assert.equal(park.hoops.length,4);
assert.equal(park.tablets.length,8);
assert.equal(park.fence.length,3);
assert.equal(park.lights.length,5);
assert.equal(park.bleachers.length,2);
const point=(s,u,h,v)=>{const [x,z]=courtPoint(s,u,v);return [x,s.y+h,z];};
for(const h of park.hoops){
  const across=(v,y)=>castSegment(colliders,...point(h,-1.3,y,v),...point(h,1.3,y,v));
  assert(across(0,1)<1);
  assert.equal(across(1.91,1.5),1);
  assert(across(1.91,3.52)<1);
}
for(const s of [...park.fence,...park.tablets,park.sign]){
  assert(castSegment(colliders,...point(s,0,1,-1),...point(s,0,1,1))<1);
}
assert(park.shore.reduce((sum,s)=>sum+s.length,0)>275);
for(const s of park.shore){
  assert(castSegment(colliders,...point(s,-1,.65,0),...point(s,1,.65,0))<1);
  assert.equal(castSegment(colliders,...point(s,-1,1.55,0),...point(s,1,1.55,0)),1);
}
const material=new MeshBasicMaterial({side:DoubleSide});
let high;
for(const detail of [true,false]){
  const geometry=chapelParkMesh(park,detail),mesh=new Mesh(geometry,material);
  for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite));
  if(detail)high=geometry.index.count;
  else assert(geometry.index.count<high);
  for(const h of park.hoops){
    const [x,y,z]=point(h,.31,5,1.91);
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0));
    const first=ray.intersectObject(mesh)[0];
    assert(first&&Math.abs(first.point.y-h.y-3.99)<.001);
  }
  console.log('Chapel Park',detail?'close':'far',geometry.index.count/3,'triangles');
  geometry.dispose();
}
material.dispose();
for(const side of [-1,1]){
  const [x,z]=courtPoint(park.court,side*23,0);
  const body=createBody(x,heightAt(x,z),z);
  const {radius,height,step,axle,snap}=DRIVE;
  Object.assign(body,{radius,height,step,axle,snap});
  const [X,Z]=courtPoint(park.court,-side*23,0);
  for(let i=0;i<300;i++){
    const dx=X-body.x,dz=Z-body.z,d=Math.hypot(dx,dz);
    if(d<.14)break;
    body.yaw=Math.atan2(dx,dz);
    body.vx=11*dx/d;body.vz=11*dz/d;body.vy-=.5;
    moveBody(colliders,body,1/60);
  }
  assert(Math.hypot(X-body.x,Z-body.z)<.14);
}
console.log('Both court crossings, post clearance, backstop and monument checked');
