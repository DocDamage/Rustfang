import {checkpoint} from './ai-checkpoint.js';
import {loadRio} from '../src/stages/rio/atlas.js';
import {rioStarts} from '../src/stages/rio/world.js';
// Run in a full checkout. The same registry and fixed simulation steps as the game.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadElmWorld} from '../src/stages/elm-city/world-data.js';
import {loadVegas} from '../src/stages/vegas/map.js';
import {loadOrlando} from '../src/stages/world/grift-orlando.js';
import {createArenas} from '../src/core/arenas.js';
import {setCombatSites} from '../src/stages/world/plan.js';
import {parkStarts} from '../src/stages/world/griftworld.js';
import {createWorld,addFighter,stepWorld,placeFighter} from '../src/core/sim.js';
import {createCommand} from '../src/core/input/actions.js';
globalThis.fetch=async url=>new Response(await readFile(url));
await loadElmWorld();await loadVegas();await loadOrlando();await loadRio();
const arenas=createArenas({world:createWorld()});
const names=arenas.names().slice(Number(process.env.WEATHER_START??0));
let resort,rio;
function enter(name){
  const i=rioStarts.findIndex(([label])=>label===name);
  if(i>=0){
    elm=null;resort=null;
    if(!rio){rio=createWorld(19,arenas.plan(rioStarts[0][0]));addFighter(rio,"hellblock");}
    const [x,z,yaw]=rio.place.plan.startDistricts[i][0];
    placeFighter(rio,rio.hero,x,rio.colliders.land.heightAt(x,z),z,yaw);
    return rio;
  }
  if(parkStarts.some(([label])=>name===label)){
    elm=null;
    if(!resort){
      resort=createWorld(19,arenas.plan(name));
      addFighter(resort,'hellblock');
    }
    const p=resort.place;
    const district=p.districts.find(d=>d.name===name);
    assert.ok(district,name);
    setCombatSites(p,[[district.x,district.z]]);
    const {x,y,z,yaw}=p.spawn;
    placeFighter(resort,resort.hero,x,y,z,yaw);
    return resort;
  }
  const w=createWorld(19,planAt(name));
  addFighter(w,'hellblock');
  return w;
}
console.log('Registered starts',names.length);
let failed=0,elm;
import {districts,neighborhoodStarts} from '../src/stages/elm-city/neighborhoods.js';
import {FAIR_ENTRY,fairStarts} from '../src/stages/elm-city/fair-haven.js';
import {selectRegion} from '../src/stages/elm-city/region/index.js';
import {selectGate} from '../src/stages/crossroads/join.js';
// Reuse the continuous map for named districts. Resolve each spawn with
// the same selectors that the map builder calls.
function planAt(name){
  if(name==='Elm City Armageddon')return elm=arenas.plan(name);
  if(!elm)return arenas.plan(name);
  const p={...elm,districts:[],pickups:[],plan:{startDistricts:[]}};
  if(name===FAIR_ENTRY)fairStarts(p,name);
  else if(districts.some(d=>d[0]===name))neighborhoodStarts(p,name);
  else if(p.regionalStarts?.has(name))selectRegion(p,name);
  else if(p.transit?.starts.has(name))selectGate(p,name);
  else return arenas.plan(name);
  assert.equal(p.name,name);
  return p;
}
for(const name of names){
  if(!resort)globalThis.gc?.();
  try{
    const world=enter(name),f=world.hero;
    const cmd=createCommand();
    cmd.throttle=.4;
    const {x,y,z}=f.body;
    const ai=process.argv.includes("--ai")?checkpoint(world,{x:x+38*Math.sin(f.yaw),y,z:z+38*Math.cos(f.yaw)}):null;
    for(const rain of [false,true]){
      Object.assign(world.air,{front:+rain,water:rain?3:0,soil:rain?.92:0,temperature:16});
      for(let i=0;i<24;i++)ai?ai.tick():stepWorld(world,[cmd]);
      const b=f.body;
      assert.ok([b.x,b.y,b.z,b.vx,b.vy,b.vz,b.roadWet,b.soilGrip,world.air.light].every(Number.isFinite));
      assert.equal(world.air.rain>.5,rain);
      assert.ok(b.soilGrip>0&&b.soilGrip<=1&&b.roadWet>=0&&b.roadWet<=1);
    }
    if(ai)assert.ok(ai.brain.terrain, name);
    console.log("PASS",name,...(ai?.intents??[]));
  }catch(e){failed++;console.error('FAIL',name,e.stack);}
}
console.log({starts:names.length,failed});
assert.equal(failed,0);
