import {mountedContact} from '../combat/mounted-contact.js';
// Pinball Wizard: a long look down the line, and then every wall on the block. Each person is only hit once.
import { SUPERS } from '../config/supers.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { startTrick } from '../traversal/tricks.js';
import { faceTarget, landed, nameIt } from './common.js';
import { rebound } from './rebound.js';

const { pinwizard } = SUPERS;
const spec = { damage: pinwizard.damage, knock: pinwizard.knock, stop: pinwizard.stop, heavy: true, free: true,
  kind: 'super' };

export function startPinwizard(f, world) {
  Object.assign(f.super, { time: pinwizard.time, wind: pinwizard.wind, hits: [], step: 0, stuck: 0,
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), pinwizard.seek) });
  f.car.looseGrip = 0;
}

/** Whoever is nearest and has not had a turn. */
function nextOne(f, world) {
  let best = null;
  let near = pinwizard.seek;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || f.super.hits.includes(t)) continue;
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
    if (gap < near) [best, near] = [t, gap];
  }
  return best;
}

function finish(f, world) {
  const met = f.super.hits.length > 0;
  Object.assign(f.super, { on: '', doneAt: world.time });
  f.body.vx *= 0.35;
  f.body.vz *= 0.35;
  if (!met) f.openUntil = world.time + pinwizard.miss;
}

function strike(f, sin, cos, world) {
  const { body: b, super: s } = f;
  for (const t of world.targets) {
    if (t === f || s.hits.includes(t) || !t.canBeHit()) continue;
    if (gapTo(t, b.x + sin * pinwizard.reach, b.y + 1, b.z + cos * pinwizard.reach) > pinwizard.radius) continue;
    const contact=mountedContact(world,f,t,b.x + sin * pinwizard.reach, b.y + 1,
      b.z + cos * pinwizard.reach,pinwizard.radius);
    if(contact===null)continue;
    s.hits.push(t);
    if (!landed(deliver(world, f, t, spec, sin, cos, 1, contact))) return;
    nameIt(f, pinwizard.name);
    f.hitstop = Math.min(f.hitstop, 0.06);
    s.target = nextOne(f, world);
    world.events.emit('skidBumper', { by: f, x: t.body.x, y: t.body.y + 1.6, z: t.body.z, count: s.hits.length });
  }
}

export function tickPinwizard(f, dt, world) {
  const { body: b, super: s } = f;
  if (s.wind > 0) { // three wheels spinning, and going nowhere yet
    s.wind -= dt;
    b.vx *= 0.86;
    b.vz *= 0.86;
    f.car.jack = -0.16;
    faceTarget(f, s.target, 6, dt);
    if (s.wind > 0) return;
    f.car.jack = 0;
    b.vy = 0;
    world.events.emit('skidPlunger', f);
  }
  s.time -= dt;
  if (b.wall.hit && b.wall.speed > pinwizard.skim) {
    if (s.step >= pinwizard.bounces || !rebound(f, s.target, pinwizard, world)) {
      if (s.step >= pinwizard.bounces) s.time = 0;
    } else {
      s.step += 1;
      startTrick(f, 'flatspin', world, 0.3, s.step % 2 ? 1 : -1);
    }
  }
  faceTarget(f, s.target?.canBeHit() ? s.target : null, pinwizard.turn, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  b.vx = sin * pinwizard.speed;
  b.vz = cos * pinwizard.speed;
  strike(f, sin, cos, world);
  if (s.on === 'pinwizard' && s.time <= 0) finish(f, world);
}
