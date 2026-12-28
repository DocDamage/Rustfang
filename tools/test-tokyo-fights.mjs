import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCrew} from '../src/ai/crew.js';
import {createCommand,ACT} from '../src/core/input/actions.js';
import {createWorld,addFighter,stepWorld} from '../src/core/sim.js';
import {rivalsOf,startBout} from '../src/core/line-up.js';
import {tickReturns} from '../src/core/comeback.js';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {destinations} from '../src/stages/tokyo/destinations.js';

global.fetch=async url=>new Response(readFileSync(url));
const shards=Number(process.env.TOKYO_SHARDS??1),shard=Number(process.env.TOKYO_SHARD??0);
assert(Number.isInteger(shards)&&shards>0&&Number.isInteger(shard)&&shard>=0&&shard<shards);
for(const [name] of destinations.filter((_,i)=>i%shards===shard)){
  const p=await tokyoWorld(name).prepare();
  const world=createWorld(123,p),player=addFighter(world,'hellblock'),cmd=createCommand();
  startBout(world,p,rivalsOf('hellblock'),1);
  assert.equal(world.fighters.length,6);
  const crew=createCrew(world,world.fighters.slice(1),1),commands=[cmd,...crew.commands];
  for(let i=0;i<300;i++){
    cmd.held=ACT.gun;cmd.pressed=i===182?ACT.transform:0;
    crew.think();stepWorld(world,commands);
  }
  assert.equal(world.tick,300);
  for(const {body} of world.fighters)assert([body.x,body.y,body.z].every(Number.isFinite));
  assert.equal(player.form,'robot');
  const rival=world.fighters[1];
  Object.assign(rival,{alive:false,backAt:0,lives:2});
  tickReturns(world);assert(rival.alive&&Number.isFinite(rival.body.y));
  console.log(name,'six fighters, transform and respawn passed');
}
