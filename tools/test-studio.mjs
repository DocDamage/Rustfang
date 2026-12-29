import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { Group } from 'three';
import { decodeFigure } from '../src/drivers/figure.js';
import { eyeCenters, regions } from '../src/studio/driver.js';
import { humanParts, ramps, encode, decode } from '../src/studio/palettes.js';
import { tintPerson } from '../src/pedestrians/tint.js';
import { accessory } from '../src/pedestrians/accessories.js';
import { gearList } from '../src/pedestrians/gear-list.js';
import { activityList } from '../src/pedestrians/routines.js';
import { leisure } from '../src/pedestrians/leisure.js';
import { customize, parseKey, recipe } from '../src/pedestrians/catalog.js';
import { measure } from '../src/pedestrians/fit.js';
import { decodeFolk } from '../src/render/crowd/folk-store.js';
import { createPose } from '../src/render/crowd/pose.js';

const values={skin:'563636',eyes:'8888bb',hair:'221133',boots:'aaccee'};
assert.deepEqual(decode(encode(values),humanParts),values);
for(const key of ['skin','hair','eyes','top']){
  const colors=ramps(key).flatMap(row=>row.colors);
  assert.equal(new Set(colors).size,colors.length);
}
const base=recipe('rf017a',100);
const custom=customize(base,'g105','a136',values);
assert.deepEqual(parseKey(custom.key),custom);
assert.deepEqual(customize(custom),base);
for(const key of ['rf017a-99~g999~','rf017a-010','rf017a-98~~a900','rf017a-01~~~hair-orange']){
  assert.equal(parseKey(key),null);
}
const p=new Uint8ClampedArray(512*256*4);
for(let i=0;i<p.length;i+=4)p.set([197,130,98,255],i);
const q=tintPerson(p.slice(),512,{eyes:'5577ee'});
const edited=[];
for(let i=0;i<p.length;i+=4)if(p[i]!==q[i])edited.push(i/4);
assert(edited.length>5&&edited.every(i=>i%512>=208&&i%512<416&&i/512<84));
assert.deepEqual(tintPerson(p.slice(),512,{}),p);
const patterns=new Set();
for(const {key} of activityList){
  patterns.add(JSON.stringify([.5,1,2,3,4,5].map(t=>leisure(createPose(),key,t))));
}
assert.equal(patterns.size,256);

const buf=await readFile(new URL('../assets/pedestrians/rf017a.rfp',import.meta.url));
const person=await decodeFolk(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
const root=new Group(), head=measure(person);
const meshes=new Set();
for(const {key} of gearList) {
  const look={...base,gear:key};
  const draw=accessory(root,look,look,person.info,head,person.rows);
  draw(createPose(),0,0,.65);
  const g=root.children[0].children[0].geometry;
  const a=g.attributes.position.array;
  assert(a.every(Number.isFinite)&&g.index.array.every(i=>3*i<a.length));
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  if(!gearList.find(item=>item.key===key).back){
    assert(max.x-min.x<.62&&max.z-min.z<.68&&min.y>head.low&&max.y<head.top+.26,key);
  }
  meshes.add([a.length,a.reduce((n,x,i)=>n+x*(i+1),0)].join('/'));
  draw.release();
  assert.equal(root.children.length,0);
}
assert.equal(meshes.size,240);
const directory=new URL('../assets/drivers/',import.meta.url);
const files=(await readdir(directory)).filter(name=>name.endsWith('.rfm'));
let pairs=0;
for(const name of files){
  const raw=gunzipSync(await readFile(new URL(name,directory)));
  const parts=decodeFigure(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  const eyes=eyeCenters(parts.face,512,512);
  if(eyes.length===2)pairs++;
  const mask=regions(parts,512,512,eyes);
  for(const {x,y,r} of eyes){
    assert(x>0&&y>0&&x<512&&y<512&&r>0,name);
    assert(mask[Math.floor(y)*512+Math.floor(x)],name);
  }
}
console.log({accessories:meshes.size,routines:patterns.size,drivers:files.length,pairs});
