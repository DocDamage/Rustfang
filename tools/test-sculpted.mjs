// Driver and machine defaults, crowd opt-in, and asset compatibility.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SCULPTED, isSculpted } from '../src/sculpted/switch.js';
import { sculptColours } from '../src/sculpted/machine.js';
import { decodeMachine } from '../src/vehicles/forged.js';

assert.ok(SCULPTED.on);
assert.ok(isSculpted('machines', 'hellblock'));
assert.ok(isSculpted('drivers', 'whistlestop-alt'));
assert.equal(isSculpted('people', SCULPTED.people[0]), false);
assert.equal(isSculpted('crowd', SCULPTED.crowd[0]), false);

const open = (name) => {
  const data = gunzipSync(readFileSync(new URL(`../${name}`, import.meta.url)));
  const size = data.readUInt32LE(4);
  const head = data.toString('utf8', 8, 8 + size);
  assert.doesNotMatch(head, /[A-Z]:\\|\/Users\/|\/home\//, `${name} names a folder`);
  return { data, info: JSON.parse(head) };
};

for (const name of [...SCULPTED.people, ...SCULPTED.drivers]) {
  const { data, info } = open(`assets/sculpted/${name}.rfs`);
  assert.equal(data.toString('latin1', 0, 4), 'RFS1');
  assert.equal(info.images.length, 2, `${name} needs its colour and its relief`);
  assert.ok(info.parts.every((part) => part.vertices > 0 && part.indices % 3 === 0), name);
}
for (const id of SCULPTED.drivers) {
  const { info } = open(`assets/sculpted/${id}.rfs`);
  const face = info.parts.find((part) => part.name === 'face');
  assert.deepEqual(face.morphs.map(([name]) => name).sort(), ['Blink', 'Focus', 'Look', 'Shout', 'Surprise'], id);
}

const exact = (data) => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
for (const id of SCULPTED.machines) {
  const sculpt = decodeMachine(exact(open(`assets/sculpted/${id}.rfm`).data));
  const plain = decodeMachine(exact(open(`assets/machines/${id}.rfm`).data));
  const names = (machine) => machine.parts.map((part) => part.name + (part.side ?? '')).sort();
  assert.deepEqual(names(sculpt), names(plain), `${id} must have the same parts, or it cannot change form`);
  const pieces = sculpt.parts.flatMap((part) => part.shape);
  assert.ok(pieces.every((piece) => piece.open.length === piece.indices.length), `${id} has unlit corners`);
  const colours = sculptColours(id, plain.colors ?? {});
  assert.ok(Object.values(colours).every((look) => Number.isInteger(look.hex)), `${id} has a colour missing`);
}
console.log('sculpted sample set OK');
