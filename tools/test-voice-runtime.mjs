import assert from 'node:assert/strict';
import { createRadioInserts } from '../src/audio/radio-inserts.js';
import { presenter } from '../src/audio/presenter.js';
import { loadRemaster, sanitizeRemaster, speechClip } from '../src/audio/remaster.js';
import { RADIO_VOICE_LINES } from '../src/audio/voice-lines.js';
import { radioEditorial } from '../src/config/radio-editorial.js';

const clip = { file: 'a'.repeat(64) + '.ogg', seconds: 3.8, text: 'Step right up!' };
assert.equal(sanitizeRemaster({ schema: 2 }), null);
const secured = sanitizeRemaster({ schema: 1, speech: {
  'booth-quote-0': clip, 'booth-quote-1': { ...clip, file: 'https://example.com/a.ogg' },
  'wrong-length': { ...clip, seconds: Infinity },
}, media: { 'assets/radio/creative-commons/a/sample.opus': clip, 'assets/../outside.ogg': clip },
});
assert.deepEqual([...secured.speech], [['booth-quote-0', clip]]);
assert.ok(secured.media.has('assets/radio/creative-commons/a/sample.opus'));
assert.ok(!secured.media.has('assets/../outside.ogg'));

const editorial = radioEditorial();
assert.equal(new Set(editorial.map(({ id }) => id)).size, editorial.length);
const station = editorial.filter((line) => line.station === 'velocity');
for (const [slot, minimum] of [['id', 12], ['link', 20], ['weather', 12], ['comedy', 10], ['return', 8]]) {
  const subset = station.filter((line) => line.slot === slot);
  assert.equal(subset.length, minimum);
  assert.equal(new Set(subset.map(({ text }) => text)).size, minimum);
}
assert.equal(editorial.filter((line) => line.slot === 'ad' && !line.turns).length, 30);
const sketches = editorial.filter((line) => line.turns);
assert.ok(sketches.every((line) => new Set(line.turns.map((turn) => turn.persona)).size > 1));
assert.equal(RADIO_VOICE_LINES.length, 39);

const inserts = createRadioInserts();
const clips = new Map([
  ['in', { ...clip, slot: 'link', station: 'velocity', text: 'Velocity' }],
  ['out', { ...clip, slot: 'link', station: 'astral', text: 'Astral' }],
  ['ad', { ...clip, slot: 'ad', station: null, text: 'Ad' }],
]);
inserts.tune('velocity');
inserts.completed('astral');
inserts.completed('velocity');
assert.equal(inserts.take(clips), null);
inserts.completed('velocity');
assert.equal(inserts.take(clips)?.text, 'Velocity');
assert.equal(inserts.take(clips), null);
inserts.completed('velocity');
inserts.completed('velocity');
assert.equal(inserts.take(clips)?.text, 'Ad');
inserts.completed('velocity');
inserts.completed('velocity');
inserts.tune('astral');
assert.equal(inserts.take(clips), null);
inserts.completed('astral');
inserts.completed('astral');
assert.equal(inserts.take(clips)?.text, 'Astral');

let loads = 0;
globalThis.fetch = async () => {
  loads++;
  return { ok: true, json: async () => ({ schema: 1, speech: { 'booth-quote-0': clip, 'radio-id-velocity': clip } }) };
};
await Promise.all([loadRemaster(), loadRemaster(), loadRemaster()]);
assert.equal(loads, 1);
assert.deepEqual(speechClip('booth-quote-0'), clip);
assert.equal(speechClip('unused'), undefined);
const playback = [];
globalThis.Audio = class {
  constructor(url) { this.src = url.toString(); }
  play() { playback.push(this.src); return Promise.resolve(); }
  pause() {}
  removeAttribute() {}
};
const dj = presenter({ volume: 1, voiceVolume: 1, musicVolume: 1, radioVolume: 1, radioHosts: true });
const velocity = { id: 'velocity', index: 1, fm: '106.1', name: 'Midnight Velocity' };
dj.update(velocity, 30, true, false);
assert.equal(playback.length, 0);
dj.update(velocity, 30.6, true, false);
assert.equal(playback.length, 1, 'The ident announces the station while the programme buffers');
assert.ok(dj.caption.includes(velocity.name));
dj.update(velocity, 31, true, true);
assert.equal(playback.length, 1, 'Starting the programme cannot replay the ident');
dj.update(velocity, 31.1, false, false);
assert.equal(dj.caption, '');
console.log('Voice manifest whitelist, authored radio quotas, station ident playback, and break cadence passed.');
