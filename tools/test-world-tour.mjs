// Source verification plus real simulation and render-geometry checks on all three continuous maps.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { setElmData, elmWorld } from '../src/stages/elm-city/world-data.js';
import { timberWorld } from '../src/stages/world/timber-world.js';
import { gildedWorld } from '../src/stages/world/gilded-world.js';
import { createWorld, addFighter, stepWorld } from '../src/core/sim.js';
import { startBout,rivalsOf } from '../src/core/line-up.js';
import { createCrew } from '../src/ai/crew.js';
import { createCommand } from '../src/core/input/actions.js';
import { wideStreets,widePath } from '../src/ai/wide-route.js';
import { buildingMesh } from '../src/render/world/architecture.js';
import { terrainTile } from '../src/render/world/terrain.js';
import { treeMesh } from '../src/render/world/dressing.js';
import { palmGeometry } from '../src/render/world/palm-shape.js';
const dir=new URL('../assets/stages/elm-city/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir));
const manifest=JSON.parse(read('manifest.json')),coverManifest=JSON.parse(read('cover-manifest.json'));
const checked=(file,hash)=>{
  const bytes=read(file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),hash,file);
  return gunzipSync(bytes);
};
const tiles=manifest.tiles.map(meta=>({meta,tile:JSON.parse(checked(meta.file,meta.sha256))}));
const cover=coverManifest.tiles.map(meta=>({meta,bytes:checked(meta.file,meta.sha256)}));
const dsm=checked(coverManifest.surfaceFile,coverManifest.surfaceSHA256);
const osm=JSON.parse(checked(manifest.osm.file,manifest.osm.sha256));
assert.equal(cover.reduce((n,c)=>n+c.bytes.length,0),6800*5400);
assert.equal(dsm.length,1700*1350*2);
const canopy=JSON.parse(checked(coverManifest.canopy.file,coverManifest.canopy.sha256));
assert.equal(canopy.length,coverManifest.canopy.count);
const bridgeProfiles=JSON.parse(read('bridge-profiles.json'));
const archManifest=JSON.parse(read('architecture-manifest.json'));
const architecture=JSON.parse(checked(archManifest.file,archManifest.sha256));
assert.equal(architecture.length,17721);
setElmData({manifest,coverManifest,tiles,cover,dsm,osm,canopy,bridgeProfiles,architecture});
for(const factory of [elmWorld,timberWorld,gildedWorld]){
  const p=factory(),world=createWorld(81,p);
  assert.ok(p.plan.startDistricts.length>=7);
  assert.ok(p.colliders.list.length>100);
  addFighter(world,'hellblock');
  startBout(world,p,rivalsOf('hellblock'),1);
  const crew=createCrew(world,world.fighters.slice(1),1);
  const commands=[createCommand(),...crew.commands];
  for(let i=0;i<420;i++){crew.think();stepWorld(world,commands);}
  for(const {body} of world.fighters)assert.ok([body.x,body.y,body.z].every(Number.isFinite));
  if(p.geo)for(const bridge of bridgeProfiles){
    const land=p.colliders.land,axis=bridge.b.map((v,i)=>v-bridge.a[i]),length=Math.hypot(...axis);
    let last=null;
    for(let i=2;i<length-2;i+=2){
      const [x,z]=bridge.a.map((v,j)=>v+axis[j]*i/length),y=land.heightAt(x,z);
      assert.ok(y>land.waterAt(x,z),bridge.name+' deck above water');
      if(last!==null)assert.ok(Math.abs(y-last)<1.5,bridge.name+' driveable deck grade');
      last=y;
    }
  }
  const [a,b]=p.plan.stageStarts??p.plan.starts;
  const path=widePath(wideStreets(p.colliders),a[0],a[1],b[0],b[1]);
  assert.ok(path.length>1,p.name+' route');
  const area={x:p.spawn.x-40,z:p.spawn.z-40,w:80,l:80};
  const tile=terrainTile(p,area);
  assert.ok(tile.geometry.attributes.position.count>100);
  tile.geometry.dispose();tile.material.dispose();
  if(p.structures.length){
    const geometry=buildingMesh(p.structures.slice(0,30),true);
    assert.ok(geometry.attributes.position.count>100);
    assert.ok(geometry.attributes.position.array.every(Number.isFinite));geometry.dispose();
  }
  if(p.trees.length){
    const trees=p.trees.slice(0,50),palms=trees.filter(t=>t.kind==='palm');
    const geometry=palms.length?palmGeometry(palms,2):treeMesh(trees);
    assert.ok(geometry.attributes.position.count>100);
    assert.ok(geometry.attributes.position.array.every(Number.isFinite));geometry.dispose();
  }
  console.log(p.name,p.districts.length+' districts',p.colliders.list.length+' colliders',
    path.length+' route cells',world.tick+' simulation ticks');
}
