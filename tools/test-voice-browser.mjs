import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(process.env.RUSTFANG_VOICE_SOURCE ?? project);
const work = resolve(process.env.RUSTFANG_VOICE_WORK ?? resolve(project, '.voice-work'));
const models = resolve(process.env.RUSTFANG_THREE_PATH ?? resolve(project, 'node_modules/three'));
const browserModule = process.env.RUSTFANG_PLAYWRIGHT_PATH;
const { chromium } = await import(browserModule ? pathToFileURL(resolve(browserModule)).href : 'playwright');
// A published audit exercises the files in the checkout. Only the staging path issues production receipts.
const published=process.argv.includes('--published');
const stage=published?resolve(project,'assets/voice-remaster'):resolve(work,'stage');
const bytes=await readFile(resolve(stage,'manifest.json'));
const received=createHash('sha256').update(bytes).digest('hex');
let coverage;
if(published){
  const manifest=JSON.parse(bytes);
  coverage={};
  for(const table of ['radio','speech','recipes','media']){
    for(const [key,{file}] of Object.entries(manifest[table])){
      coverage[table+':'+key]={table,key,decision:'replace',sha256:file.slice(0,-4)};
    }
  }
  assert.ok(Object.keys(coverage).length>0);
}else{
  const report=JSON.parse(await readFile(resolve(work,'staged-report.json')));
  coverage=report.coverage;
  assert.equal(received,report.manifest_sha256);
  assert.equal(Object.keys(report.blocked).length,0,'Staged release is incomplete');
}
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.json': 'application/json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };

function beneath(folder, rel) {
  const path = resolve(folder, rel);
  if (!path.startsWith(folder + sep)) throw new Error('Path outside the requested asset root');
  return path;
}

const server = createServer(async (request, response) => {
  const rel = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname).slice(1);
  if (rel === 'voice-check.html') {
    response.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><title>Audio verification</title>');
    return;
  }
  try {
    let assets = [beneath(project, rel), beneath(source, rel)];
    if (rel.startsWith('three/')) assets = [beneath(models, rel.slice('three/'.length))];
    if (rel.startsWith('assets/voice-remaster/')) {
      assets = [beneath(stage, rel.slice('assets/voice-remaster/'.length))];
    }
    for (const path of assets) {
      let bytes = await readFile(path).catch(() => null);
      if (!bytes) continue;
      if (rel.endsWith('.html')) {
        bytes = bytes.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/', '/three/');
      }
      response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' }).end(bytes);
      return;
    }
  } catch {
    // Malformed paths cannot resolve outside the staged assets.
  }
  response.writeHead(404).end();
});

server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.RUSTFANG_BROWSER_PATH,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-background-networking',
      '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage({ viewport: { width: 1180, height: 800 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const played = new Set();
  const callbacks = new Map();
  await page.exposeFunction('voicePlaybackComplete', (src) => {
    const file = new URL(src).pathname.split('/').at(-1);
    played.add(file);
    callbacks.get(file)?.();
  });
  await page.addInitScript(() => {
    const baseline = performance.now();
    Date.now = () => 1000 * 18 + performance.now() - baseline;

    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const src = this.currentSrc || this.src;
      if (src.includes('/assets/voice-remaster/')) {
        this.addEventListener('ended', () => { window.voicePlaybackComplete(src); }, { once: true });
      }
      return original.call(this);
    };
  });
  const origin = 'http://127.0.0.1:' + server.address().port;
  await page.goto(origin + '/index.html?hook'+(published?'&smallArenaTest&arena=Empty%20yard':''));
  await page.getByRole('button', { name: 'Skip to booth' }).click({ timeout: 120000 });
  await page.waitForFunction(() => window.__omGame?.game?.act?.speak, null, { timeout: 120000 });
  if(published)await page.evaluate(()=>{
    const g=window.__omGame.game;g.loop.stop();g.input.options.volume=.9;
  });
  const paths = await page.evaluate(async () => {
    const { loadRemaster, speechClip } = await import('/src/audio/remaster.js');
    await loadRemaster();
    return { booth: speechClip('booth-quote-0')?.file, station: speechClip('radio-id-velocity')?.file };
  });
  assert.ok(paths.booth && paths.station);
  async function ended(file) {
    if (played.has(file)) return;
    let timer;
    try {
      await new Promise((resolvePlayback, rejectPlayback) => {
        callbacks.set(file, resolvePlayback);
        timer = setTimeout(() => rejectPlayback(new Error('No media ended event for ' + file)), 90000);
      });
    } finally {
      callbacks.delete(file);
      clearTimeout(timer);
    }
  }
  await page.evaluate(() => window.__omGame.game.act.speak('Step right up!'));
  await ended(paths.booth);
  console.log('PASS booth playback');
  await page.evaluate(async () => {
    const { createRadio } = await import('/src/audio/radio.js');
    const game = window.__omGame.game;
    game.audio.mixer.wake();
    await game.audio.mixer.ctx?.resume();
    let now = 18;
    const transport = createRadio(game.audio.mixer, { ...game.input.options, station: 'velocity' }, {
      time: () => now,
    });
    transport.tune(1);
    await transport.load();
    transport.update('playing', false, false);
    now += 0.8;
    transport.update('playing', false, false);
    window.stopVoiceTransport = () => transport.dispose();
  });
  await ended(paths.station);
  console.log('PASS Velocity ident playback');
  await page.evaluate(() => window.stopVoiceTransport());
  const auditPage = await browser.newPage();
  auditPage.on('pageerror', (error) => errors.push(error.message));
  await auditPage.goto(origin + '/voice-check.html', { waitUntil: 'domcontentloaded', timeout: 90000 });
  const pairs = Object.entries(coverage).filter(([, row]) => row.decision === 'replace');
  const results = await auditPage.evaluate(async (units) => {
    const { clipUrl, loadRemaster } = await import('/src/audio/remaster.js');
    const catalog = await loadRemaster();
    const { createBank, recordings } = await import('/src/audio/bank.js');
    const { createRadioInserts } = await import('/src/audio/radio-inserts.js');
    const { DIAL } = await import('/src/config/radio.js');
    const { boothLines, RADIO_VOICE_LINES } = await import('/src/audio/voice-lines.js');
    const { LESSONS } = await import('/src/ui/training.js');
    const authored = new Map([...boothLines(LESSONS), ...RADIO_VOICE_LINES].map(({ id, text }) => [id, text]));
    const bank = catalog.recipes.size ? createBank() : null;
    if (bank) await bank.load();
    if(bank)for(const key of recordings()){
      const data=bank.get(key)?.getChannelData(0);
      if(!data?.some(x=>Math.abs(x)>.001)||!data.every(Number.isFinite))throw Error('Missing road sound '+key);
    }
    const inserts = createRadioInserts();
    const reachable = new Set();
    if (catalog.radio.size) for (const station of DIAL.slice(1)) {
      inserts.tune(station.id);
      for (let completed = 0; completed < 500; completed++) {
        inserts.completed(station.id);
        const next = inserts.take(catalog.radio);
        if (next) reachable.add(next);
      }
    }
    const verified = {};
    for (const [id, row] of units) {
      const hit = catalog[row.table].get(row.key);
      if (!hit || hit.file !== row.sha256 + '.ogg') throw new Error('Wrong runtime clip for ' + id);
      if (row.table === 'radio' && !reachable.has(hit)) throw new Error('Unreachable radio slot ' + id);
      if (row.table === 'speech' && authored.get(row.key) !== hit.text) throw new Error('Authored text changed ' + id);
      const res = await fetch(clipUrl(hit));
      if (!res.ok) throw new Error('Missing audio bytes for ' + id);
      const payload = await res.arrayBuffer();
      const hash = await crypto.subtle.digest('SHA-256', payload);
      const digest = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
      if (digest !== row.sha256) throw new Error('Wrong audio digest ' + id);
      const ctx = new OfflineAudioContext(1, 256, 48000);
      const clip = await ctx.decodeAudioData(payload);
      if (Math.abs(clip.duration - hit.seconds) > 0.025 || !clip.getChannelData(0).some((v) => Math.abs(v) > 0.001)) {
        throw new Error('Browser audio failed duration or amplitude ' + id);
      }
      if (row.table === 'recipes') {
        const rendered = bank.get(row.key)?.getChannelData(0);
        const reference = clip.getChannelData(0);
        if (rendered?.length !== reference.length || !reference.every((n, i) => Math.abs(n - rendered[i]) < 0.00001)) {
          throw new Error('The cue bank did not use the approved clip ' + id);
        }
      }
      const node = ctx.createBufferSource();
      node.buffer = clip;
      node.connect(ctx.destination);
      node.start();
      await ctx.startRendering();
      verified[id] = digest;
    }
    return verified;
  }, pairs);
  assert.deepEqual(errors, []);
  if(!published)await writeFile(resolve(work, 'passed-runtime-cases.json'), JSON.stringify({
    manifest_sha256: received, clips: results, live: ['booth-title', 'velocity-station-ident'],
  }, null, 2));
  console.log('Verified', pairs.length, published?'published clips':'staged clips');
} finally {
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
