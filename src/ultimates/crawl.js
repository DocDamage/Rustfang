import {animatedContact} from '../combat/armor-contact.js';
// World Crusher, on all fours: seven bounds across the street, and every one of them lands on something. In the air
// between them there is time to get out from under the next.
import { ULTIMATES } from '../config/ultimates.js';
import { gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { turnToward, yawOf } from '../core/maths.js';
import { readWish } from '../robots/steering.js';
import { boom, faceTarget, hold, landed } from '../supers/common.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { crawl } = ULTIMATES;

export function startCrawl(f, world) {
  Object.assign(f.super, { step: 0, time: crawl.beat, hits: [],
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), crawl.seek) });
}

export function windCrawl(f, dt) {
  hold(f, dt);
  faceTarget(f, f.super.target, 5, dt);
}

function stamp(f, world) {
  const s = f.super;
  const { body: b } = f;
  const last = s.step >= crawl.beats;
  const [x, z] = [b.x + Math.sin(f.yaw) * crawl.reach, b.z + Math.cos(f.yaw) * crawl.reach];
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || Math.abs(t.body.y - b.y) > crawl.high) continue;
    if (s.hits.filter((one) => one === t).length >= crawl.most || gapTo(t, x, b.y + 1, z) > crawl.radius) continue;
    const contact=animatedContact(world,f,t,'foot',x,b.y+1,z,crawl.radius);
    if(contact===null)continue;
    s.hits.push(t);
    const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
    const far = Math.hypot(dx, dz) || 1;
    const answer = land(world, f, t, crawl.part, last ? crawl.last : crawl.knock, crawl.stop,
      dx / far, dz / far, contact);
    if (landed(answer)) countHit(f, shareOf(t, crawl.part), crawl.name);
  }
  f.hitstop = 0;
  boom(world, f, x, b.y + 0.6, z, crawl.blast, crawl.wall, 'crawl');
  world.events.emit('quake', { by: f, x, y: b.y, z, reach: crawl.radius });
}

export function runCrawl(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  const w = readWish(cmd);
  if (w.size > 0.4) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), crawl.steer * dt);
  else faceTarget(f, s.target, crawl.home, dt);
  const speed = s.time < crawl.beat * 0.18 ? crawl.leap * 0.3 : crawl.leap;
  b.vx = Math.sin(f.yaw) * speed;
  b.vz = Math.cos(f.yaw) * speed;
  if (!b.grounded) b.vy -= 30 * dt;
  if (s.time > 0) return;
  s.step += 1;
  stamp(f, world);
  s.time = crawl.beat;
  if (s.step >= crawl.beats) endUltimate(f, world);
}
