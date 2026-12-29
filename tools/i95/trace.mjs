import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {trail,frames,start,end,count,error,contacts}=JSON.parse(await readFile(process.argv[2]));
assert(count>0&&frames.at(-1).d>=end);
const rows=['tick,elapsed_s,progress_m,x_m,elevation_m,z_m,armor,wall_ticks'];
for(const [i,[tick,d,x,y,z,armor,hits]]of trail.entries()){
 if(i)assert(tick===trail[i-1][0]+60&&Math.hypot(x-trail[i-1][2],z-trail[i-1][4])<45);
 rows.push([tick,(tick/60).toFixed(3),...[d-start,x,y,z].map(v=>v.toFixed(3)),armor,hits].join(','));
}
const q=frames.at(-1);
rows.push([q.tick,(q.tick/60).toFixed(3),...[q.d-start,q.x,q.y,q.z].map(v=>v.toFixed(3)),
  trail.at(-1)[5],contacts].join(','));
await writeFile('docs/i95/drive.csv',rows.join('\n')+'\n');
console.log({seconds:q.tick/60,meters:q.d-start,error,contacts,count,rows:rows.length,
  trafficSamples:frames.filter(f=>f.cars.length||f.city.length).length});
