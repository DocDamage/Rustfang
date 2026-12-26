// Check the river wall against the actual terrain and try walking a continuous line between benches and lanterns.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3 } from 'three';
import { createColliders } from '../src/physics/colliders.js';
import { castSegment,groundAt } from '../src/physics/queries.js';
import { mapRiverPark } from '../src/stages/elm-city/river-park.js';
import { decodeTerrain,terrainHeight } from '../src/stages/elm-city/load.js';
import { riverParkMesh } from '../src/render/world/river-park.js';
import { terrainTile } from '../src/render/world/terrain.js';
import { framed } from '../src/render/arena/boxes.js';

const read=file=>JSON.parse(gunzipSync(readFileSync(new URL('../assets/stages/elm-city/'+file+'.json.gz',
  import.meta.url))));
const grid=decodeTerrain(read('tile-6-3').terrain);
const colliders=createColliders(3400,{heightAt:(x,z)=>terrainHeight(grid,x,z)});
const plan={geo:{osm:read('osm-context')},colliders};
mapRiverPark(plan);
const {spans,height,fixtures}=plan.riverPark;
assert.ok(height>1.6&&height<2.1);
assert.equal(fixtures.filter(f=>f.kind==='lamp').length,8);
assert.equal(fixtures.filter(f=>f.kind==='bench').length,5);
const main=spans.find(f=>f.length>140);
assert.ok(main&&main.length<150);
const at=framed(main),along=d=>at(-2.7,height+.8,d);
assert.equal(castSegment(colliders,...along(-73),...along(73)),1);
assert.ok(castSegment(colliders,...along(0),...at(1,height+.8,0))<1);
assert.equal(castSegment(colliders,...at(-2,height+1.5,0),...at(1,height+1.5,0)),1);
const material=new MeshBasicMaterial({side:DoubleSide});
let detailed=0;
for(const detail of [true,false]){
  const geo=riverParkMesh(plan.riverPark,detail),mesh=new Mesh(geo,material);
  for(const a of Object.values(geo.attributes))assert.ok(a.array.every(Number.isFinite));
  if(detail)detailed=geo.index.count;
  else assert.ok(geo.index.count>0&&geo.index.count<detailed);
  for(let d=-73;d<74;d+=2){
    const [x,y,z]=along(d),floor=groundAt(colliders,x,z,y,.15,.1,{}).y;
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0));
    const hit=ray.intersectObject(mesh)[0];
    assert.ok(hit&&Math.abs(hit.point.y-floor)<.016,'promenade floor mismatch at station '+d);
  }
  geo.dispose();
}
material.dispose();
// The wet shader must meet the sampled riverbank, even after the tile switches to an orthophoto.
colliders.land.waterAt=(x,z)=>colliders.land.heightAt(x,z)<-.3?0:-Infinity;
const cover={meta:{width:80,height:20},bytes:new Uint8Array(1600)};
const tile=terrainTile(plan,{x:2052,z:140,w:80,l:20,cover});
const tidal=tile.geometry.getAttribute('tidal'),positions=tile.geometry.getAttribute('position');
assert.ok(tidal.array.includes(0)&&tidal.array.includes(1));
for(let i=0;i<positions.count;i++){
  const base=colliders.land.heightAt(positions.getX(i),positions.getZ(i));
  assert.equal(tidal.getX(i),base<-.3?1:0);
  if(tidal.getX(i))assert.equal(positions.getY(i),0);
}
tile.geometry.dispose();tile.material.map.dispose();tile.material.dispose();
console.log('Quinnipiac River Park OK — railing, 146 m clear passage, floor and both mesh resolutions');
