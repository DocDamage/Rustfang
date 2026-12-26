import { COLOSSEUM, venue } from '../src/arena/venues.js';
import { announce } from '../src/arena/venues/director.js';
import { sendIn } from '../src/arena/venues/visitors.js';
import { createRun } from './harness.mjs';

export function exercise(kind, check) {
  const run = createRun({ place: venue(COLOSSEUM), seed: 51 });
  const w = run.world;
  announce(w, 'weapon_offering');
  run.wait(3.1);
  const a = sendIn(w, w.show, kind, 2);
  check(kind + ' entered', a?.active && a.canBeHit());
  Object.assign(a.body, { x: 1, y: 8, z: -38 });
  const phases = new Set();
  run.wait(4, () => phases.add(a.phase));
  check(kind + ' reacts', phases.size > 1 && Number.isFinite(a.body.x), [...phases].join());
  if (a.spec.guard) check('carries ' + a.spec.weapon, !!a.spec.weapon && a.armed);
  a.takeHit({ from: run.f, heavy: true, damage: 9, stop: 0, time: w.time, vx: 1, vy: 1, vz: 2 });
  check(kind + ' recoils', a.phase === 'hit' && a.armor < a.spec.hp);
  if (a.spec.guard) check(kind + ' disarmed', !a.armed);
  run.wait(1);
  check(kind + ' recovers', a.phase !== 'hit');
  return run;
}
