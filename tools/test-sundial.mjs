// Check the four south recreation surfaces against loaded OSM rings, terrain and the static collision set.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { elmWorld,loadElmWorld } from '../src/stages/elm-city/world-data.js';
import { inRing } from '../src/physics/prisms.js';
import { sundialMesh } from '../src/render/world/sundial.js';
import { localPoint } from '../src/stages/elm-city/sundial.js';

const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
const plan=elmWorld(),site=plan.sundial;
const {pad,arcs,toddler,play,towers,surfaces:[rim,small,big,sand],riders,swings}=site;
assert.equal(rim,plan.edgewood.byId(1058420693));
assert(inRing(rim,pad.x,pad.z));
assert.equal(arcs.filter(piece=>piece.h>1).length,3);
assert.equal(sand,plan.edgewood.byId(1058420708));
assert.equal(small,plan.edgewood.byId(1058420606));
assert.equal(big,plan.edgewood.byId(344394982));
for(const [u] of towers)assert(inRing(big,...localPoint(play,u,0)));
for(const s of [toddler,...riders,swings[1]])assert(inRing(small,s.x,s.z));
assert(inRing(big,swings[0].x,swings[0].z));
const blocks=plan.colliders.list.filter(s=>s.group===1058420693);
assert(blocks.some(s=>s.rings?.[0]===rim&&s.maxY===pad.y));
assert(!plan.trees.some(({x,z})=>site.surfaces.some(ring=>inRing(ring,x,z))));
let count=0;
for(const detail of [false,true]){
  const geo=sundialMesh(site,detail);
  for(const key of ['position','normal','color','uv'])assert(geo.attributes[key].array.every(Number.isFinite));
  assert(geo.attributes.position.count>count);
  count=geo.attributes.position.count;
  geo.dispose();
}
console.log('Edgewood sundial, play yards and sandpit',count,'vertices',blocks.length,'colliders');
