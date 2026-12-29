import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {strict as assert} from 'node:assert';
import {decodeSculpted} from '../../../src/sculpted/file.js';
const bytes=readFileSync('assets/sculpted/mu-axle-grimm.rfs');
assert(bytes.equals(readFileSync('art/pedestrians/MU-AXLE-GRIMM/game/mu-axle-grimm.rfs')));
const block=gunzipSync(bytes);
const {info,parts:{body}}=decodeSculpted(block.buffer.slice(block.byteOffset,block.byteOffset+block.byteLength));
const {skinWeight:w,skinIndex:j,position:p}=body.attributes;
const counts=new Set();
let shift=0;
const pivot=info.rest.joints[1][1];
const bend=Math.PI*35/180;
for(let i=0;i<p.count;i++){
 let mass=0,t=0;
 for(let k=0;k<4;k++){
  const a=w.array[i*4+k],bone=j.array[i*4+k];
  if(a) counts.add(bone);
  mass+=a;
  if(bone>0&&bone<=6||bone>=11&&bone<=42)t+=a/255;
 }
 assert.equal(mass,255);
 const y=p.getY(i)-pivot,z=p.getZ(i);
 const dz=t*(y*Math.sin(bend)+z*(Math.cos(bend)-1));
 assert(Number.isFinite(dz));
 if(y<-.45)assert(dz===0);
 shift=Math.max(shift,dz);
}
assert.equal(counts.size,45);
assert(shift>.31);
console.log(info.id,p.count,body.index.count/3,counts.size,shift);

