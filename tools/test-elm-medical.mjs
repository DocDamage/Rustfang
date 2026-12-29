import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { openGround } from '../src/stages/world/plan.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { driveBothWays } from './elm-driving.mjs';

const layer=new URL('../assets/stages/elm-city/hospital-streets.json.gz',import.meta.url);
assert.equal(createHash('sha256').update(await readFile(layer)).digest('hex'),
  '836de13598fd7843b94c0fec3afd05a41205635ded75468aee38d3986aea2313');
const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
try{await loadElmWorld();}finally{globalThis.fetch=original;}
const plan=elmWorld(),both=driveBothWays(plan),{medical}=plan.geo;
assert.equal(medical.length,362);
const york=plan.structures.find(s=>s.yaleYork);
assert.equal(york.yaleYork.doors.length,7);
assert.equal(plan.raphael.sites.length,4);
assert.equal(plan.yaleSatellites.length,4);
assert.equal(plan.clinics.length,5);
const group=[york,...plan.raphael.sites,...plan.yaleSatellites,...plan.clinics];
for(const detail of [true,false]){
  const m=buildingMesh(group,detail);
  for(const a of Object.values(m.attributes))assert(a.array.every(Number.isFinite));
  console.log(detail?'Near':'Far',m.index.count/3,'triangles for',group.length,'medical structures');
  m.dispose();
}
const streets=['York Street','Sargent Drive','Howard Avenue','Temple Street','Lock Street','Chapel Street',
  'Park Street','Congress Avenue','Orchard Street','Sherman Avenue','George Street','Cedar Street',
  'Davenport Avenue','Liberty Street','West Campus Drive','Long Wharf Drive','Dwight Street','Vernon Street',
  'Church Street South','South Frontage Road','North Frontage Road','Washington Avenue','Gilbert Street'];
const arrivals=[363823607,1147799195,181103280,183460739,1234834739,1234834740,249132352,249132353,413113592,
  403771032,913762189,249130444,1144287174,1144287175,1144287176,1144287177,1144287178,1234860003,
  1234860004,1234860005,1236513830,1236513831];
const named=medical.filter(([,t])=>streets.includes(t.name)).map(([id])=>id);
assert.equal(named.length,98);
let length=0;
for(const id of [...named,...arrivals]){
  const way=plan.corridors.roads.find(r=>r.id===id);
  assert(way,'Missing way '+id);
  try{length+=2*both(way.g);}
  catch(e){throw Error('Way '+id+' '+e.message);}
}
console.log(named.length,'street sections,',arrivals.length,'access roads,',length.toFixed(2),'m including returns');
// Highway, town and campus districts are listed after the last region that takes part in the random start.
const last=[...plan.regionalStarts.keys()].at(-1),count=plan.districts.findIndex(d=>d.name===last)+1;
for(const name of ['Yale New Haven Hospital','Saint Raphael Campus','Yale Psychiatric Hospital',
  'Temple Medical Center','One Long Wharf','Sargent Drive Primary Care',
  'Yale Health Center','Yale Physicians Building']){
  const i=plan.districts.findIndex(d=>d.name===name);
  assert(i>=0,name);
  const starts=plan.plan.startDistricts.at(i-count);
  assert.equal(starts.length,6);
  for(const [j,[x,z,yaw]] of starts.entries()){
    assert(openGround(plan,x,z,2.5)&&Number.isFinite(yaw),name);
    assert(starts.slice(0,j).every(([a,b])=>Math.hypot(x-a,z-b)>8),name+' starts overlap');
  }
}
