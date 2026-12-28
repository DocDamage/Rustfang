import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { RECIPES } from '../../src/audio/recipes/recipes.js';
import { RATE } from '../../src/audio/synth/kit.js';
import { createRng } from '../../src/core/rng.js';

const work = process.env.RUSTFANG_VOICE_WORK ?? fileURLToPath(new URL('../../.voice-work/', import.meta.url));
const root = join(work, 'recipes');
mkdirSync(root, { recursive: true });
const keys = ['roar', 'chuckle', 'mutter', 'ghost1', 'ghost2', 'scream1',
  'scream2', 'scream3', 'yelp1', 'yelp2', 'gulp', 'burp'];
const rows = [];
for (const name of keys) {
  if (typeof RECIPES[name] !== 'function') throw new Error('Recipe changed: ' + name);
  const v = RECIPES[name](createRng(name.length * 977 + name.charCodeAt(0)));
  const b = Buffer.alloc(44 + 2 * v.length);
  b.write('RIFF'); b.writeUInt32LE(b.length - 8, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36);
  b.writeUInt32LE(2 * v.length, 40);
  for (let i = 0; i < v.length; i++) {
    if (!Number.isFinite(v[i])) throw new Error(name + ' invalid sample');
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v[i])) * 32767), 44 + 2 * i);
  }
  writeFileSync(join(root, name + '.wav'), b);
  rows.push({ name, seconds: v.length / RATE });
}
writeFileSync(join(root, 'index.json'), JSON.stringify(rows, null, 2));
console.log('Exported', rows.length, 'exact procedural references');
