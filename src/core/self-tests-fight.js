// Quick checks of the fight itself: weapons, shields, supers, and a whole match between bots.
import { createCrew } from '../ai/crew.js';
import { BOT } from './fighter.js';
import { ACT, createCommand } from './input/actions.js';
import { rivalsOf, startBout } from './line-up.js';
import { cityPlan } from './places.js';
import { blockPlan } from './self-test-block.js';
import { addFighter, createWorld, placeFighter, stepWorld } from './sim.js';

/** Two robots facing each other in a match of their own. */
export function pair(gap = 14) {
  const world = createWorld(5, blockPlan());
  addFighter(world, 'hellblock');
  startBout(world, blockPlan(), ['hellblock'], 1);
  world.pickups.length = 0;
  world.bout.phase = 'fight';
  const cmds = world.fighters.map((f, i) => {
    f.form = BOT;
    f.flip.p = 1;
    placeFighter(world, f, 0, 0, i ? gap / 2 : -gap / 2, i ? Math.PI : 0);
    return Object.assign(createCommand(), { aimYaw: f.yaw });
  });
  return {
    world, cmds,
    fighters: world.fighters,
    press(who, action, ticks) {
      cmds[who].pressed |= ACT[action];
      for (let i = 0; i < ticks; i++) {
        stepWorld(world, cmds);
        for (const cmd of cmds) cmd.pressed = 0;
      }
    },
  };
}

function missile(shielded) {
  const { fighters: [a, b], press } = pair();
  a.arms.slots = [{ id: 'fire', ammo: 1 }];
  press(0, 'fire', 2);
  if (shielded) press(1, 'shield', 70);
  else press(1, 'gun', 70);
  const lost = b.def.armor - b.armor;
  return { pass: Math.abs(lost - (shielded ? 0 : 20)) < 0.5, detail: `${lost.toFixed(0)} damage` };
}

function punches() {
  const { fighters: [a, b], press } = pair(9);
  a.super.charge = 1;
  let lost = 0;
  for (let i = 0; i < 100; i++) {
    press(0, 'super', 1);
    lost = Math.max(lost, b.def.armor - b.armor);
  }
  return { pass: lost >= 45, detail: `${lost.toFixed(0)} damage` };
}

function match() {
  const world = createWorld(3);
  addFighter(world, 'hellblock');
  world.hero = null;
  startBout(world, cityPlan(), rivalsOf('hellblock'), 1);
  const crew = createCrew(world, world.fighters, 1);
  for (const f of world.fighters) f.lives = 1; // a whole one takes a quarter of an hour
  while (world.bout.phase !== 'over' && world.time < 900) {
    crew.think();
    stepWorld(world, crew.commands);
  }
  const { winner, phase } = world.bout;
  const detail = `${winner?.def.name} in ${world.time.toFixed(0)}s`;
  return { pass: phase === 'over' && Boolean(winner?.alive), detail };
}

export const fightTests = () => ({
  missile: missile(false),
  missileOnShield: missile(true),
  fivePunchSuper: punches(),
  wholeMatch: match(),
});
