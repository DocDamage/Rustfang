import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createColliders } from '../src/physics/colliders.js';
import { castSegment,groundAt } from '../src/physics/queries.js';
import { addYork } from '../src/stages/elm-city/york.js';
import { annotateElm } from '../src/stages/elm-city/identity.js';
import { buildingMesh } from '../src/render/world/architecture.js';

const load=file=>JSON.parse(gunzipSync(readFileSync(new URL('../assets/stages/elm-city/'+file,import.meta.url))));
const source=load('tile-2-2.json.gz').buildings.find(b=>b[0]===1215402);
const plan={structures:[],colliders:createColliders(3400)};
assert(addYork(plan,source));
annotateElm(plan,load('architecture.json.gz'),{features:[]});
function area(ring){
  return ring.slice(1).reduce((n,b,i)=>n+ring[i][0]*b[1]-b[0]*ring[i][1],0)*.5;
}
const {structures,colliders}=plan;
assert.equal(structures.length,7);
assert(Math.abs(structures.reduce((sum,s)=>sum+area(s.polygons[0][0]),0)-area(source[4][0][0]))<1e-6);
for(const s of structures)assert(!s.shapes[0].roofProfile);
for(const [kind,top] of [['toads',23.35],['yorkside',20.3]]){
  const s=structures.find(v=>v.york.kind===kind);
  const {A,B}=s.york,x=(A[0]+B[0])/2,z=(A[1]+B[1])/2;
  const p=d=>[x+.86585*d,15,z+.50031*d];
  const y=groundAt(colliders,x-2, z-1.154,40,0,.2,{}).y;
  assert(Math.abs(y-top)<1e-6,kind+' street roof');
  assert(Math.abs(castSegment(colliders,...p(3),...p(-3))-.5)<.01,kind+' closed street doors');
}
assert.equal(castSegment(colliders,-1221,15,-327,-1268,15,-244),1,'York Street traffic lane');
for(const detail of [false,true]){
  const g=buildingMesh(structures,detail);
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  console.log('York Street',detail?'near':'far',g.index.count/3,'triangles');
  g.dispose();
}
