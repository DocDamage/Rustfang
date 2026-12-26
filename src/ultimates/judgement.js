// Extinction Protocol, on foot: everything he has, out of the point of the spear, for two and a half seconds. He can
// turn with it, about as fast as a ship. There is nothing behind him but his back.
import { scar } from '../city/scars.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { turnToward, yawOf } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';
import { readWish } from '../robots/steering.js';
import { faceTarget, hold, landed } from '../supers/common.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { judgement } = ULTIMATES;

export function startJudgement(f, world) {
  Object.assign(f.super, { step: 0, time: 0, hits: [], stuck: 0,
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), judgement.seek) });
}

export function windJudgement(f, dt) {
  hold(f, dt);
  faceTarget(f, f.super.target, 5, dt);
}

/** Where it ends: `stuck` is how long it is, and x, y, z the far end. */
function reach(f, world) {
  const { body: b, super: s } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const y = b.y + judgement.high;
  const k = castSegment(world.colliders, b.x, y, b.z, b.x + sin * judgement.long, y, b.z + cos * judgement.long);
  s.stuck = judgement.long * k;
  Object.assign(s, { x: b.x + sin * s.stuck, y, z: b.z + cos * s.stuck });
  return [sin, cos, k];
}

function burn(f, world) {
  const { body: b, super: s } = f;
  const [sin, cos, k] = reach(f, world);
  const last = s.step >= judgement.beats;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || Math.abs(t.body.y - b.y) > judgement.tall) continue;
    const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
    const ahead = dx * sin + dz * cos;
    if (ahead < judgement.from || ahead > s.stuck + t.body.radius) continue;
    if (Math.abs(dx * cos - dz * sin) > judgement.radius + t.body.radius) continue;
    const answer = land(world, f, t, judgement.part, last ? judgement.last : judgement.knock, judgement.stop, sin, cos);
    if (landed(answer)) countHit(f, shareOf(t, judgement.part), judgement.name);
  }
  f.hitstop = 0;
  if (k < 1) scar(world, s.x, s.y, s.z, judgement.scar, judgement.wall, f);
  world.events.emit('skyBurn', { by: f, x: s.x, y: s.y, z: s.z, wall: k < 1 });
}

export function runJudgement(f, cmd, dt, world) {
  const s = f.super;
  const w = readWish(cmd);
  hold(f, dt);
  if (w.size > 0.4) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), judgement.turn * dt);
  else faceTarget(f, s.target, judgement.turn * 0.7, dt);
  reach(f, world);
  s.time -= dt;
  if (s.time > 0) return;
  s.step += 1;
  s.time = judgement.beat;
  burn(f, world);
  if (s.step >= judgement.beats) endUltimate(f, world);
}
