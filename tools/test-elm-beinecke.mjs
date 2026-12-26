// The public exhibition levels, tested against CT's actual plaza tile.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { createColliders } from '../src/physics/colliders.js';
import { groundAt, castSegment } from '../src/physics/queries.js';
import { decodeTerrain, terrainHeight } from '../src/stages/elm-city/load.js';
import { addPublicHall, BEINECKE_ID } from '../src/stages/elm-city/public-hall.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { framed } from '../src/render/arena/boxes.js';
const tile=JSON.parse(gunzipSync(readFileSync(new URL('../assets/stages/elm-city/tile-2-2.json.gz',import.meta.url))));
const grid=decodeTerrain(tile.terrain),heightAt=(x,z)=>terrainHeight(grid,x,z);
const colliders=createColliders(3400,{heightAt}),plan={structures:[],colliders};
addPublicHall(plan,tile.buildings.find(row=>row[0]===BEINECKE_ID));
const {hall}=plan.structures[0],{floor,deck,frame,furniture,stairs}=hall,at=framed(frame);
const {start,edge,sv,count}=stairs;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-4,`${a} should be ${b}`);
assert.equal(furniture.filter(w=>w.kind==='pier').length,4);
assert.equal(furniture.filter(w=>w.kind==='books').length,1);
assert.equal(furniture.filter(w=>w.kind==='case').length,6);
assert.equal(furniture.filter(w=>w.kind==='stair').length,40);
const step=(u,v,feet,expected)=>{
  const [x,,z]=at(u,0,v),h=groundAt(colliders,x,z,feet,.2,0,{}).y;
  close(h,expected);
  assert.equal(castSegment(colliders,x,h+.05,z,x,h+2,z),1,'headroom');
  return h;
};
for(const side of [-1,1]){
  let height=step(0,sv,floor,floor);
  assert.equal(castSegment(colliders,...at(0,floor+1,sv),...at(start*side,floor+1,sv)),1);
  for(let i=0;i<count;i++){
    const u=side*(start+(edge-start)*(i+.5)/count);
    height=step(u,sv,height,floor+(deck-floor)*(i+1)/count);
  }
  step(side*(edge+1),sv,height,deck);
  assert.equal(castSegment(colliders,...at(13*side,deck+1,sv),...at(13*side,deck+1,-11)),1,'balcony');
  assert.ok(castSegment(colliders,...at(0,floor+1,sv),...at(0,floor+1,0))<1,'closed stacks');
}
assert.equal(castSegment(colliders,...at(-13,floor+1,11.7),...at(13,floor+1,11.7)),1,'arcade');
const geo=buildingMesh(plan.structures,true);
for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite));
const material=new MeshBasicMaterial({side:DoubleSide}),mesh=new Mesh(geo,material);
for(const u of [-1,0,1])for(const eye of [.5,1.9,2.3]){
  const a=at(u,floor+eye,15),b=at(u,floor+eye,sv);
  assert.equal(castSegment(colliders,...a,...b),1,'physical doorway');
  const dir=new Vector3(...b).sub(new Vector3(...a));
  const ray=new Raycaster(new Vector3(...a),dir.clone().normalize(),0,dir.length());
  assert.equal(ray.intersectObject(mesh).length,0,'visible doorway');
}
console.log('Beinecke, arcade and lobby clear, both stair routes reach the balcony,',geo.index.count/3,'triangles');
geo.dispose();material.dispose();
