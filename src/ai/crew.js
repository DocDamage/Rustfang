// Every bot in a match, sharing one map of the streets.
import { createBrain, lookAgain, think } from './brain.js';
import { createStreets, mapStreets } from './streets.js';

export function createCrew(world, bots, level) {
  const streets = createStreets(world);
  const brains = bots.map((f) => createBrain(f, level, streets, world.rng));
  for (const brain of brains) brain.brains = brains;
  let shape = world.ruin?.shape ?? 0;

  return {
    brains,
    streets,
    commands: brains.map((brain) => brain.hands.cmd),
    /** Fills every bot's command for the coming tick. */
    think() {
      const now = world.ruin?.shape ?? 0;
      if (now !== shape) {
        shape = now;
        mapStreets(streets, world);
        brains.forEach(lookAgain);
      }
      for (const brain of brains) think(brain, world);
    },
  };
}
