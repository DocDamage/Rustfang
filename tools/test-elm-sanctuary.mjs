// Test the same CT ring and terrain tile as the full map, without loading unrelated tiles.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { createColliders } from '../src/physics/colliders.js';
import { groundAt, castSegment } from '../src/physics/queries.js';
import { decodeTerrain,terrainHeight } from '../src/stages/elm-city/load.js';
import { addUnitedChurch, UNITED_ID } from '../src/stages/elm-city/united-church.js';
import { addChurchCrowns } from '../src/stages/elm-city/crown.js';
import { buildingMesh } from '../src/render/world/architecture.js';
const path=new URL('../assets/stages/elm-city/tile-3-3.json.gz',import.meta.url);
const tile=JSON.parse(gunzipSync(readFileSync(path))),terrain=decodeTerrain(tile.terrain);
const record=tile.buildings.find(row=>row[0]===UNITED_ID);
const heightAt=(x,z)=>terrainHeight(terrain,x,z);
const colliders=createColliders(3400,{heightAt}),plan={structures:[],colliders};
addUnitedChurch(plan,record);
const s=plan.structures[0],{furnishings,floor,frame}=s.church;
addChurchCrowns(plan);
const c=Math.cos(frame.angle),sn=Math.sin(frame.angle);
const at=(u,v)=>[(u+frame.u0)*c-(v+frame.v0)*sn,(u+frame.u0)*sn+(v+frame.v0)*c];
const point=(u,v,h)=>{const [x,z]=at(u,v);return [x,floor+h,z];};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-4,`${a} should be ${b}`);
const step=(u,v,feet,expected)=>{
  const [x,z]=at(u,v),ground=groundAt(colliders,x,z,feet,.24,0,{});
  close(ground.y,expected);
  assert.equal(castSegment(colliders,x,ground.y+.01,z,x,ground.y+2,z),1,'head clearance');
  return ground.y;
};
close(plan.structures.at(-1).roof-record[1],(140*12+2)*.0254);
assert.equal(furnishings.filter(f=>f.kind==='pew-seat').length,60);
assert.equal(furnishings.filter(f=>f.kind==='portico-column').length,4);
let feet=heightAt(...at(36.55,11.4));
for(let i=4;i>0;i--)feet=step(34.73+i*.36,11.4,feet,floor-i*.186);
feet=step(34.5,11.4,feet,floor);
step(32.6,11.4,feet,floor);
for(const sign of [-1,1]){
  const aisle=11.4+sign*4.7;
  assert.equal(castSegment(colliders,...point(26,aisle,1),...point(5,aisle,1)),1,'clear side aisle');
  feet=floor;
  for(let i=0;i<4;i++)feet=step(5.67-i*.3,11.4+sign*2.35,feet,floor+.18*(i+1));
  step(4.4,11.4+sign*2.35,feet,floor+.72);
  feet=floor;
  const rise=4.12/20,turn=11.4+sign*8.8;
  for(let i=0;i<11;i++)feet=step(28.7,11.4+sign*(5+.27*(i+.5)),feet,floor+rise*(i+1));
  feet=step(28.7,turn,feet,floor+12*rise);
  for(let i=0;i<8;i++)feet=step(27.8-1.9*(i+.5)/8,turn,feet,floor+rise*(13+i));
  step(25.45,turn,feet,floor+4.12);
}
for(const detail of [false,true]){
  const g=buildingMesh(plan.structures,detail);
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  const material=new MeshBasicMaterial({side:DoubleSide}),mesh=new Mesh(g,material);
  for(const offset of [-1,0,1])for(const eye of [.35,1.7,3.25]){
    const a=point(36.8,11.4+offset,eye),b=point(30,11.4+offset,eye);
    assert.equal(castSegment(colliders,...a,...b),1,'physical doorway');
    const ray=new Raycaster(new Vector3(...a),new Vector3(-c,0,-sn),0,6.8);
    assert.equal(ray.intersectObject(mesh).length,0,'visible doorway');
  }
  console.log(detail?'Near':'Far',g.index.count/3,'triangles including belfry');
  g.dispose();material.dispose();
}
console.log('United Church, grade to portal, both aisles, both pulpit stairs and both gallery stairs passed');
