// Full 60 Hz physics runs, without teleporting the vehicle between OSM ways.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { driveBothWays } from './elm-driving.mjs';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { spanMesh } from '../src/render/world/south-spans.js';
import { queryArea,covers,surfaceY } from '../src/physics/colliders.js';

const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
const world=elmWorld(),{geo,corridors,colliders}=world,{land}=colliders;
const known=new Set(geo.tiles.flatMap(({tile})=>tile.buildings.map(b=>b[0])));
const checks=[];
for(const section of [geo.east,geo.heights]){
  const m=section.manifest;
  for(const meta of [m.ct,m.ground,m.network,...m.photos].filter(Boolean)){
    const bytes=await readFile(new URL('../assets/stages/elm-city/'+meta.file,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),meta.sha256,meta.file);
    checks.push(meta.file);
  }
  for(const [key] of section.buildings){
    assert(!known.has(key),'Duplicated footprint ID '+key);
    known.add(key);
  }
}
assert.equal(checks.length,49);
const seam=(x,z,u,v)=>{
  const y=land.sourceHeight(x,z),next=land.sourceHeight(x+u,z+v);
  assert(Math.abs(y-next)<.001,'Terrain seam at '+[x,z]);
  assert(Number.isInteger(land.coverAt(x+u,z+v)));
};
for(let z=-2699;z<2700;z+=4)seam(3400,z,.00001,0);
for(let z=2701;z<5100;z+=4)seam(-1000,z,.00001,0);
for(let x=-999;x<3400;x+=4)seam(x,2700,0,.00001);
const spans=corridors.spans.filter(s=>s.east);
assert.equal(spans.length,6);
for(const s of spans){
  for(const detail of [true,false]){
    const mesh=spanMesh(s,detail);
    for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
    mesh.dispose();
  }
  if(s.circle)continue;
  for(let t=.55;t<s.l;t+=.71){
    const [x,y,z]=s.at(t,0),near=[];
    queryArea(colliders,x-1,z-1,x+1,z+1,near);
    const deck=near.find(k=>covers(k,x,z,0)&&Math.abs(surfaceY(k,x,z)-y)<.01);
    assert(deck,'Missing deck at '+[x,y,z]);
  }
  if(s.id===366057896||s.id===101975174||s.ferry){
    const [x,y,z]=s.at(s.l*.5,0);
    assert(y-land.heightAt(x,z)>5.5,'No underpass at '+s.id);
  }
}
const roads=new Map(corridors.roads.map(r=>[r.id,r]));
const both=driveBothWays(world);
const path=ids=>{
  const out=[];
  for(const item of ids){
    const [id,start,end]=Array.isArray(item)?item:[item];
    const g=roads.get(Math.abs(id)).g.slice(start,end);
    if(id<0)g.reverse();
    if(out.length)assert.deepEqual(out.at(-1),g.shift(),'Disconnected way '+id);
    out.push(...g);
  }
  return out;
};
const routes=[
  ['Townsend',[93827377,-101975213,-101975174,657760095,1415386351,328977796,657760065,
    295951627,657760058,657760060],4410],
  ['Woodward',[-101975234,-792349132,-366057896,-101975183,-1013412369,-329142495,-329142492,-292627042,
    292627047,[292627049,7,15],292627046,-292627055,292627056,-770975110,770975112,-770975111,
    -770975114,-17208969],3160],
  ['Ferry & East Ferry',[-175430893,-1355336868,-175430892,-17218366,-1196916613,-1196916614,
    -1428973689,-39275658,658342171,866800700,866800698,39275665,866800699,-658342170,-1382715237,
    1382715927,658267240,1383921897,45260801,17218369,1226611597,45260809,1226611598,657760068,364443906],2353],
  ['Frontage',[25601963,101975167,101975221,42240219,17221522],542],
  ['Annex merge',[365618293,101975159,[101975167,1],101975221],129],
  ['Lighthouse',[173545170,294361906,294361908,976066092],962],
  ['East Grand',[17225072,1384298530,45260794,658267227,173222807,871792634],956],
  ['Quinnipiac',[[295951645,9,17],364443910,-1457668141,-45053978,-17225553],780],
  ['Forbes',[39494906,39418291,39418292,39291097,175155501,659169093,365618294],1675],
];
let total=0;
for(const [name,ids,min] of routes){
  const length=both(path(ids));
  console.log(name,length.toFixed(2),'m each way');
  assert(length>min);
  total+=2*length;
}
const main=t=>['Townsend Avenue','Woodward Avenue'].includes(t.name);
const axes=new Set(geo.east.roads.filter(([,t])=>main(t)).flatMap(([,t,g])=>g.map(String)));
const names=new Set();
let count=0;
for(const [id,t,g] of geo.east.roads){
  assert(roads.has(id),'Missing way '+id);
  if(!g.some(p=>axes.has(String(p))))continue;
  if(t.name&&!main(t))names.add(t.name);
  // Out-and-back tests on every side street and on all alternate one-way slip lanes.
  if(main(t)&&!t.oneway)continue;
  total+=2*both(g);
  count++;
}
assert(names.size>30);
assert(corridors.junctions.some(j=>j.main==='Woodward Avenue'&&j.side==='Tuttle Street'&&j.poles.length===2));
console.log(count,'connecting ways tested,',names.size,'cross streets,',total.toFixed(2),'m driven');
