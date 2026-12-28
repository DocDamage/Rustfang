// Verify the western survey can be loaded without missing tiles or duplicate ownership.
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {loadSound,soundPhoto} from '../src/stages/crossroads/sound.js';
global.fetch=async url=>new Response(await readFile(url));
const data=await loadSound();
const root=new URL('../assets/stages/elm-city/',import.meta.url);
assert.equal(data.land.size,52);
for(const [key,{i,j,h}] of data.land){
 const {file}=soundPhoto(data,i*5000+1,j*5000+1,250,250)??{};
 if(file)assert((await stat(new URL(file,root))).size>0);
 const east=data.land.get(key+100),south=data.land.get(key+1);
 for(let n=0;n<626;n++){
  if(east)assert(Math.abs(east.h[626*n]-h[626*n+625])<=1);
  if(south)assert(Math.abs(south.h[n]-h[625*626+n])<=1);
 }
}
const tile=(x,z)=>data.land.get(Math.floor(x/5000)*100+Math.floor(z/5000));
const west=data.roads.slice(9328);
assert.equal(west.length,8256);
for(const r of west)for(const [x,z]of r.path)assert(tile(x,z),r.name);
const ends=roads=>new Set(roads.flatMap(r=>[r.path[0].join(','),r.path.at(-1).join(',')]));
const old=ends(data.roads.slice(0,9328));
assert.equal([...ends(west)].filter(k=>old.has(k)).length,28);
for(const {v,at,x,z}of data.index.entries.slice(data.westStart)){
 assert(tile(x,z));
 assert.notEqual(v.getUint32(at,true),296424,'Taylor Avenue solid duplicate');
}
assert.equal(Object.keys(data.roofs).length,13759);
assert.equal(data.westCanopy.length,61787*5);
console.log('PASS western atlas, street endpoints, terrain seams, roof and canopy counts');
