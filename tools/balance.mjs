// Many simulated matches at once, one process per core or so: who wins, how long it takes, and when the city goes.
// Run: node tools/balance.mjs [matches] [level 0-2] [first seed] [novice]
// With `novice`, the first fighter is a person who is hopelessly outmatched, which shows how long they get to play.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { createReport } from './harness.mjs';
import { playMatch } from './matches.mjs';

const [, file, count = 180, level = 1, seed = 1, who = '', worker = ''] = process.argv;
const NOVICE = { react: 0.9, aim: 0.25, wits: 0.05 };
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? NaN;

if (worker) {
  for (let i = 0; i < Number(count); i++) {
    // Everybody gets to start in every spot equally often.
    const m = playMatch(Number(seed) + i, Number(level), FIGHTER_IDS[(Number(seed) + i) % FIGHTER_IDS.length],
      who === 'novice' ? NOVICE : null);
    console.log(JSON.stringify({ winner: m.winner, time: m.time, stuck: m.snags.worst, cases: m.snags.cases,
      broken: m.broken, ...m.tale }));
  }
} else {
  const hands = Math.max(1, Math.min(12, availableParallelism() - 6));
  const each = Math.ceil(Number(count) / hands);
  const parts = await Promise.all(Array.from({ length: hands }, (_, i) => new Promise((done) => {
    const child = spawn(process.execPath, [file ?? fileURLToPath(import.meta.url), each, level,
      Number(seed) + i * each, who || 'bots', 'worker'], { stdio: ['ignore', 'pipe', 'inherit'] });
    let text = '';
    child.stdout.on('data', (d) => { text += d; });
    child.on('close', () => done(text.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line))));
  })));
  const all = parts.flat();
  const { check, finish } = createReport('balance');
  const add = (key) => all.reduce((n, m) => n + m[key], 0);
  const per = (key) => (add(key) / all.length).toFixed(2);
  console.log(`${all.length} matches at level ${level}`);
  check('all simulations returned', all.length === hands * each);
  console.log('mean duration:', per('time'), 'seconds');
  for (const id of FIGHTER_IDS) {
    // Nobody is in every match: only the ones it was in count.
    const played = all.filter((m) => id in m.lasted);
    const share = played.filter((m) => m.winner === id).length / played.length;
    const of = (key) => (played.reduce((n, m) => n + (m[key][id] ?? 0), 0) / played.length).toFixed(1);
    check(`${id} wins between 10% and 25%`, share >= 0.1 && share <= 0.25, `${(share * 100).toFixed(1)}%  dealt ${
      of('dealt')}  taken ${of('taken')}  kills ${of('kills')}  swims ${of('splashed')}  lasted ${of('lasted')} s`);
  }
  const times = all.map((m) => m.time);
  console.log(`length: middle ${middle(times).toFixed(0)} s, shortest ${Math.min(...times).toFixed(0)}, longest ${
    Math.max(...times).toFixed(0)}`);
  if (who === 'novice') {
    const stays = all.map((m) => m.heroOut || m.time);
    console.log(`the novice: in it for ${middle(stays).toFixed(0)} s, at least ${Math.min(...stays).toFixed(0)}, won ${
      all.filter((m) => !m.heroOut).length}`);
  }
  const towers = all.map((m) => m.tower).filter((t) => t !== null);
  console.log(`first tower: middle ${middle(towers).toFixed(0)} s, in ${towers.length} of ${all.length} matches`);
  console.log(`first one out: middle ${middle(all.map((m) => m.out)).toFixed(0)} s, soonest ${
    Math.min(...all.map((m) => m.out)).toFixed(0)}`);
  console.log(`first loss: middle ${middle(all.map((m) => m.first)).toFixed(0)} s`);
  console.log(`per match: towers ${per('towers')}, blocks ${per('blocks')}, swims ${
    per('splashes')}, finishers ${per('finished')}, people caught ${per('caught')}, fired ${per('shotOff')}, hit ${
    per('meatHits')}`);
  check('nobody leaves the world', all.every((m) => !m.broken));
  check('no bot stays stuck for two seconds', all.every((m) => m.stuck <= 2),
    `worst ${Math.max(...all.map((m) => m.stuck)).toFixed(2)} s, ${all.filter((m) => m.stuck > 2).length} matches`);
  const cases = all.flatMap((m) => m.cases);
  if (cases.length) console.log(`  ${cases.slice(0, 14).join('\n  ')}`);
  check('every match ends', all.every((m) => m.winner));
  finish();
}
