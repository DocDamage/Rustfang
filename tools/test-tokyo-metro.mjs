import assert from 'node:assert/strict';
import {createWorld,addFighter} from '../src/core/sim.js';
import {readFileSync} from 'node:fs';
import {tokyoWorld} from '../src/stages/tokyo/world.js';
import {subway} from '../src/stages/tokyo/access.js';

global.fetch=async url=>new Response(readFileSync(url));
const p=await tokyoWorld('Tokyo • Ginza G09').prepare();
const {stops,cells,colors}=p.metro;
const entries=new Set();
let length=0,count=0;
for(const segments of Object.values(cells)){
  for(const [x,z,X,Z,y,Y,width,,covered,line,ref,entry] of segments){
    const d=Math.hypot(X-x,Z-z);
    assert(d>0&&d<=14.2&&covered&&width>6&&Number.isFinite(y+Y)&&line in colors);
    length+=d;count++;
    if(!entry)continue;
    assert(stops[ref]&&!entries.has(ref));
    entries.add(ref);
  }
}
assert.deepEqual(entries,new Set(Object.keys(stops)));
console.log('PASS',count,'segments',Math.round(length),'m',entries.size,'station codes');
const failures=[],f=addFighter(createWorld(41,p),'hellblock');
for(const [ref,[jp,en,x,z]] of Object.entries(stops)){
  await p.tokyo.prime([{x,z}]);
  const key=Math.floor(x/250)+','+Math.floor(z/250);
  const stop=p.tokyo.cells.get(key)?.entries?.find(o=>o.ref===ref);
  const y=stop?(stop.y0+stop.y1)/2:0;
  f.lastMetro=null;Object.assign(f.body,{x,z,y});
  if(!stop?.gate||!subway(f,p.tokyo.cells)||f.body.y!==stop.gate.y||
      !subway(f,p.tokyo.cells)||Math.abs(f.body.y-y)>.01||
      Math.hypot(f.body.x-x,f.body.z-z)>.05)failures.push([ref,jp,en,x,z,stop?.gate]);
}
assert.deepEqual(failures,[]);
console.log('PASS all platform transfers in both directions');
