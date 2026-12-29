import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { DRIVERS } from '../src/drivers/roster.js';
import { prepareSculpt, sculptOf } from '../src/drivers/sculpts.js';
import { buildDriver } from '../src/drivers/rig.js';

const point = new Vector3(), shifted = new Vector3();
let models = 0, digits = 0, joints = 0;
for (const id of Object.keys(DRIVERS)) for (const alt of [false,true]) {
  const name = id + (alt ? '-alt' : '');
  const path = new URL('../assets/sculpted/'+name+'.rfs', import.meta.url);
  globalThis.RUSTFANG_SCULPTS = { [name]: readFileSync(path).toString('base64') };
  await prepareSculpt(id, alt);
  const source = sculptOf({id, alt});
  const rig = buildDriver(id, alt);
  const { bodyMesh, skeleton } = rig;
  assert.ok(source?.figure && bodyMesh, name);
  const { position, skinIndex, skinWeight } = bodyMesh.geometry.attributes;
  const samples = new Map();
  for (let j = 0; j < position.count; j++) {
    let total = 0;
    for (let k = 4*j; k < 4*j+4; k++) {
      const bone = skeleton.bones[skinIndex.array[k]];
      const w = skinWeight.array[k];
      assert.ok(bone);
      total += w;
      if (w && bone.name.startsWith('digit')) {
        const d = point.fromBufferAttribute(position, j).distanceTo(bone.getWorldPosition(shifted)) * w;
        if (!samples.has(bone) || d > samples.get(bone).d) samples.set(bone, {j,d});
      }
    }
    assert.equal(total, 255);
  }
  for (const [i,limb] of rig.limbs.entries()) {
    const paired = ['punchline','tall-order-alt','dock-brawler-alt'].includes(name);
    assert.equal(limb.fingers.length, paired ? 2 : 5, name);
    for (const [k, chain] of limb.fingers.entries()) {
      assert.equal(chain.length, paired || name === 'hellblock' ? 1 : k === 4 ? 2 : 3, name);
      assert.equal(chain[0].parent, rig.bones['wrist'+i]);
      for (const bone of chain) {
        assert.ok(samples.has(bone), name+' unused '+bone.name);
        const j = samples.get(bone).j;
        bodyMesh.getVertexPosition(j, point);
        limb.curl(.25);
        rig.root.updateMatrixWorld(true);
        bodyMesh.getVertexPosition(j, shifted);
        assert.ok(shifted.distanceTo(point) > .00001, name+' stuck '+bone.name);
        limb.curl(1);
        rig.root.updateMatrixWorld(true);
        bodyMesh.getVertexPosition(j, shifted);
        assert.ok(shifted.distanceTo(point) < .00001, name+' bind drift '+bone.name);
        joints++;
      }
      digits++;
    }
  }
  models++;
  skeleton.dispose();
}
delete globalThis.RUSTFANG_SCULPTS;
console.log('PASS', models, 'sculpted drivers,', digits, 'articulated digits or jaws,', joints, 'weighted joints');
