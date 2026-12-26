import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boothLines, RADIO_VOICE_LINES } from '../../src/audio/voice-lines.js';
import { ALBUMS } from '../../src/config/albums.js';
import { radioEditorial } from '../../src/config/radio-editorial.js';
import { LESSONS } from '../../src/ui/training.js';

const work = process.env.RUSTFANG_VOICE_WORK ?? fileURLToPath(new URL('../../.voice-work/', import.meta.url));
const catalog = [...boothLines(LESSONS), ...RADIO_VOICE_LINES, ...radioEditorial()].map((line) => ({
  ...line,
  source_sha256: createHash('sha256').update(JSON.stringify(line)).digest('hex'),
  locale: 'en-US',
  key: line.id,
  delivery: line.delivery ?? 'speech',
}));
mkdirSync(work, { recursive: true });
writeFileSync(join(work, 'live-scripts.json'), JSON.stringify(catalog, null, 2));
const songs = Object.values(ALBUMS).flat().map(([, path]) => 'assets/music/' + path);
writeFileSync(join(work, 'music-paths.json'), JSON.stringify(songs, null, 2));
console.log('Exported', catalog.length, 'authored speech scripts');
