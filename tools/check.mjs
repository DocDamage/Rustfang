// Project rules: file length, line length, broken or circular imports, leftovers. Run: node tools/check.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_LINES = 299;
const DOC_LINES = 450;
const JSON_LINES = 4096;
const MAX_WIDTH = 120;
const TEXT = /\.(js|mjs|html|css|md|json)$/;
const CODE = /\.(js|mjs|html|css)$/;
// Written by the studio that hosts the project, not by the project itself.
const SKIP = new Set(['game.json', 'node_modules', 'trailer', 'assets', '.git']);
// The brief for the expansion, kept as it was handed over.
const BRIEFS = new Set(['EXPANSION-DEVELOPMENT-SPEC.md']);
const LEFTOVER = new RegExp(['TO' + 'DO', 'FIX' + 'ME', 'X' + 'XX'].join('|'));

const problems = [];
const files = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || BRIEFS.has(name) || name.startsWith('.')) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (TEXT.test(name)) files.push(full);
  }
}

const show = (file) => path.relative(ROOT, file).replaceAll('\\', '/');
const graph = new Map();

// Preserve the distributed sources and license notices. An edited copy needs an explicit review.
const VENDOR = new Map([
  ['src/vendor/cannon-es/cannon-es.js', 'f0700cbd3a482954949b9d58c1b0f76dcc74767750297647a39d8c40dd63d37c'],
  ['src/vendor/polygon-clipping/polygon.js', '2199cd2c0fe2015c3a78ed3c0277bbed59a46debcfc0ac4c352e8eb6482c8d91'],
]);

// Only pure serialized values qualify. Keep checking code, comments and imports in the same modules.
const MESH = /^src\/vehicles\/blender-mesh\/(?!index\.js$)[\w-]+\.js$/;
const MAP = /^src\/stages\/crossroads\/(alignments|connections|links|meriden-data)\.js$/;
function dataLine(file, line) {
  const mesh = MESH.test(file);
  if (!mesh && !MAP.test(file)) return false;
  const literal = mesh ? /^export default (\{.*\});$/ : /^export const \w+=(\[.*\]);$/;
  const match = literal.exec(line);
  if (!match) return false;
  try {
    const data = JSON.parse(match[1]);
    if (mesh) return Array.isArray(data.shells) && !!data.palette && !!data.parts && typeof data.reference === 'string';
    return Array.isArray(data) && data.length > 0 && data.every(row => Array.isArray(row) || Number.isFinite(row));
  } catch {
    return false;
  }
}

function importsOf(source) {
  const found = [];
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])([^'"]+)\1/g;
  for (const match of source.matchAll(pattern)) found.push(match[2]);
  return found;
}

function checkFile(file) {
  const source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  const name = show(file);
  const lines = source.replace(/\n$/, '').split('\n');
  const vendor = VENDOR.get(name);
  if (vendor && createHash('sha256').update(source).digest('hex') !== vendor) {
    problems.push(`${name}: changed vendor source, verify the upstream release and license`);
  }
  if (name.endsWith('.json')) {
    try { JSON.parse(source); }
    catch (error) { problems.push(`${name}: invalid JSON: ${error.message}`); }
  }
  const limit = name.endsWith('.md') ? DOC_LINES : name.endsWith('.json') ? JSON_LINES : MAX_LINES;
  if (!vendor && lines.length > limit) problems.push(`${name}: ${lines.length} lines (limit ${limit})`);
  if (!CODE.test(file)) return;
  if (!vendor) lines.forEach((line, i) => {
    if (line.length > MAX_WIDTH && !dataLine(name, line)) {
      problems.push(`${name}:${i + 1}: ${line.length} characters wide`);
    }
    if (LEFTOVER.test(line)) problems.push(`${show(file)}:${i + 1}: unfinished work marker`);
  });
  if (!/\.m?js$/.test(file)) return;
  const local = [];
  for (const spec of importsOf(source)) {
    if (!spec.startsWith('.')) continue;
    const target = path.resolve(path.dirname(file), spec);
    if (existsSync(target)) local.push(target);
    else problems.push(`${show(file)}: broken import ${spec}`);
  }
  graph.set(file, local);
}

function findCycles() {
  const state = new Map();
  const visit = (file, trail) => {
    if (state.get(file) === 'done') return;
    if (state.get(file) === 'open') {
      problems.push(`circular import: ${[...trail.slice(trail.indexOf(file)), file].map(show).join(' > ')}`);
      return;
    }
    state.set(file, 'open');
    for (const next of graph.get(file) ?? []) visit(next, [...trail, file]);
    state.set(file, 'done');
  };
  for (const file of graph.keys()) visit(file, []);
}

walk(ROOT);
for (const name of VENDOR.keys()) {
  if (!existsSync(path.join(ROOT, name))) problems.push(`${name}: missing vendor source`);
}
files.forEach(checkFile);
findCycles();
if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} files`);
  process.exit(1);
}
console.log(`OK: ${files.length} files checked, no broken or circular imports`);
