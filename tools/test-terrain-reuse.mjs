import assert from 'node:assert/strict';
import {ribbonIndex} from '../src/stages/crossroads/sound-roads.js';
import {tileRibbons} from '../src/render/world/surface.js';
import {shadeTrees} from '../src/render/world/ground-shade.js';
const roads=Array.from({length:300},(_,i)=>({
  path:[[i*7-900,-400],[i*8-700,0],[i*5-500,750]],width:i%3?8:68,
  sections:[{first:0,width:12,lanes:[3,3,3,3]},{first:1,width:9,lanes:[4,5],flow:-1,offset:.7}]
}));
const plan={roads,soundBase:roads,soundStreetAt:()=>[]};
const indexed={...plan,baseStreetAt:ribbonIndex(roads)};
for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){
  const area={x:i*250,z:j*250,w:250,l:250};
  const ref=tileRibbons(plan,area),data=tileRibbons(indexed,area);
  assert.deepEqual(data.pixels,ref.pixels);
  assert.equal(data.count,ref.count);
  assert.equal(data,tileRibbons(indexed,{...area}));
}
const trees=roads.map(({path})=>({x:path[1][0],z:path[1][1]}));
for(let i=0;i<5;i++){
  const all=[...shadeTrees(trees,-250,-125,250,250)];
  assert.deepEqual(new Set(all),new Set(trees.filter(t=>!t.ruin?.down&&t.x>=-295&&t.x<=45)));
  all[0].ruin={down:true};
}
console.log('PASS exact road data across 77 tiles and live shadow retirement');
