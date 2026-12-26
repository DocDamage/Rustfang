// Chances that last a moment: somebody just thrown, somebody nearly dead, a car within arm's reach. And the one thing
// to keep away from: a wreck about to blow.
import { BOTS } from '../config/bots.js';
import { GASP } from '../config/finish.js';
import { TURBO } from '../config/turbo.js';
import { mayChase } from '../combat/chase.js';
import { findFoe } from '../combat/grab.js';
import { CAR } from '../core/fighter.js';
import { yawOf } from '../core/maths.js';
import { push, tap } from './hands.js';
import { steer } from './wheel.js';

/** Follows a launch, on foot or on wheels. Decided once for each throw. */
function follow(brain, world) {
  const { f, hands, chance, level } = brain;
  const { rng } = world;
  if (!mayChase(f, world)) return false;
  if (chance.throwAt !== f.chase.at) {
    chance.throwAt = f.chase.at;
    chance.goAt = rng.next() < level.wits ? f.chase.at + level.react * rng.range(0.5, 1) : Infinity;
    chance.wheels = rng.next() < BOTS.wheels;
  }
  if (world.time < chance.goAt) return false;
  if (chance.wheels && world.time > brain.flipAfter) {
    tap(hands, 'transform');
    brain.flipAfter = world.time + 1.2;
  } else if (f.turbo.value >= TURBO.dash) {
    tap(hands, 'dash');
    brain.string = 'LLH'; // the first blow comes with the dash
    brain.beat = 1;
    brain.landed = f.combo.hits;
    brain.nextKey = world.time + 0.3;
  } else return false;
  chance.goAt = world.time + 0.12;
  return true;
}

/** Takes its time over it, and does not always dare. */
function finish(brain, world) {
  const { f, hands, chance, level } = brain;
  const { target: t } = f.finish;
  if (!t || (f.form === CAR && world.bout?.rule !== 'car')) {
    chance.mark = null;
    return false;
  }
  if (chance.mark !== t) {
    chance.mark = t;
    chance.markAt = world.rng.next() < level.wits ? world.time + level.react * world.rng.range(0.8, 1.6) : Infinity;
  }
  if (world.time < chance.markAt) return false;
  tap(hands, 'finisher');
  chance.markAt = world.time + 0.5;
  return true;
}

/** An opponent close enough to lift or drag. */
function seize(brain, world) {
  const { f, hands, chance, level } = brain;
  if (world.time < chance.graspAt || f.form === CAR) return false;
  chance.graspAt = world.time + level.react;
  if (world.rng.next() > level.wits * BOTS.seize || !findFoe(f, world)) return false;
  tap(hands, 'grab');
  chance.graspAt = world.time + 3;
  return true;
}

/** Backs off from a burning wreck, unless this bot has made up its mind to finish it. */
function keepClear(brain, world) {
  const { f, hands, chance, level } = brain;
  const b = f.body;
  for (const t of world.fighters) {
    if (t === f || !t.alive || !t.gasp.on || Math.abs(t.body.y - b.y) > GASP.radius) continue;
    const gap = Math.hypot(t.body.x - b.x, t.body.z - b.z);
    if (gap > GASP.radius + 3) continue;
    if (chance.wreck !== t) {
      chance.wreck = t;
      chance.bold = world.rng.next() < level.wits * BOTS.bold;
      chance.shyAt = world.time + level.react;
    }
    if (chance.bold || world.time < chance.shyAt) continue;
    const yaw = yawOf(b.x - t.body.x || 0.01, b.z - t.body.z);
    brain.string = '';
    if (f.form === CAR) {
      steer(brain, yaw, 1, world.time);
      return true;
    }
    push(hands.cmd, yaw, 1);
    if (gap < GASP.radius && world.time > brain.hopAfter) {
      tap(hands, 'dash');
      brain.hopAfter = world.time + 0.7;
    }
    return true;
  }
  return false;
}

/** Returns true when it has taken over the controls. */
export function seizeChance(brain, world) {
  const { f } = brain;
  if (f.state !== 'ok' || f.super.on) return false;
  if (f.gasp.on) return seize(brain, world);
  return finish(brain, world) || follow(brain, world) || keepClear(brain, world) || seize(brain, world);
}
