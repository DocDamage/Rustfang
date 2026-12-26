// Project rules: file length, line length, broken or circular imports, leftovers. Run: node tools/check.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_LINES = 299;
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

function importsOf(source) {
  const found = [];
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])([^'"]+)\1/g;
  for (const match of source.matchAll(pattern)) found.push(match[2]);
  return found;
}

function checkFile(file) {
  const source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  const lines = source.replace(/\n$/, '').split('\n');
  if (lines.length > MAX_LINES) problems.push(`${show(file)}: ${lines.length} lines (limit ${MAX_LINES})`);
  if (!CODE.test(file)) return;
  lines.forEach((line, i) => {
    if (line.length > MAX_WIDTH) problems.push(`${show(file)}:${i + 1}: ${line.length} characters wide`);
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
files.forEach(checkFile);
findCycles();
if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} files`);
  process.exit(1);
}
console.log(`OK: ${files.length} files, all under ${MAX_LINES + 1} lines, no broken or circular imports`);
