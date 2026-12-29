// Everybody who makes music has a stage: the clubs' three shows and the houses on the river, guests included.
import assert from 'node:assert/strict';
import { ACTS } from '../src/config/musicians.js';
import { billFor, playbill } from '../src/stages/river/playbill.js';

const river = new Set();
for (const title of playbill.keys()) {
  for (const visit of [0, 1]) river.add(billFor(title, visit).act);
  assert.equal(billFor(title, 2).act, billFor(title, 0).act);
}
assert.deepEqual([...river].sort(), ACTS.map(({ id }) => id).sort());
const jack = billFor('XFINITY THEATRE', 1);
assert.deepEqual([jack.artist, jack.bpm, jack.venue], ['Gravel Jack', 70, 'Xfinity Theatre']);
assert.equal(billFor('MOHEGAN SUN ARENA', 1).artist, 'Mothbyte');
console.log(`PASS all ${river.size} acts play on the river`);
