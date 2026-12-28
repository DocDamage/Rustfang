import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {tileX,tileZ,whTile} from '../src/stages/elm-city/westhaven.js';
globalThis.fetch=async u=>new Response(await readFile(u));await loadElmWorld();
const p=elmWorld(),land=p.colliders.land;
let worst=0,count=0;
for(const t of p.geo.wh.tiles.values()){
  const {meta:m}=t,x=tileX(m),z=tileZ(m),X=x+m.width,Z=z+m.height;
  for(let d=0;d<Math.min(m.width,m.height);d+=25){
    for(const [a,b,u,v] of [[X,z+d,-.01,0],[x+d,Z,0,-.01]]){
      if(whTile(p.geo.wh,a,b))continue;
      const jump=Math.abs(land.sourceHeight(a,b)-land.sourceHeight(a+u,b+v));
      assert(jump<1.5,'outer tile discontinuity '+[a,b,jump]);worst=Math.max(worst,jump);count++;
    }
  }
}
console.log(count,'outer edge samples; maximum discontinuity',worst.toFixed(3),'m');
