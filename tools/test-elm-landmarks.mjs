import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { castSegment } from '../src/physics/queries.js';
import { createColliders } from '../src/physics/colliders.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { collegeStreet,PHELPS,TAFT } from '../src/stages/elm-city/college-street.js';
import { decodeTerrain,terrainHeight } from '../src/stages/elm-city/load.js';
import { annotateElm } from '../src/stages/elm-city/identity.js';
import { addFootprint } from '../src/stages/world/plan.js';
import { addChurchCrowns } from '../src/stages/elm-city/crown.js';
import { mapGreen } from '../src/stages/elm-city/green.js';
import { memorialMesh } from '../src/render/world/green.js';
import { Raycaster,DoubleSide,Mesh,MeshBasicMaterial,Vector3 } from 'three';
const load=name=>JSON.parse(gunzipSync(readFileSync(new URL('../assets/stages/elm-city/'+name+'.json.gz',
  import.meta.url))));
const tiles=[load('tile-2-3'),load('tile-3-3')],grids=tiles.map(t=>decodeTerrain(t.terrain));
const geo={osm:load('osm-context')};
const heightAt=(x,z)=>terrainHeight(grids[x< -1000?0:1],x,z);
const colliders=createColliders(3400,{heightAt}),plan={geo,colliders,structures:[]};
for(const id of [TAFT,PHELPS,1215395,1191443,1215373]){
  const b=tiles.flatMap(t=>t.buildings).find(row=>row[0]===id);
  if(!collegeStreet(plan,b))addFootprint(plan,b);
}
annotateElm(plan,load('architecture'),geo.osm);
addChurchCrowns(plan);mapGreen(plan);
const get=id=>plan.structures.find(s=>s.id===id);
const gate=get(PHELPS).gate;
assert.ok(gate);
const {front,back,ground}=gate;
const cast=(A,B,h)=>castSegment(colliders,A[0],h,A[1],B[0],h,B[1]);
const material=new MeshBasicMaterial({side:DoubleSide});
for(const detail of [true,false]){
  const geometry=buildingMesh(plan.structures,detail);
  const monument=memorialMesh(plan.green,detail);
  for(const g of [geometry,monument]){
    assert.ok(g.index.count>0);
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
  }
  const mesh=new Mesh(geometry,material);
  for(const t of [-.63,0,.63]){
    const a=front(t),b=back(t);
    const p=new Vector3(a[0],ground+1.4,a[1]),q=new Vector3(b[0],ground+1.4,b[1]);
    const direction=q.clone().sub(p).normalize();
    p.addScaledVector(direction,-2);q.addScaledVector(direction,2);
    const ray=new Raycaster(p,direction,0,p.distanceTo(q));
    assert.equal(ray.intersectObject(mesh).length,0,'render mesh blocks Phelps Gate');
    assert.equal(cast([p.x,p.z],[q.x,q.z],ground+1.4),1,'invisible Phelps wall');
    assert.ok(cast(a,b,ground+7)<1,'missing upper floor');
  }
  geometry.dispose();monument.dispose();
}
const taft=get(TAFT),trinity=get(1191443),tower=get(800042604);
assert.equal(taft.shapes[1].rings[0].length,8);
assert.equal(taft.shapes[0].maxY,taft.shapes[1].minY);
assert.equal(trinity.shapes[0].roofProfile.ridge,30.7);
assert.equal(tower.carillon.lantern.length,9);
const tiers=plan.structures.filter(s=>s.crown?.style==='gothic');
assert.equal(tiers.at(-1).shapes.length,4);
assert.equal(tiers.at(-1).roof,44.76);
assert.equal(plan.green.outer.length,2);
console.log('Phelps Gate, the Taft, Trinity, Harkness, Financial Center and memorial passed at both detail levels.');
