import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { locateEpisode } from '../src/audio/radio.js';
const source = process.env.RUSTFANG_VOICE_SOURCE;
const manifest = source ? pathToFileURL(resolve(source, 'assets/radio/manifest.json'))
  : new URL('../assets/radio/manifest.json', import.meta.url);
const m = JSON.parse(readFileSync(manifest));
assert.equal(m.schema,1);
const ids=new Set();
let count=0;
for(const s of m.stations) {
  assert(s.tracks.length);
  for(const t of s.tracks){
    assert(!ids.has(t.id));ids.add(t.id);
    assert(t.duration_seconds>0);
    assert(['Public domain (US)','CC BY 4.0','CC BY-SA 4.0'].includes(t.license));
    const f=new URL(t.file, manifest);
    assert(existsSync(f));assert.equal(statSync(f).size,t.bytes);
    assert.equal(createHash('sha256').update(readFileSync(f)).digest('hex'),t.sha256);
    count++;
  }
  const sum=s.tracks.reduce((a,t)=>a+t.duration_seconds,0);
  assert.equal(locateEpisode(s,0).track.id,s.tracks[0].id);
  assert.equal(locateEpisode(s,sum).track.id,s.tracks[0].id);
  assert(locateEpisode(s,-.1).offset>=0);
}
console.log('Verified',count,'audio files, duration records, hashes and station scheduling.');
