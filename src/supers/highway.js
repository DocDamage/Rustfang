import {mountedContact} from '../combat/mounted-contact.js';
// Highway Extinction: a run-up, and then every tonne of him in a straight line. Nothing from the front stops it.
import { SUPERS } from '../config/supers.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { boom, faceTarget, landed, nameIt } from './common.js';

const { highway } = SUPERS;
const spec = { damage: highway.damage, knock: highway.knock, stop: highway.stop, heavy: true, free: true,
  kind: 'super' };

export function startHighway(f, world) {
  Object.assign(f.super, { time: highway.time, wind: highway.wind, hits: [], stuck: 0, step: 0,
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), highway.seek) });
  f.car.looseGrip = 0;
}

function finish(f, keep) {
  f.super.on = '';
  f.car.jack = 0;
  f.body.vx *= keep;
  f.body.vz *= keep;
}

export function tickHighway(f, dt, world) {
  const s = f.super;
  const { body: b } = f;
  if (s.wind > 0) { // rears up, and picks his line
    s.wind -= dt;
    f.car.jack = 0.45;
    b.vx *= 0.88;
    b.vz *= 0.88;
    faceTarget(f, s.target, 4.5, dt);
    if (s.wind <= 0) {
      f.car.jack = 0.15;
      world.events.emit('highway', f);
    }
    return;
  }
  s.time -= dt;
  faceTarget(f, s.target?.canBeHit() && !s.hits.includes(s.target) ? s.target : null, highway.turn, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  b.vx = sin * highway.speed;
  b.vz = cos * highway.speed;
  for (const t of world.targets) {
    if (t === f || s.hits.includes(t) || !t.canBeHit()) continue;
    if (gapTo(t, b.x + sin * highway.reach, b.y + 1, b.z + cos * highway.reach) > highway.radius) continue;
    const contact=mountedContact(world,f,t,b.x + sin * highway.reach, b.y + 1,
      b.z + cos * highway.reach,highway.radius);
    if(contact===null)continue;
    s.hits.push(t);
    if (!landed(deliver(world, f, t, spec, sin, cos, 1, contact))) continue;
    nameIt(f, highway.name);
    boom(world, f, t.body.x, t.body.y + 1.2, t.body.z, highway.blast * 0.7, 0, 'highway');
    f.hitstop = Math.min(f.hitstop, 0.05);
  }
  s.stuck = b.wall.hit && b.wall.speed > highway.speed * 0.5 ? s.stuck + dt : 0;
  if (s.stuck > highway.stuck) {
    boom(world, f, b.x + sin * 2, b.y + 1.4, b.z + cos * 2, highway.blast, highway.wall, 'highway');
    finish(f, 0);
    f.reel(highway.crash);
  } else if (s.time <= 0) finish(f, 0.55);
}
