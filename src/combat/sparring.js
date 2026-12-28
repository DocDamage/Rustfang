import {scriptedContact} from './armor-contact.js';
// Dummies that hit back: some swing at whoever stands close, some throw tyres from afar.
import { HURT, SPAR } from '../config/evade.js';
import { turnToward, yawOf } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';
import { throwTyre } from './tyres.js';

function nearest(d, world, range) {
  let best = null;
  let bestGap = range;
  for (const f of world.fighters) {
    const gap = Math.hypot(f.body.x - d.body.x, f.body.y - d.body.y, f.body.z - d.body.z);
    if (gap < bestGap) {
      bestGap = gap;
      best = f;
    }
  }
  return best;
}

function sees(d, f, world) {
  const a = d.body;
  const b = f.body;
  return castSegment(world.colliders, a.x, a.y + 3.4, a.z, b.x, b.y + 2, b.z) >= 1;
}

/** Asks a fighter how it meets a blow, and lands it when nothing stops it. */
export function meet(f, hit) {
  const answer = f.guard(hit);
  hit.shattered = answer === 'broken';
  if (answer === 'hit' || answer === 'broken') f.takeHit(hit);
  return answer;
}

function swing(d, dt, world) {
  const b = d.body;
  const { spar } = d;
  b.vx = Math.sin(d.yaw) * SPAR.lunge;
  b.vz = Math.cos(d.yaw) * SPAR.lunge;
  if (spar.done) return;
  const x = b.x + Math.sin(d.yaw) * 1.4;
  const z = b.z + Math.cos(d.yaw) * 1.4;
  for (const f of world.fighters) {
    const gap = Math.hypot(f.body.x - x, f.body.z - z);
    if (gap > SPAR.reach || Math.abs(f.body.y - b.y) > 3.6) continue;
    if(scriptedContact(world,d,f,{volume:'jab'})===null)continue;
    spar.done = true;
    meet(f, { from: d, damage: SPAR.damage, heavy: true, stop: 0.05, safe: HURT.safe, time: world.time,
      vx: Math.sin(d.yaw) * SPAR.knock[0], vy: SPAR.knock[1], vz: Math.cos(d.yaw) * SPAR.knock[0] });
  }
}

/** Runs while the dummy stands ready. `spar.wind` rises from 0 to 1 as the blow comes. */
export function tickSparring(d, dt, world) {
  const { spar } = d;
  const pitcher = spar.kind === 'pitch';
  if (spar.wait > 0) {
    spar.wait -= dt;
    spar.wind = Math.max(0, spar.wind - dt * 5);
    return;
  }
  if (spar.hit > 0) {
    spar.hit -= dt;
    swing(d, dt, world);
    if (spar.hit <= 0) spar.wait = SPAR.rest;
    return;
  }
  const f = world.calm ? null : nearest(d, world, pitcher ? SPAR.pitchRange : SPAR.range);
  if (!f || (pitcher && !sees(d, f, world))) {
    spar.wind = Math.max(0, spar.wind - dt * 3);
    return;
  }
  const facing = yawOf(f.body.x - d.body.x, f.body.z - d.body.z);
  // It commits to a direction near the end, which is what makes sidestepping work.
  if (spar.wind < 0.75) d.yaw = turnToward(d.yaw, facing, 9 * dt);
  if (spar.wind === 0) world.events.emit('warn', d);
  spar.wind = Math.min(1, spar.wind + dt / (pitcher ? SPAR.pitchWind : SPAR.wind));
  if (spar.wind < 1) return;
  if (pitcher) {
    throwTyre(d, f, world);
    spar.wait = SPAR.pitchRest;
    return;
  }
  spar.done = false;
  spar.hit = SPAR.strike;
  d.movedAt = world.time;
  world.events.emit('lunge', d);
}
