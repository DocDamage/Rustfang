// No network, audio device, browser profile or system clock is needed for these receiver tests.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRadio } from '../src/audio/radio.js';
import { CODES, DIAL, musicChannels } from '../src/config/radio.js';
import { restoreKeys, snapshotKeys } from '../src/core/input/keys.js';
import { DEFAULTS } from '../src/core/input/options.js';

const manifest = new URL('../assets/radio/manifest.json', import.meta.url);
const catalog = JSON.parse(readFileSync(manifest, 'utf8'));
assert.equal(CODES.length, 20);
assert.equal(new Set(CODES).size, 20);
assert.deepEqual(catalog.stations.map((c) => c.id).sort(), CODES.slice(4).sort());
for (const channel of musicChannels()) {
  assert.equal(channel.tracks.length, 20);
  for (const t of channel.tracks) {
    assert(existsSync(new URL(t.file, manifest)));
    assert(t.duration_seconds > 0);
  }
}
restoreKeys({ 'both.horn': 'KeyM' });
assert.equal(snapshotKeys()['both.horn'], 'KeyM');
assert.notEqual(snapshotKeys()['both.radio'], 'KeyM');
restoreKeys();

const playing = new Set();
const requests = [];
let now = 91230;
let miss = false;
class Node {
  gain = { setTargetAtTime(value) { this.value = value; } };
  connect(n) { return n; }
  disconnect() {}
}
globalThis.document = { hidden: false };
globalThis.Audio = class {
  currentTime = 0;
  duration = 1e6;
  paused = true;
  load() { if (this.onloadedmetadata) queueMicrotask(() => this.onloadedmetadata?.()); }
  removeAttribute() {}
  async play() { playing.add(this); this.paused = false; this.onplaying?.(); }
  pause() { this.paused = true; playing.delete(this); }
};
globalThis.fetch = async (url, options) => {
  if (url.href === manifest.href) return { ok: true, json: async () => catalog };
  requests.push({ url, signal: options.signal });
  if (miss) { miss = false; return { ok: false }; }
  return { ok: true, url: url.href, arrayBuffer: async () => new ArrayBuffer(1) };
};
const options = { ...DEFAULTS, radioHosts: false };
const ctx = { get currentTime() { return now; }, createGain: () => new Node(),
  createMediaElementSource: () => new Node() };
const radio = createRadio({ ctx, bus: { music: new Node() } }, options, { time: () => now });
async function advance(s, phase = 'playing') {
  now += s;
  radio.update(phase);
  await new Promise((done) => setImmediate(done));
}
await radio.load();
await advance(1);
assert.equal(requests.length, 0);
for (const s of DIAL.slice(1)) {
  radio.audition(s.index);
  await advance(0.01);
  await advance(0.3);
  assert.equal(options.station, 'score');
  assert.equal(radio.nowPlaying, radio.position(s.index).track);
  assert(radio.live);
  assert(playing.size <= 2);
}
radio.audition();
await advance(0.1);
await advance(1);
assert.equal(playing.size, 0);
radio.tune(4);
await advance(0.1);
await advance(0.2);
assert.equal(options.station, 'history');
const before = radio.position(4);
await advance(0.1, 'paused');
await advance(2, 'paused');
assert(!radio.live);
await advance(0.5);
await advance(0.5);
const resumed = [...playing][0];
assert.equal(resumed.currentTime, radio.position(4).offset);
assert.notEqual(before.offset, resumed.currentTime);
const point = radio.position(4);
await advance(point.track.duration_seconds - point.offset + 0.15);
assert.notEqual(radio.nowPlaying.id, point.track.id);
miss = true;
radio.tune(5);
await advance(0.25);
await advance(0.25);
const failed = requests.at(-1).url.href;
await advance(0.25);
assert.notEqual(requests.at(-1).url.href, failed);
assert.equal(radio.nowPlaying, radio.position(5).track);
radio.dispose();
assert.equal(playing.size, 0);
assert(requests.every((r) => r.signal.aborted));
console.log('Radio controls, all stations, live seeking, rollover, failed media and cleanup passed.');
