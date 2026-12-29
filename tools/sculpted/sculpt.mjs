// Turns the game's cars and robots into sculpts: builds, checks, installs and photographs them.
//   node tools/sculpted/sculpt.mjs list                  what is done and what is left
//   node tools/sculpted/sculpt.mjs build sawtooth till-alt
//   node tools/sculpted/sculpt.mjs next 5                the next five that are left
//   node tools/sculpted/sculpt.mjs photo sawtooth        only the pictures
//   node tools/sculpted/sculpt.mjs check                 every installed sculpt again, and the tests
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync }
  from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { FORGED } from '../../src/vehicles/forged/index.js';
import { decodeMachine } from '../../src/vehicles/forged.js';
import { photograph } from './camera.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const MADE = join(ROOT, 'assets/sculpted');
const REVIEW = join(ROOT, 'tools/sculpted/review');
const SPECS = join(ROOT, 'tools/turnaround/machines');
const AT_ONCE = Math.max(1, Math.min(5, Number(process.env.SCULPT_JOBS) || 2));
// Blender started without its settings throws away files that the user's own add-ons need, so it gets a folder apart.
const OWN = { OPENBLAS_NUM_THREADS: '1', BLENDER_USER_RESOURCES: join(tmpdir(), 'rustfang-blender') };
const LIMIT = { triangles: 160000, bytes: 2.6e6, moved: 0.05 };

const plainFile = (id) => join(ROOT, 'assets/machines', `${FORGED[id].file ?? id}.rfm`);
const hasSpec = (id) => existsSync(join(SPECS, `${id.replace(/-alt$/, '').replaceAll('-', '_')}.py`));
// Two Nightmares drive a machine that belongs to somebody else; it is built once, under its owner's name.
const all = Object.keys(FORGED)
  .filter((id) => hasSpec(id) && (FORGED[id].file ?? id) === id && existsSync(plainFile(id)));
const done = () => readdirSync(MADE).filter((name) => name.endsWith('.rfm')).map((name) => name.slice(0, -4))
  .sort((a, b) => all.indexOf(a) - all.indexOf(b));
const left = () => all.filter((id) => !done().includes(id));

function findBlender() {
  if (process.env.BLENDER) return process.env.BLENDER;
  const home = 'C:/Program Files/Blender Foundation';
  const found = existsSync(home)
    ? readdirSync(home).sort().reverse().map((name) => join(home, name, 'blender.exe')) : [];
  return [...found, '/Applications/Blender.app/Contents/MacOS/Blender'].find(existsSync) ?? 'blender';
}

function run(command, args) {
  return new Promise((finish) => {
    const child = spawn(command, args, { cwd: ROOT, env: { ...process.env, ...OWN } });
    let text = '';
    child.stdout.on('data', (part) => { text += part; });
    child.stderr.on('data', (part) => { text += part; });
    child.on('error', (error) => finish({ code: 1, text: String(error) }));
    child.on('close', (code) => finish({ code, text }));
  });
}

function read(file) {
  const data = gunzipSync(readFileSync(file));
  return decodeMachine(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
}

/** The box round every part of a machine. */
function boxes(machine) {
  const out = new Map();
  for (const part of machine.parts) {
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (const { positions } of part.shape) {
      for (let i = 0; i < positions.length; i++) {
        box[i % 3] = Math.min(box[i % 3], positions[i]);
        box[3 + i % 3] = Math.max(box[3 + i % 3], positions[i]);
      }
    }
    out.set(part.name + (part.side ?? ''), box);
  }
  return out;
}

/** What is wrong with a sculpted machine, next to the ordinary one it stands in for. */
function faults(id, file) {
  const found = [];
  const sculpt = read(file);
  const before = boxes(read(plainFile(id)));
  const after = boxes(sculpt);
  for (const name of before.keys()) if (!after.has(name)) found.push(`part ${name} is missing`);
  for (const [name, box] of after) {
    const old = before.get(name);
    if (!old) { found.push(`part ${name} is new`); continue; }
    if (!box.every(Number.isFinite)) { found.push(`part ${name} is empty or broken`); continue; }
    const moved = Math.max(...box.map((edge, i) => Math.abs(edge - old[i])));
    if (moved > LIMIT.moved) found.push(`part ${name} is ${(moved * 100).toFixed(1)} cm off the original's size`);
  }
  const pieces = sculpt.parts.flatMap((part) => part.shape);
  const triangles = pieces.reduce((sum, { indices }) => sum + indices.length / 3, 0);
  if (pieces.some((piece) => piece.open?.length !== piece.indices.length)) found.push('some corners have no light');
  if (triangles > LIMIT.triangles) found.push(`${triangles} triangles, at most ${LIMIT.triangles} allowed`);
  if (statSync(file).size > LIMIT.bytes) found.push(`${statSync(file).size} bytes, at most ${LIMIT.bytes} allowed`);
  return { found, triangles };
}

/** The game shows what this file lists. It is written from what is on the disk, so never by hand. */
function announce() {
  const rows = done().map((id) => `  '${id}',\n`).join('');
  const peopleDir = join(MADE, 'people');
  const crowd = existsSync(peopleDir)
    ? readdirSync(peopleDir).filter((name) => name.endsWith('.rfc')).map((name) => name.slice(0, -4)).sort() : [];
  const lines = [];
  for (let i = 0; i < crowd.length; i += 8) {
    lines.push(`  ${crowd.slice(i, i + 8).map((id) => `'${id}'`).join(', ')},\n`);
  }
  const note = '// Written by tools/sculpted/sculpt.mjs: the machines and people that have a sculpt.';
  const crowdBlock = `\nexport const CROWD = [\n${lines.join('')}];\n`;
  writeFileSync(join(ROOT, 'src/sculpted/ready.js'), `${note}\nexport const MACHINES = [\n${rows}];${crowdBlock}`);
}

async function build(ids) {
  const work = mkdtempSync(join(tmpdir(), 'rustfang-sculpt-'));
  const queue = [...ids];
  const good = [];
  const bad = [];
  const blender = findBlender();
  async function worker() {
    for (let id = queue.shift(); id; id = queue.shift()) {
      const file = join(work, `${id}.rfm`);
      const make = (...more) => run(blender, ['-b', '--factory-startup', '--python-exit-code', '3', '-t', '4',
        '-P', join(ROOT, 'tools/sculpted/machine.py'), '--', id, file, ...more]);
      let { code, text } = await make();
      if (code === 0 && existsSync(file) &&
          (faults(id, file).triangles > LIMIT.triangles || statSync(file).size > LIMIT.bytes)) {
        ({ code, text } = await make('--light'));
      }
      if (code !== 0 || !existsSync(file)) {
        bad.push(id);
        console.log(`FAILED ${id}: Blender stopped\n${text.trim().split('\n').slice(-12).join('\n')}`);
        continue;
      }
      const { found, triangles } = faults(id, file);
      if (found.length) {
        bad.push(id);
        console.log(`FAILED ${id}, not installed:\n  ${found.join('\n  ')}`);
        continue;
      }
      copyFileSync(file, join(MADE, `${id}.rfm`));
      good.push(id);
      console.log(`built ${id}: ${triangles} triangles, ${Math.round(statSync(file).size / 1024)} KB`);
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  rmSync(work, { recursive: true, force: true });
  announce();
  return { good, bad };
}

async function photo(ids) {
  mkdirSync(REVIEW, { recursive: true });
  const troubles = await photograph(ROOT, REVIEW, ids);
  for (const id of ids) {
    if (troubles[id]?.length) console.log(`FAILED ${id} in the game:\n  ${troubles[id].join('\n  ')}`);
    else console.log(`LOOK AT tools/sculpted/review/${id}.jpg and ${id}-change.jpg`);
  }
  return ids.filter((id) => troubles[id]?.length);
}

async function check() {
  const wrong = [];
  for (const id of done()) {
    const { found } = faults(id, join(MADE, `${id}.rfm`));
    if (found.length) { wrong.push(id); console.log(`FAILED ${id}:\n  ${found.join('\n  ')}`); }
  }
  console.log(`${done().length - wrong.length} of ${done().length} sculpts match their originals`);
  const tests = ['tools/check.mjs', 'tools/test-sculpted.mjs', 'tools/machines/test-forged.mjs'];
  const results = await Promise.all(tests.map((test) => run(process.execPath, [test])));
  results.forEach(({ code, text }, i) => {
    console.log(`${code ? 'FAILED' : 'passed'} ${tests[i]}`);
    if (code) console.log(text.trim().split('\n').slice(-15).join('\n'));
    if (code) wrong.push(tests[i]);
  });
  return wrong;
}

const [command, ...rest] = process.argv.slice(2);
const names = command === 'next' ? left().slice(0, Number(rest[0] ?? 5)) : rest;
const strange = ['build', 'photo'].includes(command) ? names.filter((id) => !all.includes(id)) : [];
if (strange.length) {
  console.log(`No such machine: ${strange.join(', ')}. Run "list" for the names.`);
  process.exitCode = 1;
} else if (command === 'list') {
  console.log(`done (${done().length}): ${done().join(' ')}\n\nleft (${left().length}): ${left().join(' ')}`);
} else if (command === 'build' || command === 'next') {
  const { good, bad } = await build(names);
  const dark = good.length && !process.env.SCULPT_SKIP_PHOTOS ? await photo(good) : [];
  console.log(`${good.length} built, ${bad.length + dark.length} failed, ${left().length} left`);
  process.exitCode = bad.length + dark.length ? 1 : 0;
} else if (command === 'photo') {
  // Allow a photo batch to run while other verified builds are still being installed.
  if (names.every(name => done().includes(name))) announce();
  process.exitCode = (await photo(names)).length ? 1 : 0;
} else if (command === 'check') {
  process.exitCode = (await check()).length ? 1 : 0;
} else {
  console.log('Use: list | build NAME... | next COUNT | photo NAME... | check');
  process.exitCode = 1;
}
