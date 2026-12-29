// Sample up to 45 previously untested footprints near each start. This is not a city-wide census.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {destinations} from '../src/stages/tokyo/destinations.js';
import {createWorld} from '../src/core/sim.js';
import {inPolygon} from '../src/physics/prisms.js';
global.fetch=async url=>new Response(readFileSync(url));
const seen=new Set(),types={};
let posts=0,tenants=0,shops=0,compact=0,count=0,missing=0,floors=0,items=0,short=0,empty=0;
for(const [name] of destinations){
  const p=await tokyoWorld(name).prepare(),w=createWorld(721,p);
  const near=o=>Math.hypot(o.shapes[0].cx-p.spawn.x,o.shapes[0].cz-p.spawn.z);
  const objects=w.ruin.owners.map(o=>o.object).filter(o=>o.rings&&!o.observation&&
    !seen.has(p.region+o.id)).sort((a,b)=>near(a)-near(b)).slice(0,45);
  for(const o of objects){
    seen.add(p.region+o.id);count++;
    if(!p.tokyo.activate(o)){
      if(o.room){assert(o.room.stock.length);shops++;continue;}
      missing++;
      if(o.roof-o.high-.055<1.7)short++;
      continue;
    }
    const {lift,levels}=o.storeys;
    assert(inPolygon(o.rings,lift.x,lift.z));
    if(o.storeys.core){
      assert(o.storeys.compact&&levels.length===1);
      assert(levels[0].items.some(item=>item.model==='reinforcement'&&item.ruin));
      posts++;continue;
    }
    if(o.survey?.tenants)tenants++;
    if(o.storeys.compact)compact++;
    types[o.use]=(types[o.use]||0)+1;
    for(const l of levels){
      floors++;
      if(!l.items.some(x=>x.model))empty++;
      for(const item of l.items){
        if(!item.model)continue;items++;
        assert(item.ruin&&!item.ruin.down);
      }
    }
  }
}
assert.equal(empty,0);
assert.equal(missing,0);assert(posts>0&&tenants>0);
assert(compact>0&&Object.keys(types).length===10);
console.log({count,posts,tenants,compact,shops,missing,short,floors,items,empty,types});
