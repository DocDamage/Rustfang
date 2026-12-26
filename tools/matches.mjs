// Plays whole matches with bots only and reports how they went: node tools/matches.mjs [matches] [level] [seed]
import { randomParts } from '../src/build/builds.js';
import { randomSign } from '../src/build/signature.js';
import { dress } from '../src/build/dress.js';
import { createCrew } from '../src/ai/crew.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { cityPlan } from '../src/core/places.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { createReport } from './harness.mjs';
import { keepTale } from './tale.mjs';

const LIMIT = 1800; // seconds
const COUNTED = ['flip', 'stick', 'swing', 'hit', 'shield', 'dodge', 'parry', 'break', 'reflect', 'pickup', 'super',
  'jump', 'blast', 'bullet', 'wallSlam', 'recover', 'shattered', 'blocked', 'slipShot', 'towerFell', 'smashed',
  'torn', 'loosened', 'fitted', 'soaked', 'trapped', 'pricked', 'bleeding', 'ablaze', 'overheat'];

function watch(world) {
  const count = {};
  const names = new Set();
  const damage = {};
  const on = world.events.on.bind(world.events);
  for (const name of COUNTED) on(name, () => { count[name] = (count[name] ?? 0) + 1; });
  on('hit', (h) => {
    if (h.attacker.combo?.name) names.add(h.attacker.combo.name);
    const kind = h.shot ? 'shots' : h.attacker.super?.on || h.damage > 38 ? 'super' : 'blows';
    damage[kind] = (damage[kind] ?? 0) + h.damage;
  });
  return { count, names, damage };
}

/** Where a bot has been lately, to catch any that stay stuck. */
function snagWatch(seed) {
  const spots = new Map();
  let worst = 0;
  const cases = [];
  return {
    see(brains, now) {
      for (const { f, hands: { cmd } } of brains) {
        const s = spots.get(f) ?? { x: 0, y: 0, z: 0, at: now };
        const wants = cmd.throttle > 0.3 || cmd.brake > 0.3 || Math.hypot(cmd.moveX, cmd.moveY) > 0.4;
        const { x, y, z } = f.body;
        const busy = f.state !== 'ok' || f.attack.move || f.super.on;
        if (!f.alive || !wants || busy || Math.hypot(x - s.x, y - s.y, z - s.z) > 2) {
          spots.set(f, { x, y, z, at: now });
          continue;
        }
        if (now - s.at > worst) worst = now - s.at;
        if (now - s.at > 2 && !s.told) {
          s.told = true;
          const spot = [x, y, z].map((v) => v.toFixed(1));
          cases.push(`match ${seed} at ${now.toFixed(0)} s: ${f.def.id} ${f.form} ${spot}`);
        }
      }
    },
    get worst() { return worst; },
    cases,
  };
}

/** `player`, when there is one, is how the first fighter reacts and aims, and the others treat it as a person. */
export function playMatch(seed, level, first = FIGHTER_IDS[seed % FIGHTER_IDS.length], player = null,
  partsFor = (_, world) => randomParts(world.rng)) {
  const world = createWorld(seed);
  addFighter(world, first);
  if (!player) world.hero = null;
  startBout(world, cityPlan(), rivalsOf(first, world.rng), level, (id) => partsFor(id, world),
    (id) => randomSign(id, world.rng));
  dress(world.fighters[0], first, player ? undefined : partsFor(first, world), undefined,
    player ? undefined : randomSign(first, world.rng));
  const seen = watch(world);
  const tale = keepTale(world);
  const crew = createCrew(world, world.fighters, level);
  if (player) {
    crew.brains[0].level = player;
    crew.brains[0].f.aimError = player.aim;
  }
  const snags = snagWatch(seed);
  let broken = false;
  while (world.bout.phase !== 'over' && world.time < LIMIT) {
    crew.think();
    stepWorld(world, crew.commands);
    snags.see(crew.brains, world.time);
    broken ||= world.fighters.some((f) => !Number.isFinite(f.body.x + f.body.y + f.body.z + f.armor)
      || f.body.y < -200);
  }
  if (world.bout.winner) tale.lasted[world.bout.winner.def.id] = tale.end;
  return { world, seen, snags, broken, tale, time: world.time, winner: world.bout.winner?.def.id };
}

if (process.argv[1]?.endsWith('matches.mjs')) {
  const [matches, level, seed] = [process.argv[2] ?? 3, process.argv[3] ?? 1, process.argv[4] ?? 1].map(Number);
  const report = createReport('matches');
  for (let i = 0; i < matches; i++) {
    const began = Date.now();
    const m = playMatch(seed + i, level);
    const detail = Object.entries(m.seen.count).map(([k, v]) => `${k} ${v}`).join(', ');
    console.log(`match ${i + 1}: ${m.winner} won after ${m.time.toFixed(0)}s (${Date.now() - began} ms)`);
    console.log(`  ${detail}\n  combos: ${[...m.seen.names].join(', ')}`);
    console.log(`  damage: ${Object.entries(m.seen.damage).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', ')}`);
    report.check('one fighter is left standing', m.world.bout.phase === 'over' && Boolean(m.winner));
    report.check('nobody leaves the world or turns into nonsense', !m.broken);
    report.check('no bot stays stuck for two seconds', m.snags.worst <= 2,
      `${m.snags.worst.toFixed(2)}s ${m.snags.cases}`);
  }
  report.finish();
}
