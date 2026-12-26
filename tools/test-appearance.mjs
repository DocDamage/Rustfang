import assert from 'node:assert/strict';
import { ALL_IDS } from '../src/config/fighters.js';
import { appearances, appearanceKey } from '../src/modes/appearance.js';
const all=appearances(ALL_IDS);
assert.equal(all.length,46);
assert.equal(new Set(all.map(e=>e.key)).size,46);
for (const id of ALL_IDS) {
  const [base,alt]=appearances([id],{records:{}});
  assert.equal(base.locked,false);
  assert.equal(alt.locked,true);
  assert.equal(alt.id,base.id);
  assert.equal(alt.key,appearanceKey(id,true));
  assert.ok(alt.name&&alt.detail&&alt.unlock);
  assert.equal(appearances([id],{records:{[id]:{altOwned:true}}})[1].locked,false);
  assert.equal(appearances([id])[1].locked,false);
}
assert.deepEqual(appearances(['hellblock']).map(e=>e.id),['hellblock','hellblock']);
console.log('PASS all 46 appearances, 23 locks, unlock hints and shared chassis identities');
