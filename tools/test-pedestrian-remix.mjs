// No art writes. Audit all sources currently installed, including any new Blender bakes.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { joinStrips } from '../src/render/crowd/folk-layout.js';
import { decodeFolk } from '../src/render/crowd/folk-store.js';
import { catalog, parseKey, peerOf, recipe, selectLook, sources, styles, total } from '../src/pedestrians/catalog.js';
import { fitMesh, fitting, measure } from '../src/pedestrians/fit.js';
import { dress } from '../src/pedestrians/cloth.js';
import { reviewStore } from '../src/pedestrians/review.js';
import { activities, collections, pageOf, pageSize, slotOf, gearNames } from '../src/pedestrians/collections.js';
import { leisure } from '../src/pedestrians/leisure.js';
import { createPose, clearPose } from '../src/render/crowd/pose.js';
import { PROPS } from '../src/render/crowd/props.js';

const originals=new Map();
const report=['Look,Role,Collection,Style,Rig,Outfit,Accessory,Pattern,Cut,Activity,Fit note,Showroom'];
let blends=0, fallback=0;
for (let i=0;i<sources.length;i+=16) {
  await Promise.all(sources.slice(i,i+16).map(async id=>{
    const file=await readFile(new URL('../assets/pedestrians/'+id+'.rfp',import.meta.url));
    const item=await decodeFolk(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
    item.head=measure(item);
    originals.set(id,item);
  }));
}

assert.equal(sources.length,1508);
assert.equal(styles.length,192);
assert.equal(collections.length*pageSize,styles.length);
assert.equal(total,289536);
assert.equal(parseKey('rf001b-193'),null);
assert.equal(parseKey('rf017a-07').name,'Parker Ellis');
assert.equal(parseKey('rf017a-07').seed,1095);
assert.equal(new Set(styles.map(([title])=>title)).size,styles.length);
const pose=createPose();
for (const activity of Object.keys(activities)) {
  for (const t of [0,.4,1,2.5,11]) {
    leisure(clearPose(pose),activity,t);
    assert(pose.count<=1);
    if (pose.count) {
      const item=pose.tools[0];
      assert(PROPS[item.name] && pose.hands[item.by].on);
    }
    for (const hand of pose.hands) assert([hand.x,hand.y,hand.z].every(Number.isFinite));
  }
}
assert.equal(parseKey('mu-bob-03'),null);
const seen=new Set(), seeds=new Set();
for (const look of catalog()) {
  assert.deepEqual(parseKey(look.key),look);
  assert(!seen.has(look.key));
  seen.add(look.key);
  seeds.add(look.seed);
  assert.equal(look.collection,collections[pageOf(look.number)]);
  assert.equal(pageOf(look.number)*pageSize+slotOf(look.number),look.number);
  assert(look.gear in gearNames);
  assert(!look.activity || look.activity in activities);
  const src=originals.get(look.id);
  const donor=originals.get(look.donor);
  const fit=fitting(look,src,donor);
  const rig=fit.head===src ? look.id : look.donor;
  const outfit=fit.body===src ? look.id : look.donor;
  const link='http://127.0.0.1:8790/pedestrians.html#'+look.key;
  report.push([look.key,look.role,look.collection,look.title,rig,outfit,fit.gear,look.print,
    fit.cut,fit.activity,fit.reason,link]
    .map(v=>'"'+v.replaceAll('"','""')+'"').join(','));
  if (src.info.equipment || look.id==='rf330d') assert(fit.head===src && fit.body===src);
  if (fit.head!==fit.body) blends++;
  if (fit.reason) fallback++;
  const {info,rows}=fitMesh(look,fit);
  for (let n=0;n<rows.length;n++) if (!Number.isFinite(rows[n])) assert.fail(look.key);
  assert(Number.isFinite(info.tall+info.hem+info.wide+info.deep),look.key);
  assert.equal(rows.length,src.rows.length);
  assert.equal(info.joints.length,11);
  if (src.info.equipment) {
    assert.deepEqual(info,src.info);
    assert.equal(fit.activity,'');
    assert.equal(fit.cut,'original');
    assert.equal(fit.gear,'none');
  }
  if (look.id==='rf017a' && fit.cut!=='original') {
    const plain=fitMesh(look,{...fit,cut:'original'});
    assert.deepEqual(info,plain.info);
    assert.deepEqual(rows.subarray(4800),plain.rows.subarray(4800));
    assert(rows.subarray(0,4800).some((x,i)=>x!==plain.rows[i]));
  }
  assert.equal(info.hands.length,2);
  assert.equal(info.feet.length,2);
  if (look.donor) {
    assert.equal(peerOf(look.donor),look.id);
    const safe=fitting(look,src,null);
    assert(safe.body===src && safe.head===src);
  }
}
assert.equal(seen.size,total);
assert.equal(seeds.size,total);
const excluded=new Set();
for(let i=0;i<styles.length;i++) excluded.add(selectLook('rf019b',34,excluded).key);
assert.equal(selectLook('rf019b',34,excluded),null);
assert.deepEqual(selectLook('rf008b',32),selectLook('rf008b',32));
const review=reviewStore();
review.update('saved','rf017a-07',true);
review.update('rejected','rf017a-07',true);
assert.equal(review.count,1);
assert.equal(review.data.saved['rf017a-07'],undefined);
review.update('issues','rf017c','Face');
assert.equal(selectLook('rf017c',32,review.blocked()),null);
for (let i=0;i<100;i++) {
  const look=selectLook('rf017a',i,review.blocked());
  assert(!look.donor && look.key!=='rf017a-07');
}
for (const width of [256,512]) {
  const a=new Uint8Array(width*width*2).fill(97), b=a.slice().map((_,i)=>i%251);
  joinStrips(b,width);
  const before=b.slice();
  const fit={body:{pixels:a},head:{pixels:b}};
  const s=width/512;
  const protectedBoxes=[[208,0,208,84],[0,0,208,38],[416,84,96,44],[416,212,96,44],[208,218,208,38]];
  for (let i=1;i<=styles.length;i++) {
    const p=dress(recipe('rf017a',i),fit,width);
    for (const [x,y,w,h] of protectedBoxes) for (let j=y*s;j<(y+h)*s;j++) {
      const start=(width*j+x*s)*4, end=start+4*w*s;
      assert(p.subarray(start,end).every((v,k)=>v===before[start+k]));
    }
    assert(p.some((v,k)=>v!==before[k]));
  }
  assert(a.every(n=>n===97));
  assert.deepEqual(b,before);
  const warm=new Uint8Array(a.length);
  for (let k=0;k<warm.length;k+=4) warm.set([173,122,91,255],k);
  const mixed=dress(recipe('rf017a',7),{head:{pixels:warm},body:{pixels:a}},width);
  for (const x of [270,330]) {
    const k=(x+104*width)*s*4;
    assert.notEqual(mixed[k],warm[k],'trousers must continue around each hip');
  }
  for (const [x,y] of [[440,68],[482,176],[274,180],[332,170]]) {
    const k=(x+y*width)*s*4;
    assert.deepEqual([...mixed.slice(k,k+4)],[173,122,91,255]);
  }
}
if (process.argv[2]==='--csv') await writeFile(process.argv[3],report.join('\r\n'),{flag:'wx'});
console.log({sources:originals.size,recipes:seen.size,blends,fallback});
console.log('Mesh topology, keys, masks, exclusions and equipment passed. Painted anatomy needs visual review.');
