// Native runtime test of the architectural pass. Optional --mesh exports actual render geometry for offline inspection.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync,writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { setElmData,elmWorld } from '../src/stages/elm-city/world-data.js';
import { indexPhotoRoofs,photoRoofGeometry } from '../src/render/world/orthophoto.js';
import { isCenterFront } from '../src/render/world/center-church.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { bridgeMesh } from '../src/render/world/bridge-works.js';
import { mappedMarkMesh,treeMesh } from '../src/render/world/dressing.js';
import { terrainTile } from '../src/render/world/terrain.js';
import { roofHeight } from '../src/physics/roof-profile.js';
import { groundAt,castSegment } from '../src/physics/queries.js';
const dir=new URL('../assets/stages/elm-city/',import.meta.url),read=name=>readFileSync(new URL(name,dir));
const json=name=>JSON.parse(read(name));
const gz=(file,hash)=>{
  const raw=read(file);assert.equal(createHash('sha256').update(raw).digest('hex'),hash);return gunzipSync(raw);
};
const m=json('manifest.json'),c=json('cover-manifest.json'),a=json('architecture-manifest.json');
setElmData({manifest:m,coverManifest:c,
  tiles:m.tiles.map(meta=>({meta,tile:JSON.parse(gz(meta.file,meta.sha256))})),
  cover:c.tiles.map(meta=>({meta,bytes:gz(meta.file,meta.sha256)})),
  dsm:gz(c.surfaceFile,c.surfaceSHA256),osm:JSON.parse(gz(m.osm.file,m.osm.sha256)),
  canopy:JSON.parse(gz(c.canopy.file,c.canopy.sha256)),bridgeProfiles:json('bridge-profiles.json'),
  architecture:JSON.parse(gz(a.file,a.sha256))});
const p=elmWorld(),set=p.colliders;
const ortho=json('ortho-manifest.json');
assert.equal(ortho.tiles.length,c.tiles.length);
assert.deepEqual(ortho.boundsEN,c.boundsEN);
const areas=ortho.tiles.map(t=>{
  const match=c.tiles.find(m=>m.x===t.x&&m.z===t.z);
  assert.ok(match);assert.equal(t.width,match.width);assert.equal(t.height,match.height);
  assert.equal(t.pixelWidth,t.width*2);assert.equal(t.pixelHeight,t.height*2);
  assert.equal(createHash('sha256').update(read(t.file)).digest('hex'),t.sha256);
  assert.deepEqual(t.boundsEN,[287600+t.x*800,207900-t.z*800-t.height,
    287600+t.x*800+t.width,207900-t.z*800]);
  return {key:'t'+t.x+','+t.z,x:-3400+t.x*800,z:-2700+t.z*800,w:t.width,l:t.height,photo:t};
});
assert.equal(areas.reduce((sum,a)=>sum+a.w*a.l,0),6800*5400);
indexPhotoRoofs(areas,p.structures);
let photoTriangles=0;
for(const area of areas){
  const g=photoRoofGeometry(area),uv=g.attributes.uv.array;
  assert.ok(uv.every(n=>Number.isFinite(n)&&n>=-1e-6&&n<=1+1e-6));
  assert.ok(g.attributes.position.array.every(Number.isFinite));
  photoTriangles+=g.attributes.position.count/3;g.dispose();
}
assert.ok(photoTriangles>30000);
const center=p.structures.find(s=>s.id===1216457),ring=center.polygons[0][0];
assert.equal(ring.slice(1).filter((b,i)=>isCenterFront(center,ring[i],b)).length,1);
console.log('Orthophoto',areas.length,'tiles;',photoTriangles,'clipped roof triangles');
const named=p.structures.filter(s=>s.arch?.name);
const roofs=p.structures.flatMap(s=>s.shapes).filter(s=>s.roofProfile);
assert.ok(named.length>=350);
assert.ok(roofs.length>100);
for(const s of roofs.slice(0,50)){
  const y=roofHeight(s.roofProfile,s.cx,s.cz);
  assert.ok(Number.isFinite(y)&&y>=s.minY&&y<=s.maxY);
}
const church=p.structures.find(s=>s.church);
assert.ok(church?.church.entry);
assert.equal(church.church.furnishings.filter(f=>f.kind==='pew-seat').length,60);
const churchEntry=church.church.entry,cy=church.church.floor+1.5,ang=church.church.frame.angle;
const dx=Math.cos(ang)*1.6,dz=Math.sin(ang)*1.6;
assert.ok(castSegment(set,churchEntry[0]+dx,cy,churchEntry[1]+dz,
  churchEntry[0]-dx,cy,churchEntry[1]-dz)>=1,'United Church central entry unobstructed');
const hall=p.structures.find(s=>s.hall);
assert.ok(hall);assert.ok(hall.hall.furniture.length>=1);
const e=hall.hall.entry,y=hall.hall.floor+2,axis=hall.hall.frame.yaw;
const ex=Math.sin(axis)*2,ez=Math.cos(axis)*2;
assert.equal(castSegment(set,e.x+ex,y,e.z+ez,e.x-ex,y,e.z-ez),1,'plaza entrance unobstructed');
assert.ok(castSegment(set,e.x,y,e.z,e.x,y+2,e.z)<1,'mezzanine overhang above the lobby');
const geoOk=g=>{assert.ok(g.attributes.position.count>0);assert.ok(g.attributes.position.array.every(Number.isFinite));
  assert.ok(g.attributes.normal.array.every(Number.isFinite));return g;};
for(const b of p.bridgeWorks)geoOk(bridgeMesh(b));
geoOk(mappedMarkMesh(p.streetMarks,set.land));
geoOk(buildingMesh(p.structures.filter(s=>s.crown||s.hall||s.church||s.arch?.name==='Harkness Tower'),true));
for(const roof of roofs.slice(0,12)){
  const pnt=roof.rings[0][0],result=groundAt(set,pnt[0],pnt[1],1000,0,0,{});
  assert.ok(Number.isFinite(result.y));
}
console.log('Elm architecture:',named.length,'named volumes;',roofs.length,'sloped collision roofs;',
  p.streetMarks.length,'markings;',p.bridgeWorks.length,'bridges;',
  p.structures.filter(s=>s.crown).length,'tower tiers');
if(process.argv.includes('--mesh')){
  const x=-1040,z=80,r=160;
  const nearby=s=>Math.hypot(s.shapes[0].cx-x,s.shapes[0].cz-z)<r;
  const selected=p.structures.filter(nearby);
  const encode=(g,photo=null)=>({
    v:Array.from(g.attributes.position.array),c:g.attributes.color?Array.from(g.attributes.color.array):[],
    i:g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i),
    ...(photo?{photo,uv:Array.from(g.attributes.uv.array)}:{})});
  const geos=[encode(buildingMesh(selected,true)),
    encode(treeMesh(p.trees.filter(t=>Math.hypot(t.x-x,t.z-z)<r)))];
  const selectedAreas=areas.filter(a=>a.x<x+r&&a.x+a.w>x-r&&a.z<z+r&&a.z+a.l>z-r);
  indexPhotoRoofs(selectedAreas,selected);
  for(const area of selectedAreas){
    const x0=Math.max(x-r,area.x),x1=Math.min(x+r,area.x+area.w);
    const z0=Math.max(z-r,area.z),z1=Math.min(z+r,area.z+area.l);
    const mesh=terrainTile(p,{x:x0,z:z0,w:x1-x0,l:z1-z0},2);
    const pos=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-area.x)/area.w,(pos.getZ(i)-area.z)/area.l);
    geos.push(encode(mesh.geometry,area.photo.file),encode(photoRoofGeometry(area),area.photo.file));
  }
  writeFileSync(process.argv.at(-1),JSON.stringify(geos));
}
