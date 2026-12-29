import assert from 'node:assert/strict';
import { ALL_IDS } from '../src/config/fighters.js';
import { selection } from '../src/story/progress.js';
import { appearances, appearanceKey } from '../src/modes/appearance.js';
assert.deepEqual(selection(),ALL_IDS,'everybody can be chosen');
const all=appearances(selection());
assert.equal(all.length,2*ALL_IDS.length);
assert.equal(new Set(all.map(e=>e.key)).size,all.length);
for (const id of ALL_IDS) {
  const [base,alt]=appearances([id],{records:{}});
  assert.equal(base.alt,false);
  assert.equal(alt.won,false);
  assert.equal(alt.id,base.id);
  assert.equal(alt.key,appearanceKey(id,true));
  assert.ok(alt.name&&alt.detail);
  assert.equal(appearances([id],{records:{[id]:{altOwned:true}}})[1].won,true);
}
assert.deepEqual(appearances(['hellblock']).map(e=>e.id),['hellblock','hellblock']);
console.log(`PASS all ${all.length} appearances, ${ALL_IDS.length} awards and shared chassis identities`);
