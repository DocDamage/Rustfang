// Mirror the very same runtime skin palette into editable Blender review copies.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { ALL_IDS } from '../../src/config/fighters.js';
import { prepareSculpt, releaseSculpt, sculptOf } from '../../src/drivers/sculpts.js';
import { buildDriver } from '../../src/drivers/rig.js';
import { Vector3 } from 'three';

const dir = 'tools/sculpted/review/rig-data';
mkdirSync(dir,{recursive:true});
const keys = ALL_IDS.flatMap(id=>[id,id+'-alt']);
const args = process.argv.slice(2);
for (const key of args.length ? args : keys) {
  if (!keys.includes(key)) throw Error(key);
  const alt = key.endsWith('-alt'), id = alt ? key.slice(0,-4) : key;
  globalThis.RUSTFANG_SCULPTS = {[key]: readFileSync('assets/sculpted/'+key+'.rfs').toString('base64')};
  await prepareSculpt(id,alt);
  const rig = buildDriver(id,alt), source = sculptOf(rig.d);
  const original = source.body.attributes, skin = rig.bodyMesh.geometry.attributes;
  const list = rig.skeleton.bones, joints = list.map(b=>b.name);
  const added = list.slice(source.figure.bones.length);
  if (!added.length) throw Error('Missing generated bones '+key);
  const bones = added.map(b=>[b.name,b.parent.name,new Vector3().setFromMatrixPosition(b.matrixWorld).toArray()]);
  const vertices = [], weights = [];
  for (let v=0; v<skin.position.count; v++) {
    const pt = new Vector3().fromBufferAttribute(skin.position,v);
    if (pt.distanceToSquared(new Vector3().fromBufferAttribute(original.position,v))>1e-14)
      vertices.push([v,...pt.toArray()]);
    const row=[];
    let changed=false;
    for (let j=4*v;j<4*v+4;j++) {
      const index=skin.skinIndex.array[j], weight=skin.skinWeight.array[j];
      if (index!==original.skinIndex.array[j] || weight!==original.skinWeight.array[j]) changed=true;
      if (weight) row.push([index,weight]);
    }
    if (changed) weights.push([v,row]);
  }
  for (const limb of rig.limbs) limb.curl?.(0);
  const open = added.filter(b=>b.quaternion.angleTo(rig.root.quaternion)>.0001).map(b=>[b.name,b.quaternion.toArray()]);
  const data={key,joints,bones,vertices,weights,open,count:skin.position.count};
  writeFileSync(dir+'/'+key+'.json',JSON.stringify(data));
  console.log(key,bones.length,weights.length,open.length);
  rig.skeleton.dispose();
  releaseSculpt(rig.d);
}
