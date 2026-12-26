// Stock kits on the existing test block. Swap start positions for every pair, using the same seed.
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { ALL_IDS } from '../src/config/fighters.js';
import { createCrew } from '../src/ai/crew.js';
import { stepWorld } from '../src/core/sim.js';
import { faceOff } from './duel.mjs';

const ids = ALL_IDS;
const matches = ids.flatMap((a, i) => ids.slice(i + 1).flatMap((b) => [[a, b], [b, a]]));
function play(index, seed) {
  const pair = matches[index];
  const { world, a, b } = faceOff(seed + (index >> 1), pair, 32);
  world.hero = null;
  world.pickups.length = 0; // Compare stock kits without repeated armor refills.
  const crew = createCrew(world, world.fighters, 1);
  const stats = [a, b].map((f) => ({ id: f.def.id, wins: 0, losses: 0, attacks: 0, guards: 0, damage: 0, robot: 0 }));
  function row(f) { return f === a ? stats[0] : stats[1]; }
  world.events.on('swing', ({ by }) => row(by).attacks++);
  world.events.on('shield', (f) => row(f).guards++);
  world.events.on('hit', ({ attacker, damage }) => {
    if (attacker === a || attacker === b) row(attacker).damage += damage;
  });
  while (a.alive && b.alive && world.tick < 60 * 150) {
    crew.think();
    stepWorld(world, crew.commands);
    for (const f of world.fighters) {
      if (f.form === 'robot') row(f).robot++;
      assert(Number.isFinite(f.body.x + f.body.y + f.body.z + f.armor), pair.join('/'));
    }
  }
  for (const [i, f] of world.fighters.entries()) {
    stats[i].wins = Number(f.alive && !world.fighters[1 - i].alive);
    stats[i].losses = Number(!f.alive && world.fighters[1 - i].alive);
    stats[i].robot = 100 * stats[i].robot / world.tick;
  }
  return stats;
}

if (!isMainThread) {
  const { start, size, seed } = workerData;
  const out = [];
  for (let i = start; i < matches.length; i += size) out.push(...play(i, seed));
  parentPort.postMessage(out);
} else {
  const size = Math.min(4, Math.max(1, availableParallelism() - 2));
  const seed = Number(process.argv[2] ?? 1000);
  const results = await Promise.all(Array.from({ length: size }, (_, start) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { start, size, seed } });
    worker.on('error', reject);
    worker.on('message', resolve);
  })));
  const rounds = results.flat();
  const scores = ids.map((id) => {
    const subset = rounds.filter((s) => s.id === id);
    assert.equal(subset.length, 2 * (ids.length - 1));
    const total = (key) => subset.reduce((sum, s) => sum + s[key], 0);
    const mean = (key) => Math.round(total(key) / subset.length);
    return [id, total('wins'), total('losses'), mean('robot'), mean('attacks'), mean('guards'), mean('damage')];
  });
  console.log(matches.length, 'duels starting at seed', seed);
  console.log('Fighter, wins, losses, robot %, attacks, guards and damage per duel');
  for (const row of scores.sort((a, b) => b[1] - a[1])) console.log(row.join(' '));
}
