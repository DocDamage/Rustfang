import assert from 'node:assert/strict';
import {terrainCells} from '../../src/render/world/stream-cells.js';

let seed=12345;
function random(limit){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return Math.floor(seed/2**32*limit);
}
const point=()=>({x:random(24000)-12000,z:random(24000)-12000});
const areas=Array.from({length:1250},(_,key)=>({
 key,...point(),w:random(1100)+1,l:random(1300)+1
}));
areas.push({key:'boundary',x:-1600,z:-800,w:800,l:800});
const query=terrainCells(areas);
function check(first,second,reach){
 const cameras=second?[first,second]:[first];
 const visible=a=>cameras.some(({x,z})=>Math.hypot(
  Math.max(a.x-x,0,x-a.x-a.w),Math.max(a.z-z,0,z-a.z-a.l))<reach);
 const found=[...query(first,second,reach)];
 assert.equal(found.length,new Set(found).size);
 assert.deepEqual(new Set(found.filter(visible)),new Set(areas.filter(visible)));
}
check({x:-800,z:0},null,1);
check({x:800,z:0},{x:-1600,z:-800},800);
for(let i=0;i<1000;i++)check(point(),i%2?point():null,[235,350,440,490,900][i%5]);
console.log('PASS 1002 terrain visibility comparisons with one or two cameras');
