// Pits builds against each other, one against one, and says which parts and which whole builds win too often.
// Both sides are the same fighter, so only the parts count. Run: node tools/builds.mjs [duels] [seed] [build]
//   `build` is a list of parts joined with +, to try one build against random ones.
import { randomParts, tidyParts } from '../src/build/builds.js';
import { dress } from '../src/build/dress.js';
import { createCrew } from '../src/ai/crew.js';
import { FIGHTER_IDS } from '../src/config/fighters.js';
import { PARTS, SLOTS } from '../src/config/parts.js';
import { createRng } from '../src/core/rng.js';
import { stepWorld } from '../src/core/sim.js';
import { faceOff } from './duel.mjs';

const LIMIT = 400; // seconds, after which whoever has more of their armor left has won

/** Returns 1 when the first build wins, 0 when the second does, and the seconds it took. */
export function fight(seed, id, one, two) {
  const { world, a, b } = faceOff(seed, [id, id], 60);
  world.hero = null;
  dress(a, id, one);
  dress(b, id, two);
  const crew = createCrew(world, world.fighters, 1);
  while (a.alive && b.alive && world.time < LIMIT) {
    crew.think();
    stepWorld(world, crew.commands);
  }
  const share = (f) => (f.alive ? f.armor / f.def.armor : 0);
  return { won: share(a) > share(b) ? 1 : 0, time: world.time };
}

function main() {
  const [duels, seed] = [Number(process.argv[2] ?? 60), Number(process.argv[3] ?? 1)];
  const named = (process.argv[4] ?? '').split('+').filter((id) => PARTS[id]);
  const fixed = named.length ? tidyParts(Object.fromEntries(named.map((id) => [PARTS[id].slot, id]))) : null;
  const rng = createRng(seed * 7919);
  const tally = new Map();
  const count = (key, won) => {
    const row = tally.get(key) ?? tally.set(key, [0, 0]).get(key);
    row[0] += won;
    row[1] += 1;
  };
  for (let i = 0; i < duels; i++) {
    const id = FIGHTER_IDS[i % FIGHTER_IDS.length];
    const [one, two] = [fixed ?? randomParts(rng), randomParts(rng)];
    // Turn and turn about, so that neither side of the street is worth anything.
    const swap = i % 2 === 1;
    const { won, time } = swap ? fight(seed * 1000 + i, id, two, one) : fight(seed * 1000 + i, id, one, two);
    const first = swap ? 1 - won : won;
    if (process.env.RAW) console.log(JSON.stringify([id, one, two, first, Math.round(time)]));
    if (fixed) count('this build', first);
    else for (const slot of SLOTS) {
      if (one[slot] === two[slot]) continue;
      count(one[slot] ?? `no ${slot}`, first);
      count(two[slot] ?? `no ${slot}`, 1 - first);
    }
  }
  if (process.env.RAW) return;
  for (const [key, [won, all]] of [...tally].sort(([, a], [, b]) => b[0] / b[1] - a[0] / a[1])) {
    console.log(`${key.padEnd(14)} ${((won / all) * 100).toFixed(1).padStart(5)}%  of ${all}`);
  }
}

main();
