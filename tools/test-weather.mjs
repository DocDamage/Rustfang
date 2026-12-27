import assert from 'node:assert/strict';
import {grid,advance,impulse,N} from '../src/physics/fluid.js';
import {atmosphere,advanceAir,puddleDepth} from '../src/physics/atmosphere.js';
import {GRAND_PRIX,venue} from '../src/arena/venues.js';
import {createRun} from './harness.mjs';

const g=grid(0,0);
g.depth.fill(8);
for(let j=0;j<N;j++)g.depth[j*N+39]=0;
let peak=0;
for(let i=0;i<1800;i++){
  if(i%12===0)impulse(g,0,0,.8);
  advance(g,1/60,3,7);
  peak=Math.max(peak,Math.abs(g.h[32*N+34]));
}
const volume=g.h.reduce((sum,v)=>sum+v,0);
assert.ok(Math.abs(volume)<.0001&&peak>.01&&peak<1);
console.log({volume,peak});
const a=atmosphere(4);
Object.assign(a,{minutes:1439,water:0,front:1});
advanceAir(a,1,{});
assert.equal(a.minutes,0);
assert.equal(a.day,173);
for(let i=0;i<90;i++)advanceAir(a,1,{show:{rome:false}});
assert.ok(a.rain>.5&&a.soil>.4&&a.water>1&&a.sy<0);
const wet=a.soil;
Object.assign(a,{front:0,minutes:600});
for(let i=0;i<320;i++)advanceAir(a,1,{show:{rome:false}});
assert.ok(a.sy>0&&a.soil<wet&&a.water===0&&puddleDepth(a,1,3)===0);

function trial(mud){
  const run=createRun({x:-92,z:185,place:venue(GRAND_PRIX,'Time trial')});
  const {world,f,cmd}=run;
  Object.assign(world.air,{front:mud?1:0,water:mud?3:0,soil:mud?.97:0});
  cmd.throttle=1;
  run.wait(1.4);
  const b=f.body;
  const result={speed:Math.hypot(b.vx,b.vz),grip:b.soilGrip,sink:b.sink,spray:world.sprays.length};
  assert.ok(world.ruts.some(v=>v>0));
  b.vx=20;b.vz=0;cmd.throttle=0;cmd.brake=1;
  run.wait(.18);
  result.afterBrake=b.vx;
  return result;
}
const dry=trial(false),mud=trial(true);
console.log({dry,mud});
assert.ok(mud.speed<dry.speed&&mud.sink>dry.sink&&mud.grip<dry.grip&&mud.spray>dry.spray);
assert.ok(mud.afterBrake>dry.afterBrake);
