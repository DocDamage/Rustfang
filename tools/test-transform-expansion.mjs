// Catch overfull render resources before opening the garage, and drive each assembly through both flips.
import assert from 'node:assert/strict';
import { dress, markSign, refit } from '../src/build/dress.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { KIT, SKIN_LAYERS } from '../src/config/paint.js';
import { PARTS, PART_IDS, SLOTS } from '../src/config/parts.js';
import { SOCKETS } from '../src/config/signature.js';
import { fitKit } from '../src/garage/fit.js';
import { DECALS } from '../src/render/skins/decals.js';
import { SURFACES } from '../src/render/skins/metal.js';
import { STICKERS } from '../src/render/skins/stickers.js';
import { loadLook } from '../src/vehicles/roster.js';
import { createRun } from './harness.mjs';

const layers = [...Object.keys(DECALS), ...Object.keys(SURFACES), ...Object.keys(STICKERS)];
let total = 0;
let largest = 0;

function verify({ f }) {
  const { x, y, z, vx, vy, vz, height, radius } = f.body;
  assert.ok([x, y, z, vx, vy, vz, f.flip.p, f.yaw].every(Number.isFinite), f.def.id);
  assert.ok(height > 0 && radius > 0 && f.flip.p >= 0 && f.flip.p <= 1, f.def.id);
}

assert.equal(FIGHTER_IDS.length, 12);
for (const id of FIGHTER_IDS) {
  const { model } = await loadLook(id);
  layers.push(...Object.keys(model.decals ?? {}));
  const count = (fit) => fitKit(id, model.parts, fit).pieces.length;
  const full = {};
  for (const slot of SLOTS) {
    full[slot] = PART_IDS.filter((p) => PARTS[p].slot === slot)
      .sort((a, b) => count({ [slot]: b }) - count({ [slot]: a }))[0];
  }
  const kit = fitKit(id, model.parts, full, 'skull');
  largest = Math.max(largest, kit.pieces.length);
  assert.ok(kit.pieces.length <= KIT.bones, id);
  assert.ok(model.parts.length + kit.pieces.length <= 256, id);
  const names = model.parts.map((p) => p.name);
  assert.equal(new Set(names).size, names.length, id);
  for (const part of PART_IDS) {
    for (const sign of SOCKETS) {
      const run = createRun({ id, x: 0, z: -32, yaw: 0 });
      const { f } = run;
      dress(f, id, { [PARTS[part].slot]: part }, undefined, sign);
      f.body.vz = 9;
      run.down('transform').wait(0.05, verify).up('transform').wait(0.6, verify);
      assert.equal(f.form, 'robot', id);
      assert.equal(f.flip.p, 1);
      f.loss.arm = true;
      f.loss.wheel = true;
      markSign(f, sign, true);
      refit(f);
      Object.assign(f.body, { grounded: false, y: 9, vy: 3 });
      run.down('transform').wait(0.05, verify).up('transform').wait(0.6, verify);
      assert.equal(f.form, 'car', id);
      assert.equal(f.flip.p, 0);
      assert.equal(f.signed, sign);
      assert.equal(f.fit[PARTS[part].slot], part);
      assert.ok(f.loss.sign[sign] && f.loss.arm && f.loss.wheel);
      total++;
    }
  }
}
assert.equal(new Set(layers).size, layers.length, 'every painted layer needs its own name');
assert.ok(layers.length + 1 <= SKIN_LAYERS, 'reserve a clear layer as well as all the painted ones');
console.log('Passed', total, 'moving and damaged return flips.', layers.length + 1, 'layers,', largest, 'kit bones.');
