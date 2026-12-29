// Exercise the same compressed stream decoder used by the embedded offline viewer.
import {readFileSync} from 'node:fs';
import {ALL_IDS} from '../../src/config/fighters.js';
import {prepareSculpt,sculptOf} from '../../src/drivers/sculpts.js';
globalThis.RUSTFANG_SCULPTS={};
const counts=[];
for(const id of ALL_IDS)for(const alt of [false,true]){
  const key=id+(alt?'-alt':'');
  const bytes=readFileSync(new URL('../../assets/drivers/'+key+'.rfm',import.meta.url));
  globalThis.RUSTFANG_SCULPTS[key]=bytes.toString('base64');
  await prepareSculpt(id,alt);
  const parts=sculptOf({id,alt});
  if(!parts||Object.keys(parts).length!==(parts.figure?2:11))throw Error('Missing '+key);
  counts.push(Object.values(parts).reduce((n,geo)=>n+Math.min(geo.index.count,geo.drawRange.count)/3,0));
  delete globalThis.RUSTFANG_SCULPTS[key];
}
delete globalThis.RUSTFANG_SCULPTS;
console.log(counts.length,'Blender meshes loaded, triangles per driver',Math.min(...counts),Math.max(...counts));
