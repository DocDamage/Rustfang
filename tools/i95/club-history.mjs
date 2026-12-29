// Exercise the real room meshes in Node. The browser suite checks the painted pixels.
import assert from 'node:assert/strict';
import {venues} from '../../src/stages/crossroads/venues.js';
import {nyClubs} from '../../src/stages/crossroads/ny-clubs.js';
import {nyLayout} from '../../src/stages/crossroads/ny-rooms.js';
import {clubLayout} from '../../src/stages/crossroads/club-layout.js';
import {clubView} from '../../src/render/world/club-view.js';
import {stories} from '../../src/render/world/club-stories.js';
import {regulars} from '../../src/render/world/club-cast.js';
import {clipFractures} from '../../src/render/world/fracture-clip.js';
import {loadVegas} from '../../src/stages/vegas/map.js';
import {vegasWorld} from '../../src/stages/world/vegas.js';

await loadVegas();
const vegas=vegasWorld('Vegas • Red Light District').night.rooms.filter(r=>!r.shop);
const canvas=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
globalThis.Path2D=class {};
const east=venues.concat(nyClubs).map(club=>({
 club:{...club,c:1,s:0},x:0,y:0,z:0,angle:0,layout:(club.ny?nyLayout:clubLayout)(club,()=>{})
}));
const printed=new Set(),all=east.concat(vegas);
assert.equal(all.length,30);
let levels=0,actors=0;
const guests=new Set(),hosts=new Set();
for(const a of all){
 const story=stories.get(a.club.title);
 assert(story,a.club.title);
 for(const bill of story.shows){
  assert(!printed.has(bill),bill);
  printed.add(bill);
 }
 const root=clubView(a),rebuilt=clubView(a),sheets=[],other=[];
 function inspect(list,m){
  if(m.name==='House archive')list.push(m);
  if(m.isInstancedMesh)assert(m.instanceMatrix.array.every(Number.isFinite),a.club.title);
 }
 root.traverse(m=>inspect(sheets,m));rebuilt.traverse(m=>inspect(other,m));
 assert.equal(sheets.length,a.layout.floors?.length??1);
 levels+=sheets.length;
 for(const [i,m] of sheets.entries()){
  const {position,uv}=m.geometry.attributes;
  assert(position.array.every(Number.isFinite));
  assert(uv.array.every(n=>n>=0&&n<=1));
  assert.deepEqual(position.array,other[i].geometry.attributes.position.array);
 }
 const list=regulars(a);
 for(const actor of list){
  if(actor.guest!=null)guests.add(actor.who);
  if(actor.name==='Bartender')hosts.add(actor.who);
 }
 if(a.camera)continue;
 assert.deepEqual(list,regulars(a));
 assert(list.some(r=>r.name==='Bartender'));
 assert(list.some(r=>r.name==='Stage Dancer'||r.name==='Lounge Singer'));
 for(const r of list){
  assert([r.x,r.y,r.z,r.phase,r.yaw,r.who].every(Number.isFinite));
  assert(Math.abs(r.x)<=a.club.W&&Math.abs(r.z)<=a.club.D+1.2);
 }
 actors+=list.length;
 // A strike through the archive must cut the artwork too, retaining its UVs.
 const sheet=sheets[0],before=sheet.geometry;
 const p=before.attributes.position;
 clipFractures(root,[{x:p.getX(0),z:p.getZ(0),hx:.6,hz:.52,y0:p.getY(0)-.37,y1:p.getY(0)+.55}]);
 assert.notEqual(sheet.geometry,before);
 assert(sheet.geometry.attributes.uv.array.every(Number.isFinite));
}
assert.equal(guests.size,60);
assert.equal(hosts.size,30);
assert.equal(new Set([...guests,...hosts]).size,90);
assert.equal(printed.size,90);
console.log('Passed',all.length,'venues,',levels,'floors,',printed.size,'unique bills,',
  actors,'east coast actor placements and',east.length,'archive cuts');
