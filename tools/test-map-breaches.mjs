// Each map runs in a process of its own, so a full city can be reclaimed. Without a name all of them are checked.
// Run: node tools/test-map-breaches.mjs [elm|nyc|rio]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadNYC} from '../src/stages/nyc/atlas.js';
import {nycWorld} from '../src/stages/nyc/world.js';
import {loadRio} from '../src/stages/rio/atlas.js';
import {rioWorld} from '../src/stages/rio/world.js';
import {loadElmWorld,elmWorld} from '../src/stages/elm-city/world-data.js';
import {createWorld} from '../src/core/sim.js';
import {worldWreckMesh} from '../src/render/world/world-wreck.js';
import {buildingMesh} from '../src/render/world/architecture.js';
import {cityMesh} from '../src/render/world/nyc.js';
import {Group} from 'three';
if(!process.argv[2]){
  for(const map of ['elm','nyc','rio']){
    const args=[...process.execArgv,fileURLToPath(import.meta.url),map];
    const {status}=spawnSync(process.execPath,args,{stdio:'inherit'});
    assert.equal(status,0,map);
  }
  process.exit();
}
global.fetch=async url=>new Response(fs.readFileSync(url));
const name=process.argv[2], [load,build]=({elm:[loadElmWorld,elmWorld],nyc:[loadNYC,
  nycWorld],rio:[loadRio,rioWorld]})[name];
await load();
const p=build(),world=createWorld(21,p),api=world.ruin,checked=[];
for(let j=0;j<1000&&checked.length<30;j++){
  const s=p.blocks&&name!=='elm'?p.blocks.get(j):p.structures[j];
  if(!s?.ruin||s.ruin.down||s.room||s.stores||s.community||s.shapes.length!==1||!s.polygons)continue;
  const ring=s.polygons[0][0];
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[X,Z]=ring[i];
    if(Math.hypot(X-x,Z-z)<8)continue;
    api.hurt((x+X)/2,s.base+1.2,(z+Z)/2,2,16,null);
    if(!s.shell)break;
    world.time+=.5;api.tick();
    assert(!s.ruin.down);
    assert(s.walls[i-1].cut);
    for(const a of s.shapes){
      assert.equal(p.colliders.list[a.index],a);
      assert.equal(api.byShape.get(a),s.ruin);
    }
    const g=new Group();
    if(name==='nyc')cityMesh(g,[s],true);
    const meshes=[name==='nyc'?g.children[0].geometry:buildingMesh([s]),worldWreckMesh([s],true)];
    for(const m of meshes){
      assert(m.attributes.position.count>0);
      for(const a of Object.values(m.attributes))assert(a.array.every(Number.isFinite));
      m.dispose();
    }
    checked.push(s);
    break;
  }
}
assert.equal(checked.length,30);
if(p.blocks&&name!=='elm'){
  p.blocks.trim(true);
  for(const s of checked)assert.equal(p.blocks.get(s.id-20000000),s);
}
console.log('PASS',name,checked.length,'live footprint breaches, colliders and mesh attributes',
  checked.map(s=>s.id).join(','));
