// Exercise the shipping RFS geometry, not the legacy RF25 rigs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { DRIVERS } from '../src/drivers/roster.js';
import { prepareSculpt, releaseSculpt } from '../src/drivers/sculpts.js';
import { buildDriver } from '../src/drivers/rig.js';
import { FIGHTERS } from '../src/config/fighters.js';
import { poseDriver } from '../src/drivers/motion.js';
import { createFighter } from '../src/core/fighter.js';
import { loadout } from '../src/drivers/kit.js';

const point = new Vector3();
let appearances = 0, frames = 0;
for (const id of Object.keys(DRIVERS)) for (const alt of [false, true]) {
  const name = id + (alt ? '-alt' : '');
  const file = new URL('../assets/sculpted/' + name + '.rfs', import.meta.url);
  globalThis.RUSTFANG_SCULPTS = { [name]: readFileSync(file).toString('base64') };
  await prepareSculpt(id, alt);
  const rig = buildDriver(id, alt), fighter = createFighter(FIGHTERS[id], 0, 0, 0, 0);
  fighter.driver = loadout(id, 1);
  fighter.variant = alt;
  fighter.body.grounded = true;
  const { bodyMesh, skeleton } = rig;
  const { position, finish } = bodyMesh.geometry.attributes;
  const low = [];
  let ridge = 0, recess = 0;
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) < .16) low.push(i);
    ridge += finish.getW(i);
    recess += finish.getZ(i);
  }
  assert.ok(ridge > 0 && recess > 0, name + ' missing relief');
  for (let j = 0; j < 86; j++) {
    const speed = j < 5 || j >= 55 ? 0 : 8;
    fighter.body.vz = speed;
    if (j === 55) fighter.marks.land = 1 + j / 60;
    const yaw = j < 22 ? 0 : j < 37 ? 1.5 : -1.5;
    poseDriver(rig, fighter, { x:0, y:0, z:0, yaw, moved:speed/60 }, 1 + j/60, 1/60);
    rig.root.updateMatrixWorld(true);
    skeleton.update();
    let height = Infinity;
    for (const i of low) height = Math.min(height, bodyMesh.getVertexPosition(i, point).y);
    assert.ok(height >= -.002, name + ' clips floor at frame ' + j + ' by ' + -height);
    if (!j) assert.ok(height <= .01, name + ' floats at rest');
    frames++;
  }
  appearances++;
  skeleton.dispose();
  releaseSculpt(rig.d);
}
delete globalThis.RUSTFANG_SCULPTS;
console.log('PASS driver relief and floor clearance', appearances, 'looks,', frames, 'poses');
