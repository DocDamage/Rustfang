// Starting and ending matches: who fights, where they stand, and going back to practice afterwards.
import { initMode } from '../modes/state.js';
import { dress } from '../build/dress.js';
import { BOUT } from '../config/bout.js';
import { FIGHTER_IDS } from '../config/fighters.js';
import { groundAt } from '../physics/queries.js';
import { createBout } from './bout.js';
import { createFighter } from './fighter.js';
import { addFighter, placeFighter, setPlace } from './sim.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

function startOf(world, i) {
  if (world.fighters.length === 1) {
    const { x, z, yaw } = world.place.spawn;
    return [x, z, yaw];
  }
  const starts = world.bout?.stageStarts ?? world.place.plan?.starts;
  if (starts) return starts[i % starts.length];
  const angle = (i / world.fighters.length) * Math.PI * 2;
  const [x, z] = [Math.sin(angle) * BOUT.spread, Math.cos(angle) * BOUT.spread];
  return [x, z, angle + Math.PI];
}

/** Puts everyone at a starting spot, whole and with a full tank. */
function lineUp(world) {
  const { bout } = world;
  const turn = Math.floor(world.rng.next() * world.fighters.length);
  world.fighters.forEach((f, i) => {
    const [x, z, yaw] = startOf(world, (i + turn) % world.fighters.length);
    const { y } = groundAt(world.colliders, x, z, 1000, 0, 0.5, ground);
    const { build, paint } = f;
    // Nothing carries over from before, and everybody has their own parts back.
    Object.assign(f, createFighter(f.def, x, y, z, yaw), { kills: 0, lives: BOUT.lives, build, paint });
    placeFighter(world, f, x, y, z, yaw);
    f.super.charge = 0;
  });
  Object.assign(bout, { phase: 'countdown', clock: 0, left: world.fighters.length, winner: null, order: [] });
}

/** Everyone the first fighter has to beat: one of each of the others. */
export const rivalsOf = (id) => FIGHTER_IDS.filter((other) => other !== id);

/**
 * Starts a match in `place` between the fighter already here and one of each of `rivals`. `partsFor` picks what each
 * of those brings; without it they come as they are.
 */
export function startBout(world, place, rivals, level, partsFor = () => undefined, rules = null) {
  world.fighters.length = 1;
  world.bout = createBout(level);
  world.bout.setup = rules;
  for (const id of rivals) dress(addFighter(world, id, { x: 0, z: 0, yaw: 0 }), id, partsFor(id));
  setPlace(world, place);
  if(place.plan?.startDistricts?.length)world.bout.stageStarts=world.rng.pick(place.plan.startDistricts);
  lineUp(world);
  if (rules) initMode(world, rules);
  world.events.emit('bout', world.bout);
}

/** Back to one fighter and the dummies. */
export function endBout(world, place = world.place) {
  world.bout = null;
  world.fighters.length = 1;
  setPlace(world, place);
}
