// Exercise actual storefront rings, roof collision and both streamed levels of detail.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { elmWorld,loadElmWorld } from '../src/stages/elm-city/world-data.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { woosterSigns } from '../src/render/world/wooster.js';
import { inRing } from '../src/physics/prisms.js';
import { openGround } from '../src/stages/world/plan.js';

const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
const plan=elmWorld(),shops=plan.structures.filter(s=>s.wooster);
assert.equal(shops.length,4);
assert.equal(woosterSigns(plan.structures.filter(s=>!s.wooster)),null);
for(const [id,name,address,x,z] of [
  [1209613,'Frank Pepe Pizzeria Napoletana',157,-179.18,637],
  [1209611,'The Spot',163,-201.29,609.35],
  [1191394,'Zeneli Pizzeria e Cucina Napoletana',138,-127.38,655.59],
  [1191483,"Sally's Apizza",237,-437.81,624.18],
]){
  const s=shops.find(v=>v.id===id),{A,B}=s.wooster;
  assert.equal(s.wooster.name,name);
  assert.equal(s.wooster.address,address);
  assert(Math.hypot((A[0]+B[0])/2-x,(A[1]+B[1])/2-z)<.04);
  // 138 Wooster, Census public address ranges, TIGER line 3701629. Reprojected to EPSG:6433.
  if(id===1191394)assert(inRing(s.polygons[0][0],-123.1,656.5));
  const side=id===1191394?-1:1;
  assert((A[0]-B[0])*side>0);
  assert(openGround(plan,x,z+4*side,1));
  assert(s.shapes.every(shape=>!shape.roofProfile&&shape.maxY===s.roof));
  let count=0;
  for(const detail of [false,true]){
    const geo=buildingMesh([s],detail);
    for(const key of ['position','normal','uv','color'])assert(geo.attributes[key].array.every(Number.isFinite));
    assert(geo.attributes.position.count>count);
    count=geo.attributes.position.count;
    geo.dispose();
  }
  console.log(address,'Wooster Street',name,count,'vertices at full detail');
}
