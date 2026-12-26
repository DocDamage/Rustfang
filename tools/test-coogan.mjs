import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createColliders } from '../src/physics/colliders.js';
import { castSegment,groundAt } from '../src/physics/queries.js';
import { addWest } from '../src/stages/elm-city/west.js';
import { annotateElm } from '../src/stages/elm-city/identity.js';
import { buildingMesh } from '../src/render/world/architecture.js';

const path=new URL('../assets/stages/elm-city/west/terrain.json.gz',import.meta.url);
const {buildings,architecture}=JSON.parse(gunzipSync(readFileSync(path)));
const b=buildings.find(row=>row[0]===1187891);
const plan={structures:[],colliders:createColliders(4200)};
addWest(plan,{buildings:[b]});
annotateElm(plan,architecture,{features:[]});
const {structures,colliders}=plan,s=structures[0];
assert(s.coogan);
const height=(x,z)=>groundAt(colliders,x,z,40,0,.001,{}).y;
const [wing,entry]=s.shapes;
assert.equal(entry.maxY,architecture.find(row=>row[0]===s.id)[2]);
assert.equal(wing.maxY,s.base+5.1);
const [x,z]=s.coogan[7].map((v,i)=>(v+s.coogan[8][i])/2);
const point=d=>[x+.571*d,z+.821*d];
assert(Math.abs(height(...point(-8))-entry.maxY)<.29,'A-frame collision at crossing');
assert(Math.abs(height(-3516.73,-1652.08)-wing.maxY)<.09,'west wing pitch');
const [a,b1]=point(1),[c,d]=point(-1);
assert(Math.abs(castSegment(colliders,a,4,b1,c,4,d)-.5)<.02,'closed door');
for(const detail of [false,true]){
  const g=buildingMesh(structures,detail);
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  console.log('Coogan Pavilion',detail?'near':'far',g.index.count/3,'triangles');
  g.dispose();
}
