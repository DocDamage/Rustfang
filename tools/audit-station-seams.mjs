import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {Group,Mesh,BoxGeometry} from 'three';
import {loadNYC} from '../src/stages/nyc/atlas.js';
import {nycWorld} from '../src/stages/nyc/world.js';
import {stationBatch} from '../src/render/world/rail-damage.js';
import {parts,damage} from '../src/stages/nyc/station-parts.js';
import {unmatched} from './posed-edges.mjs';

globalThis.fetch=async u=>new Response(await readFile(u));
await loadNYC();
const plan=nycWorld(),stops=[...plan.stations.values(),...plan.commuter.values()];
let batches=0,panels=0,failed=0;
const damaged=process.argv.includes('--damaged');
for(const r of stops){
  for(const h of [...r.decks,...r.mezzanines]){
    const group=new Group();
    if(damaged){
      const p=parts(h).find(o=>o.kind==='slab');
      damage(h,p.x,p.y,p.z,false);
    }
    stationBatch(group,h,(g,x,y,z,yaw,w,height)=>{
      const sign=new Mesh(new BoxGeometry(w,height,.035));
      g.add(sign);panels++;
    });
    for(const mesh of group.children){
      const edges=unmatched(mesh);
      if(edges){
        if(failed<8)console.log('open',r.id,edges);
        failed++;
      }
      mesh.geometry.dispose();mesh.material.dispose();
    }
    batches++;
  }
}
console.log({stops:stops.length,batches,panels,failed,damaged});
assert.equal(failed,0);
assert.equal(stops.length,536);
