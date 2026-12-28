import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {destinations} from '../src/stages/tokyo/destinations.js';
import {readPage} from '../src/stages/tokyo/pages.js';
import {worldNames} from '../src/stages/world/registry.js';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {createCommand,ACT} from '../src/core/input/actions.js';
import {groundAt,spawnHeight} from '../src/physics/queries.js';
import {bottomAt} from '../src/physics/land.js';
const root=new URL('../assets/stages/tokyo/extension/',import.meta.url);
global.fetch=async url=>new Response(readFileSync(url));
const catalog=JSON.parse(readFileSync(new URL('index.json',root)));
let pages=0,buildings=0;
for(const [region,{pages:entries,records}] of Object.entries(catalog)){
  let count=0,roads=0,decks=0;
  const packs=new Map();
  for(const [key,[index,off,len]] of Object.entries(entries)){
    if(!packs.has(index))packs.set(index,readFileSync(new URL(region+'-'+index+'.bin',root)));
    const page=readPage(key,gunzipSync(packs.get(index).subarray(off,off+len)));
    for(let x=0;x<8;x++)for(let z=0;z<8;z++){
      const c=page.decode(x,z);
      for(const o of c.objects){
        if(o.rings)count++;
        if(o.a)decks++;
      }
      roads+=c.roads.length;
    }
    pages++;
  }
  assert.deepEqual([count,roads,decks],[records.b??0,records.r??0,records.d??0]);
  buildings+=count;
}
console.log('Decoded',pages,'pages and',buildings,'buildings');
for(const [name,x,z,region,mode] of destinations.slice(28)){
  assert(worldNames().includes(name));
  const p=await tokyoWorld(name).prepare(),set=p.colliders;
  const world=createWorld(17,p),f=addFighter(world,'hellblock'),cmd=createCommand();
  assert.equal(p.plan.starts.length,6);
  for(const [x,z] of p.plan.starts){
    assert(Number.isFinite(spawnHeight(set,x,z)));
    if(!mode)assert.notEqual(set.land.cover(x,z),2);
  }
  const all=()=>[...p.tokyo.cells.values()].flatMap(c=>c.objects);
  if(region)assert(!all().some(o=>o.tower||o.cable));
  for(const o of all())for(const shape of o.shapes)assert.equal(world.ruin.byShape.get(shape),o.ruin);
  if(['tunnel','shop','bridge'].includes(mode)){
    const {x,y,z}=p.spawn;
    assert(Math.abs(f.body.y-y)<.1);
    let target;
    if(mode==='tunnel'){
      target=set.land.tubeAt(x,z,y);
      assert(target.covered);
      const street=set.land.heightAt(x,z);
      assert(street>y+6);
      assert.equal(groundAt(set,x,z,street,0,.1,{}).y,street);
      assert(Math.abs(bottomAt(set,x,z,y+1)-y)<.1);
      assert(Math.abs(bottomAt(set,x,z,street+1)-street)<.1);
    }else if(mode==='bridge'){
      const towers=all().filter(o=>o.pylon);
      assert.equal(towers.length,2);
      assert.equal(Math.abs(towers[0].pylon-towers[1].pylon),570);
      assert(y>61&&y<64);
      target=towers[0];
    }else{
      target=all().find(o=>o.room&&o.room.yaw===p.spawn.yaw&&Math.hypot(x-o.room.cx,z-o.room.cz)<o.room.d/2);
      const child=target.room.stock[0],s=child.shapes[0];
      world.ruin.hurt(s.cx,s.maxY-.1,s.cz,.1,999,f);
      assert(child.ruin.down&&!target.ruin.down);
    }
    for(let i=0;i<140;i++){
      cmd.throttle=1;cmd.held=i>128?ACT.gun:0;
      stepWorld(world,[cmd]);
    }
    assert(Math.hypot(f.body.x-x,f.body.z-z)>30);
    if(mode==='tunnel')assert(set.land.tubeAt(f.body.x,f.body.z,f.body.y)?.covered);
    if(target.room){
      for(const [i,panel] of target.room.walls.slice(0,3).entries()){
        const s=panel.shapes[0];
        world.ruin.hurt(s.cx,s.maxY-1,s.cz,.1,1000,f);
        assert(panel.ruin.down);
        assert.equal(target.ruin.down,i===2);
      }
    }else{
      const s=target.shapes[0];
      world.ruin.hurt(s.cx,s.maxY-.1,s.cz,1,1000,f);
      if(target.pylon)assert(all().filter(o=>o.suspended&&o.ruin.down).length>12);
    }
    assert(target.ruin.down&&target.shapes.every(s=>set.list[s.index]!==s));
    if(target.room)assert(target.room.stock.every(o=>o.ruin.down));
    const {id}=target;
    await p.tokyo.prime([{x:-28000,z:1400}]);
    assert(!all().some(o=>o.id===id));
    await p.tokyo.prime([p.spawn]);
    assert(all().find(o=>o.id===id)?.ruin.down);
    if(mode==='tunnel')assert(set.land.tubeAt(x,z,y)?.at(x,z)<y-1);
  }
  console.log('PASS',name,all().length,'objects');
}
const p=await tokyoWorld('Tokyo • Kiyose').prepare();
await p.tokyo.prime([{x:-20000,z:-10925}]);
assert(p.tokyo.pages.has('-11_-6')&&p.tokyo.pages.has('-10_-6'));
const land=p.colliders.land;
assert(Math.abs(land.level(-20000.01,-10925)-land.level(-19999.99,-10925))<.02);
console.log('PASS mainland seam');
