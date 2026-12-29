import './sculpt/preload.mjs';
import assert from 'node:assert/strict';
import {sculptOf} from '../src/drivers/sculpts.js';
import {ALL_IDS} from '../src/config/fighters.js';

const totals={},counts=[];
for(const id of ALL_IDS)for(const alt of [false,true]){
  const model=sculptOf({id,alt});
  let samples=0;
  for(const part of Object.values(model)){
    const {finishKind,position,opticalDepth}=part.attributes;
    assert.equal(opticalDepth.count,position.count);
    for(let i=0;i<position.count;i++){
      const kind=finishKind.getX(i),v=opticalDepth.getX(i);
      assert(v>0&&v<=255);
      if(![1,2,9,13].includes(kind)){
        assert.equal(v,255);
        continue;
      }
      const a=totals[kind]??=[0,0,0];
      a[v<96?0:v<255?1:2]++;
      if(v<255)samples++;
    }
  }
  counts.push(samples);
}
console.log('Skin vertices (<24mm, 24-63.5mm, opaque)',totals);
console.log('Figures with thin areas',counts.filter(n=>n>0).length,'of',counts.length);
assert(counts.every(n=>n>0));
assert(totals[2][0]>500&&totals[13][0]>10);
assert(totals[1][2]>totals[1][0]);

// Opposite faces 12 mm apart must read 48 quarter-mm steps even across the face diagonals.
const {BoxGeometry}=await import('three');
const {skinDepth}=await import('../src/drivers/tissue.js');
const plate=new BoxGeometry(.1,.1,.012,2,2,1);
skinDepth(plate,new Uint8Array(plate.attributes.position.count).fill(2));
for(let i=0;i<plate.attributes.position.count;i++){
  assert.equal(plate.attributes.opticalDepth.getX(i),Math.abs(plate.attributes.normal.getZ(i))===1?48:255);
}
