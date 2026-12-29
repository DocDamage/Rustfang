import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {boards} from '../../src/stages/crossroads/i95-boards.js';
import {venues} from '../../src/stages/crossroads/venues.js';
import {clubLayout} from '../../src/stages/crossroads/club-layout.js';
for(const [name,count,rampCount] of [['connecticut',248,224],['new-york',190,80]]){
 const rows=(await readFile('docs/i95/'+name+'.csv','utf8')).trim().split('\n').slice(1);
 assert.equal(rows.length,count);
 let links=0;
 for(const row of rows){
  const fields=row.split(','),kind=fields[2],offset=Number(fields.at(-1));
  if(!['M','motorway'].includes(kind))links++;
  const boundary=['9745160','218541942'].includes(fields[0]);
  assert(offset>=0&&offset<=(boundary?15.2:.5),row);
 }
 assert.equal(links,rampCount);
}
assert.equal(new Set(boards.map(b=>b[0])).size,108);
for(const [node,number,title]of boards)assert(node&&number&&title);
assert.equal(new Set(venues.map(o=>o.name)).size,13);
for(const o of venues){
 const data=clubLayout(o,(u,v,w,d,b,h)=>assert([u,v,w,d,b,h].every(Number.isFinite)&&Math.min(w,d,h)>0));
 if(o.style==='twin'){assert.equal(data.pools.length,3);assert.equal(data.stages.length,2);}
}
console.log('Verified 438 source records, 108 mainline junctions and 13 layouts');
const probes=JSON.parse(await readFile('docs/i95/probes.json','utf8'));
assert.equal(probes.length,912);
assert.equal(new Set(probes.map(row=>row[0])).size,304);
const positions=(await readFile('docs/i95/drive.csv','utf8')).trim().split('\n').slice(1)
  .map(row=>row.split(',').map(Number));
for(const [i,[tick,time,meters,x,y,z,armor,hits]] of positions.entries()){
 assert.equal(hits,0);
 assert(armor>0&&armor<=340);
 assert(Math.abs(time-tick/60)<.001);
 if(!i)continue;
 const [last,,progress,X,Y,Z]=positions[i-1];
 assert(tick-last<=60&&tick>last&&meters>=progress&&Math.hypot(x-X,y-Y,z-Z)<45);
}
assert(positions.at(-1)[2]>99140);
assert.equal(positions.at(-1)[6],340);
console.log('Verified 912 probe locations and the complete one-second track log');

const {nyClubs}=await import('../../src/stages/crossroads/ny-clubs.js');
const {nyLayout}=await import('../../src/stages/crossroads/ny-rooms.js');
const {clubStarts}=await import('../../src/stages/crossroads/venues.js');
assert.equal(new Set(clubStarts.map(([n])=>n)).size,19);
let destinations=0,levels=0;
for(const o of nyClubs){
 assert([o.x,o.z,o.yaw].every(Number.isFinite));
 const {floors}=nyLayout(o,(u,v,w,d,b,h)=>assert([u,v,w,d,b,h].every(Number.isFinite)&&Math.min(w,d,h)>0));
 levels+=floors.length;
 destinations+=floors.reduce((sum,f)=>sum+f.goals.length,0);
 if(o.style==='rick'){
  assert.equal(floors.flatMap(f=>f.stages).length,4);
  assert(floors.at(-1).patio);
 }
}
assert.equal(nyClubs.length,6);
assert.equal(levels,10);
assert.equal(destinations,46);
console.log('Verified 6 New York starts, 10 levels and 46 destinations');
