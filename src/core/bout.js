// A match: everyone against everyone, until only one has any lives left.
import { BOUT } from '../config/bout.js';
import { onKill, tickObjectives } from '../modes/objectives.js';
import { ranking } from '../modes/state.js';
import { slowTo } from './slow.js';

/** `level` is 0 to 2 and only changes how fast bots react and how well they aim. */
export const createBout = (level) => ({
  phase: 'countdown', // countdown, fight, ending, over
  level, clock: 0, fightAt: 0, left: 0, winner: null, wonAt: 0,
  order: [], // those with no lives left, first one out first
});

/** Listens for wrecks. Called once, when the world is made. */
export function watchBout(world) {
  world.events.on('killed', ({ target, by }) => {
    const { bout } = world;
    if (!bout || ['over', 'ending'].includes(bout.phase)) return;
    if (by) by.kills += 1;
    target.lives -= 1;
    target.backAt = world.time + BOUT.back;
    if (bout.mode) {
      onKill(world, target, by, (winner, reason) => finishMode(world, winner, reason));
      return;
    }
    if (target.lives > 0) return;
    world.events.emit('out', target);
    bout.order.push(target);
    bout.left -= 1;
    if (bout.left > 1 || bout.phase === 'ending') return;
    bout.phase = 'ending';
    bout.clock = 0;
    bout.winner = world.fighters.find((f) => f.lives > 0) ?? target;
    bout.winner.backAt = Math.min(bout.winner.backAt, world.time + 0.5);
    if (world.hero) slowTo(world, 0.25, 1.4);
    world.events.emit('lastBlow', { target, by });
  });
}

/** Finishing position of a fighter, 1 for the winner. While still in the fight, the best it can no longer lose. */
export function finishMode(world, winner, reason) {
  const { bout } = world;
  if (!winner || bout.phase !== 'fight') return;
  const m = bout.mode;
  m.result = reason;
  m.ranking = [winner, ...ranking(world).filter(f => f !== winner)];
  Object.assign(bout, { phase: 'ending', clock: 0, winner });
  world.events.emit('lastBlow', { target: winner, by: winner });
}
export function placeIn(bout, f, count) {
  if (bout.mode?.ranking) {
    if (bout.mode.rules.teams && bout.mode.stats.get(f)?.team === bout.mode.stats.get(bout.winner)?.team) return 1;
    return bout.mode.ranking.indexOf(f) + 1;
  }
  const out = bout.order.indexOf(f);
  return out < 0 ? 1 : count - out;
}

export function tickBout(world, dt) {
  const { bout } = world;
  if (!bout) return;
  bout.clock += dt;
  if (bout.phase === 'fight' && bout.mode) {
    tickObjectives(world, dt, (winner, reason) => finishMode(world, winner, reason));
  }
  if (bout.phase === 'countdown' && bout.clock >= BOUT.countdown) {
    bout.phase = 'fight';
    bout.clock = 0;
    world.events.emit('fight', bout);
  } else if (bout.phase === 'ending' && bout.clock >= BOUT.ending) {
    bout.phase = 'over';
    bout.wonAt = world.time;
    world.events.emit('boutOver', bout);
  }
}

/** Nobody may move before the fight starts. */
export const isHeldBack = (world) => world.bout?.phase === 'countdown';
