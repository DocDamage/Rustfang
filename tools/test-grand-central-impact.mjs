import {readFile} from 'node:fs/promises';
import {nycWorld} from '../src/stages/nyc/world.js';
import {loadNYC} from '../src/stages/nyc/atlas.js';
import {createWorld} from '../src/core/sim.js';
globalThis.fetch=async u=>new Response(await readFile(u));await loadNYC();
const p=nycWorld(),w=createWorld(42,p);
import {stepWorld} from '../src/core/sim.js';
import assert from 'node:assert/strict';
const o=p.coast.filter(a=>a.asset==='Grand Central · north wall')[3].ruin;
const {cx:x,cz:z,minY,cos:c,sin:s}=o.shapes[0],y=minY+3;
const map=new Map([[25,4],[130,-4],[230,0]]);
let contacts=0;w.events.on('debrisContact',()=>contacts++);
for(let i=0;i<360;i++){
 if(map.has(i)){
  const u=map.get(i);
  w.ruin.hurt(x+u*c,y+(u===0?3.5:2.95),z-u*s,2.65,14);
  console.log(i,o.health,o.shapes.length,w.debris.pieces.length);
 }
 stepWorld(w,[]);
 assert(w.debris.pieces.every(({body:b})=>Number.isFinite(b.position.y)));
}
assert(o.health>53&&o.health<54&&contacts>0);
console.log('PASS NYC simulation 360 ticks, contacts',contacts);
