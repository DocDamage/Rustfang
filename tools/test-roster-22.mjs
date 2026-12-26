import assert from 'node:assert/strict';
import { FIGHTERS, FIGHTER_IDS } from '../src/config/fighters.js';
import { TOUR } from '../src/config/tour.js';
import { TOUR_MOVES } from '../src/config/tour-moves.js';
import { TACTICS } from '../src/car-moves/registry.js';
import { meet, useSuper, useUltimate } from './roster-kit.mjs';
import { rivalsOf } from '../src/core/line-up.js';
import { bookOf } from '../src/combat/combo-book.js';
import { createRng } from '../src/core/rng.js';
import { signOf, SOCKETS } from '../src/config/signature.js';

const rng = createRng(82);
let pairs = 0;
for (const [i, id] of FIGHTER_IDS.entries()) {
  const rivals = rivalsOf(id, rng);
  assert.equal(new Set(rivals).size, 5);
  assert.ok(rivals.every((r) => r !== id && !FIGHTERS[r].secret));
  for (const other of FIGHTER_IDS.slice(i + 1)) {
    const ring = meet(id, { foe: other, gap: 3 });
    assert.equal(ring.b.def.id, other);
    ring.tap(0, 'light').tap(1, 'heavy').wait(0.52);
    assert.ok([ring.a, ring.b].every((f) => Number.isFinite(f.armor) && Number.isFinite(f.body.y)));
    pairs++;
  }
  if (!TOUR[id]) continue;
  const book = bookOf({ def: FIGHTERS[id] });
  for (const k of ['L', 'H', 'LLH', 'DH', 'aH']) assert.ok(book.inputs.get(k).technique.startsWith(id));
  for (const socket of SOCKETS) assert.equal(signOf(id, socket).owner, id);
  for (const spec of Object.values(TOUR_MOVES[id])) assert.ok(TACTICS[spec.id]);
  for (const form of ['car', 'robot']) {
    const options = { form, gap: form === 'car' ? 7 : 3 };
    const first = useSuper(id, options);
    const second = useUltimate(id, options);
    assert.ok(first.struck() > 0 && first.struck() <= 40.1, id + ' super ' + first.struck());
    assert.ok(second.struck() > 0 && second.struck() <= 60.1, id + ' ultimate ' + second.struck());
    assert.equal(second.saw('ultEnd'), 1);
  }
}
assert.equal(pairs, 231);
console.log('Passed all', pairs, 'duel opens and both sets of specials for every new fighter.');
