// Reproduce a six-machine bout and break down its offensive output. Run with a seed and optional arena name.
import { createCrew } from '../src/ai/crew.js';
import { venue, VENUES } from '../src/arena/venues.js';
import { randomParts } from '../src/build/builds.js';
import { randomSign } from '../src/build/signature.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { isUltimate } from '../src/config/kits.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { cityPlan } from '../src/core/places.js';
import { createWorld, addFighter, stepWorld } from '../src/core/sim.js';
import { dress } from '../src/build/dress.js';

const seed = Number(process.argv[2] || 4321);
const name = process.argv[3];
for (let i = 0; i < (name ? 1 : 2); i++) {
  const first = FIGHTER_IDS[seed % FIGHTER_IDS.length];
  const w = createWorld(seed + i);
  addFighter(w, first);
  w.hero = null;
  const lineup = name ? rivalsOf(first, w.rng) : FIGHTER_IDS.filter((_, j) => j % 2 === i);
  const place = VENUES.includes(name) ? venue(name, 'Environmental chaos') : cityPlan();
  const id = lineup[0];
  dress(w.fighters[0], id, randomParts(w.rng), undefined, randomSign(id, w.rng));
  startBout(w, place, name ? [...lineup.slice(1), first] : lineup.slice(1), 1, () => randomParts(w.rng),
    (who) => randomSign(who, w.rng));
  const crew = createCrew(w, w.fighters, 1);
  const stats = new Map(w.fighters.map((f) => [f, { id: f.def.id, car: 0, bot: 0, flips: 0, supers: 0, ults: 0,
    moves: 0, attacks: 0, normal: 0, weapon: 0, special: 0, ultimate: 0, trick: 0, points: 0 }]));
  w.events.on('flip', (f) => { if (stats.has(f)) stats.get(f).flips++; });
  w.events.on('super', (f) => { stats.get(f).supers++; });
  w.events.on('ultimate', ({ by }) => { stats.get(by).ults++; });
  w.events.on('carMove', ({ by }) => { stats.get(by).moves++; });
  w.events.on('swing', ({ by }) => { if (stats.has(by)) stats.get(by).attacks++; });
  w.events.on('hit', ({ attacker: a, damage, shot }) => {
    if (!stats.has(a)) return;
    const key = isUltimate(a.super.on) ? 'ultimate' : a.super.on ? 'special' : a.tactic.on ? 'trick'
      : shot ? 'weapon' : 'normal';
    stats.get(a)[key] += damage;
  });
  let worst = 0;
  while (w.time < 1800 && w.bout.phase !== 'over') {
    crew.think();
    stepWorld(w, crew.commands);
    for (const [f, row] of stats) {
      const b = f.body;
      if (!Number.isFinite(b.x + b.y + b.z + f.armor) || b.y < -200) throw Error('Bad pose for ' + row.id);
      if (f.alive) row[f.form === 'car' ? 'car' : 'bot'] += 1 / 60;
      if (w.show) row.points = w.show.scores.get(f)?.points ?? 0;
    }
    if (w.show) worst = Math.max(worst, w.targets.length - w.fighters.length);
  }
  console.log(place.name, seed + i, Math.round(w.time), 's', w.bout.winner?.def.id ?? 'unfinished',
    'waves', w.show?.waves ?? 0, 'peak extras', worst);
  console.log('Lives left', w.fighters.map((f) => f.lives));
  console.table([...stats.values()].map((row) =>
    Object.fromEntries(Object.entries(row).map(([k, v]) => [k, k === 'id' ? v : Math.round(v)]))));
  if (!w.bout.winner) process.exitCode = 1;
}
