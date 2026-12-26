// Many simulated matches at once, one process per core or so: who wins, how long it takes, and when the city goes.
// Run: node tools/balance.mjs [matches] [level 0-2] [first seed] [novice]
// With `novice`, the first fighter is a person who is hopelessly outmatched, which shows how long they get to play.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { createReport } from './harness.mjs';
import { playMatch } from './matches.mjs';

const [, file, count = 180, level = 1, seed = 1, who = '', worker = ''] = process.argv;
const NOVICE = { react: 0.9, aim: 0.25, wits: 0.05 };
function middle(list) {
  const sorted = [...list].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

if (worker) {
  for (let i = 0; i < Number(count); i++) {
    const novice = who === 'novice';
    const m = playMatch(Number(seed) + i, Number(level), undefined, novice ? NOVICE : null);
    const expected = novice ? m.world.fighters[0] : null;
    if (m.world.hero !== expected) throw new Error('Unexpected player protection in balance run');
    console.log(JSON.stringify({ winner: m.winner, time: m.time, stuck: m.snags.worst, cases: m.snags.cases,
      broken: m.broken, ...m.tale }));
  }
} else {
  const total = Number(count);
  if (!Number.isSafeInteger(total) || total < 1) throw new Error('Expected a positive match count');
  const hands = Math.max(1, Math.min(total, 12, availableParallelism() - 6));
  const parts = await Promise.all(Array.from({ length: hands }, (_, i) => new Promise((done, reject) => {
    const first = Math.floor(i * total / hands);
    const size = Math.floor((i + 1) * total / hands) - first;
    const child = spawn(process.execPath, [file, size, level, Number(seed) + first, who || 'bots', 'worker'],
      { stdio: ['ignore', 'pipe', 'inherit'] });
    let text = '';
    child.stdout.on('data', (d) => { text += d; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) reject(new Error(`Simulation worker ${i} exited with code ${code}`));
      else done(text.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line)));
    });
  })));
  const all = parts.flat();
  const { check, finish } = createReport('balance');
  const add = (key) => all.reduce((n, m) => n + m[key], 0);
  const per = (key) => (add(key) / all.length).toFixed(2);
  console.log(`${all.length} matches at level ${level}`);
  check('all simulations returned', all.length === total);
  console.log('mean duration:', per('time'), 'seconds');
  const times = all.map((m) => m.time);
  console.log(`length: middle ${middle(times).toFixed(0)} s, shortest ${Math.min(...times).toFixed(0)}, longest ${
    Math.max(...times).toFixed(0)}`);
  if (who === 'novice') {
    const stays = all.map((m) => m.heroOut || m.end);
    console.log('novice wins:', all.filter((m) => m.winner && !m.heroOut).length);
    check('the novice lasts at least five minutes', Math.min(...stays) >= 300,
      `median ${middle(stays).toFixed(0)} s, minimum ${Math.min(...stays).toFixed(1)} s`);
  } else {
    // Compare evenly matched bots. Each fighter's denominator is the number of bouts they entered.
    for (const id of FIGHTER_IDS) {
      const played = all.filter((m) => id in m.lasted);
      if (!played.length) {
        check(`${id} participated`, false, 'increase the number of matches');
        continue;
      }
      const wins = played.filter((m) => m.winner === id).length;
      const share = wins / played.length;
      const of = (key) => (played.reduce((n, m) => n + (m[key][id] ?? 0), 0) / played.length).toFixed(1);
      const rate = `${wins}/${played.length} (${(share * 100).toFixed(1)}%)`;
      check(`${id} wins between 10% and 25%`, share >= 0.1 && share <= 0.25,
        `${rate}  dealt ${of('dealt')}  taken ${of('taken')}  kills ${of('kills')}  swims ${of('splashed')}`
        + `  lasted ${of('lasted')} s`);
    }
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
  const unfinished = all.flatMap((m, i) => m.winner ? [] : [Number(seed) + i]);
  check('every match ends', !unfinished.length, unfinished.length ? 'seeds ' + unfinished.join(', ') : '');
  finish();
}
