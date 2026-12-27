import assert from 'node:assert/strict';
import {createRng} from '../src/core/rng.js';
import {createRuinEffects} from '../src/effects/ruin-effects.js';
import {mineralDust} from '../src/effects/mineral-dust.js';
import {EFFECTS} from '../src/config/effects.js';
import {worldWreckMesh} from '../src/render/world/world-wreck.js';
import {createQuadBuilder} from '../src/render/quad-builder.js';
import {heap} from '../src/render/ruin/debris.js';
import {impactPool} from '../src/render/world/station-rubble.js';
import {Group} from 'three';

const events={},bits=[],clouds=[],sparks=[];
const update=createRuinEffects({events:{on:(k,v)=>events[k]=v}},
  {rng:createRng(69),chunks:(...v)=>bits.push(v),cloud:(...v)=>clouds.push(v),sparks:(...v)=>sparks.push(v)},
  {feel:{at(){}}});
for(const y of [-30,0,52]){
  const box={x0:1,x1:14,z0:4,z1:17,y0:y,y1:y+9};
  events.smashed({box});
  assert(bits.every(a=>a[6]===y&&a[2]>=y));
  const count=clouds.length;
  update(1);
  assert.equal(clouds.length,count+6);
  assert(clouds.every(a=>a[1]>=y&&a.every(Number.isFinite)));
  const shape={minX:0,maxX:1,minY:y,maxY:y+3,minZ:0,maxZ:1,cx:.5,cz:.5};
  events.fell({kind:'tree',shape});
  const wood=bits.at(-1)[4];
  assert.notEqual(wood,EFFECTS.rubble);
  events.fell({kind:'vehicle',shape});
  assert.equal(bits.at(-1)[4],EFFECTS.scrap);
  assert.equal(bits.at(-1)[6],y);
  assert(sparks.length);
  bits.length=clouds.length=sparks.length=0;
}
const mesh=()=>worldWreckMesh([{polygons:[[[[0,0],[0,8],[9,8],[9,0],[0,0]]]],
  ruin:{down:true,slot:7,stage:3,kind:'building',debris:[{x:5,z:4,hx:1.3,hz:1.1,
    y0:10,y1:11,yaw:.67,color:0x695148}]}}],true);
const a=mesh(),b=mesh();
assert.deepEqual(a.attributes.position.array,b.attributes.position.array);
const q=createQuadBuilder();
heap(q,{x0:0,z0:0,x1:8,z1:8},0x989888,createRng(4));
for(const g of [a,b,q.build()]){
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  assert(g.index.count>100);
}
const dust=mineralDust().image.data;
assert(dust[3]===0&&dust[(64*128+64)*4+3]>120);
const root=new Group(),render=impactPool(root);
const origin=[12,-18,5,.8],shot={origin,burst:true,x:1,y:2,z:3,life:1.9,max:2.2};
render([shot],origin);
const positions=root.children.map(o=>o.position.toArray());
assert(positions.length===52);
render([shot],[50,-10,0,0]);
assert.deepEqual(root.children.map(o=>o.position.toArray()),positions);
render([],origin);
assert(root.children.every(o=>!o.visible));
console.log('PASS: height-relative collapse, secondary dust, materials, repeatable debris, pooled world-space impacts');

import {fallingWalls} from '../src/effects/falling-walls.js';
const falling=fallingWalls(root);
const bounds={x0:11,x1:19,y0:6,y1:11,z0:1,z1:7};
falling.release(24,bounds);falling.update(.01);
assert(falling.mesh.count>0);
const before=falling.mesh.instanceMatrix.array.slice();
falling.update(.43);
assert.notDeepEqual(falling.mesh.instanceMatrix.array,before);
for(let i=0;i<30;i++)falling.release(24,bounds);
falling.update(.2);
assert.equal(falling.mesh.count,72);
assert(falling.mesh.instanceMatrix.array.every(Number.isFinite));
falling.update(2);
assert.equal(falling.mesh.count,0);
console.log('PASS: falling wall rotation, instance cap and retirement');
