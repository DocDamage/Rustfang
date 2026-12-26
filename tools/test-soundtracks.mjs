// Check the packaged files and exercise cue changes without a browser or a sound card.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALBUMS, SLOT_NUMBER } from '../src/config/albums.js';
import { MUSIC } from '../src/config/sound.js';
import { createMusic } from '../src/audio/music.js';
import { CHOICES, DEFAULTS } from '../src/core/input/options.js';

const paths = new Set();
for (const album of CHOICES.album) {
  const tracks = ALBUMS[album];
  assert.equal(tracks.length, CHOICES.track.length - 1);
  tracks.forEach(([title, file], i) => {
    assert.ok(title && file.endsWith('.ogg'));
    assert.ok(file.includes('/' + String(i + 1).padStart(2, '0') + '-'));
    const bytes = readFileSync(new URL('../assets/music/' + file, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'OggS');
    assert.equal(bytes.toString('ascii', 29, 35), 'vorbis');
    assert.ok(bytes.length < 3_000_000);
    assert.ok(!paths.has(file));
    paths.add(file);
  });
}
assert.equal(paths.size, 60);
assert.deepEqual(Object.keys(SLOT_NUMBER), MUSIC.tracks);

const active = new Set();
globalThis.Audio = class {
  paused = true;
  canPlayType() { return 'probably'; }
  async play() { this.paused = false; active.add(this); }
  pause() { this.paused = true; active.delete(this); }
};
globalThis.GainNode = class {
  gain = { setTargetAtTime(value) { this.value = value; } };
  connect(node) { return node; }
  disconnect() {}
};
const requests = [];
globalThis.fetch = async (url) => {
  requests.push(url.pathname);
  return { ok: true, arrayBuffer: async () => new ArrayBuffer(1) };
};
const mixer = { bus: {}, ctx: {
  createGain: () => new GainNode(), createMediaElementSource: () => new GainNode(),
} };
const options = { ...DEFAULTS };
const heat = {};
const player = createMusic(mixer, heat, options);
async function expect(phase, n) {
  player.update(0.02, phase, '');
  await new Promise((resolve) => setImmediate(resolve));
  player.update(2, phase, '');
  assert.equal(player.file, ALBUMS[options.album][n - 1][1]);
  assert.equal(active.size, 1);
}
await expect('title', 2);
assert.equal(requests.length, 1);
await expect('playing', 3);
player.update(0.02, 'playing', '', false, 0);
assert.equal(player.out.gain.value, 0);
player.update(0.02, 'playing', '');
assert.equal(player.out.gain.value, 1);
heat.heavy = true;
await expect('playing', 11);
heat.duel = true;
await expect('playing', 15);
await expect('results', 18);
for (const album of CHOICES.album) {
  options.album = album;
  for (const track of CHOICES.track.slice(1)) {
    options.track = track;
    await expect('title', track);
    await expect('playing', track);
  }
}
Object.assign(options, DEFAULTS);
await expect('title', 2);
console.log('Soundtracks passed: 60 Ogg files, five adaptive cues, fixed selections and reset.');
