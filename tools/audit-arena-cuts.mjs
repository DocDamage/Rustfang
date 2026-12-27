import assert from 'node:assert/strict';
import {Mesh,Vector3} from 'three';
import {PIECES,tidyPiece} from '../src/arena/pieces.js';
import {arenaPlan} from '../src/core/places.js';
import {drawPiece} from '../src/render/arena/draw-piece.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {unmatched} from './posed-edges.mjs';

let tested=0,open=0,unchanged=0;
const skipped=new Set();
for(const [k,{sizes}] of Object.entries(PIECES))for(const choice of [0,2,1]){
  const raw={k,r:27};
  for(const [dim,range] of Object.entries(sizes))raw[dim]=range[choice];
  const p=arenaPlan({name:k,spawn:[0,0,0],pieces:[tidyPiece(raw,250)]});
  for(const part of p.parts){
    const g=drawPiece(part);
    if(!g){skipped.add(k);continue;}
    const m=new Mesh(g),v=new Vector3();
    const start=g.index?.getX(0)??0;
    m.getVertexPosition(start,v);
    clipFractures(m,[{x:v.x,z:v.z,hx:.37,hz:.44,y0:v.y-.42,y1:v.y+.42,yaw:.22}]);
    const missing=unmatched(m);
    if(missing||m.geometry===g)console.log(k,choice,missing,m.geometry===g);
    if(missing)open++;
    if(m.geometry===g)unchanged++;
    tested++;
    g.dispose();m.geometry.dispose();m.material.dispose();
  }
}
console.log({tested,open,unchanged,skipped:[...skipped]});
assert(tested&&!open&&!unchanged);
