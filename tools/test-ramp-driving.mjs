import {network} from '../src/stages/crossroads/network.js';
import {groundAt} from '../src/physics/queries.js';
import {ramps,roads} from '../src/stages/crossroads/connections.js';
import {route,sample} from '../src/stages/crossroads/routes.js';
import {createWorld,addFighter} from '../src/core/sim.js';
import {tickTransit} from '../src/stages/crossroads/traffic.js';
import assert from 'node:assert/strict';
const p=network('7-Eleven Chamberlain'),t=p.transit;
const w=createWorld(53,p),hero=addFighter(w,'hellblock');
for(const name of ['691-W-10','691-W-10A','691-E-8','691-E-8A','691-W-11','691-E-12','691-E-9',
 '691-W','691-E','71-N','UNDERCLIFF RD']){
 const path=[...roads,...ramps].find(([n])=>n===name)[2],r=route(path,6);
 let prev,peak=0;
 for(let d=0;d<r.len;d+=.5){
  const {x,z}=sample(r,d);
  if(x<7500||x>9600||z> -26420||z< -27200)continue;
  const y=groundAt(p.colliders,x,z,prev??p.colliders.land.heightAt(x,z)+.3,1,.45,{}).y;
  if(prev!=null)peak=Math.max(peak,Math.abs(y-prev));
  prev=y;
 }
 assert(peak<.25,name+' road surface discontinuity');
 console.log(name,peak.toFixed(3),'m max step');
}
const paths=new Set(t.cars.filter(a=>a.road>=6).map(a=>a.path.name));
assert.equal(paths.size,4);
const police=t.cars.find(a=>a.police);
Object.assign(hero.body,{x:police.x+police.dx*police.dir*40,z:police.z+police.dz*police.dir*40,vx:25});
tickTransit(w,1/60);assert(police.chase>0);
const tanker=t.cars.find(a=>a.tanker);
Object.assign(hero.body,{x:tanker.x,z:tanker.z,y:tanker.y});
tickTransit(w,1/60);assert(tanker.crash>0&&w.fuel.lit.length);
