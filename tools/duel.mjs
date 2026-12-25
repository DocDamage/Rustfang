// Two bots, one against one. Either can be kept in a single form, to see what flipping is worth.
import { createCrew } from '../src/ai/crew.js';
import { BOT, CAR } from '../src/core/fighter.js';
import { ACT } from '../src/core/input/actions.js';
import { startBout } from '../src/core/line-up.js';
import { addFighter, createWorld, placeFighter, stepWorld } from '../src/core/sim.js';
import { blockPlan } from './fixtures/block.mjs';

const LIMIT = 500; // seconds
const LULL = 3.5; // seconds without a scratch that count as a break in the fighting

/** A world with two fighters facing each other across a crossing and nobody else in it. */
export function faceOff(seed, ids = ['hellblock', 'hellblock'], gap = 24) {
  const world = createWorld(seed, blockPlan());
  addFighter(world, ids[0]);
  startBout(world, blockPlan(), [ids[1]], 1);
  const [a, b] = world.fighters;
  placeFighter(world, a, 0, 0, -gap / 2, 0);
  placeFighter(world, b, 0, 0, gap / 2, Math.PI);
  world.bout.phase = 'fight';
  return { world, a, b };
}

export function duel(seed, { only = '', ids } = {}) {
  const { world, a, b } = faceOff(seed, ids, 60);
  world.hero = null;
  if (only === BOT) {
    a.form = BOT;
    a.flip.p = 1;
  }
  const crew = createCrew(world, world.fighters, 1);
  let last = -100;
  let fought = 0; // seconds of actual fighting
  const armor = [a.armor, b.armor];
  while (a.alive && b.alive && world.time < LIMIT) {
    crew.think();
    if (only) {
      crew.commands[0].pressed &= ~ACT.transform;
      crew.commands[0].held &= ~ACT.transform;
    }
    stepWorld(world, crew.commands);
    world.fighters.forEach((f, i) => {
      if (f.armor < armor[i]) {
        if (last > 0) fought += Math.min(LULL, world.time - last);
        last = world.time;
      }
      armor[i] = f.armor;
    });
  }
  return { won: b.alive ? (a.alive ? '' : 'b') : 'a', fought, time: world.time, left: [a.armor, b.armor] };
}

export { BOT, CAR };
