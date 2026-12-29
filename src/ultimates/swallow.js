import {mountedContact} from '../combat/mounted-contact.js';
// Big Swallow: the jaw comes off its hinge, the street empties into it, and what comes out is one large item.
import { ULTIMATES } from '../config/ultimates.js';
import { gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { castSegment } from '../physics/queries.js';
import { hold } from '../supers/common.js';
import { sendFlyer } from '../supers/flyers.js';
import { drawIn, swallowShots } from '../supers/suck.js';
import { seize } from './catch.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { swallow } = ULTIMATES;
const { ball } = swallow;
const MOUTH = { reach: swallow.reach, wide: 0.2, swallow: 3.4, pull: 44 };

export function startSwallow(f, world) {
  Object.assign(f.super, { step: 0, time: swallow.time, hits: [],
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), ball.seek) });
}

const turnTo = (f, yaw, rate, dt) => {
  const off = yaw - f.yaw;
  f.yaw += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, dt * rate);
};

export function windSwallow(f, dt, cmd) {
  hold(f, dt);
  turnTo(f, cmd.aimYaw, 5, dt);
}

/** Whoever gets as far as the teeth goes down whole. */
function gulp(f, felt, world) {
  const s = f.super;
  const { body: b } = f;
  for (const t of felt) {
    if (gapTo(t, b.x + Math.sin(f.yaw) * 1.6, b.y + 1.2, b.z + Math.cos(f.yaw) * 1.6) > swallow.close) continue;
    const contact=mountedContact(world,f,t,b.x + Math.sin(f.yaw) * 1.6, b.y + 1.2,
      b.z + Math.cos(f.yaw) * 1.6,swallow.close);
    if(contact===null)continue;
    if (!seize(f, t, s.time + 0.25, world, false, contact)) continue;
    s.hits.push(t);
    world.events.emit('gulped', { by: f, target: t });
  }
}

/** Inside, there is not much room. */
function keepDown(f, world) {
  const { body: b } = f;
  for (const t of f.super.hits) {
    if (t.state !== 'held' && !t.isDummy) continue;
    Object.assign(t.body, { x: b.x + Math.sin(f.yaw) * 0.6, y: b.y + 1, z: b.z + Math.cos(f.yaw) * 0.6,
      vx: 0, vy: 0, vz: 0 });
    t.shrunk = world.time + 0.05;
  }
}

function spit(f, world) {
  const s = f.super;
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const clear = castSegment(world.colliders, b.x, b.y + 2, b.z, b.x + sin * 4, b.y + 2, b.z + cos * 4);
  const [x, z] = [b.x + sin * 3.4 * clear, b.z + cos * 3.4 * clear];
  for (const t of s.hits) {
    if (t.state !== 'held' && !t.isDummy) continue;
    Object.assign(t.body, { x, y: b.y + 1, z, grounded: false });
    t.letGo();
    const result=land(world, f, t, 1, swallow.knock, swallow.stop, sin, cos);
    if(result==='hit'||result==='broken')countHit(f, shareOf(t, 1), swallow.name);
  }
  f.hitstop = 0;
  sendFlyer(world, f, 'trashBall', { x, y: b.y + 2.4, z, vx: sin * ball.speed, vy: ball.lift, vz: cos * ball.speed,
    life: ball.life, yaw: f.yaw, hits: [...s.hits] });
  b.vx -= sin * 12;
  b.vz -= cos * 12;
  world.events.emit('spatOut', { by: f, count: s.hits.length });
}

export function runSwallow(f, cmd, dt, world) {
  const s = f.super;
  hold(f, dt);
  s.time -= dt;
  if (s.step === 0) {
    turnTo(f, cmd.aimYaw, 3, dt);
    gulp(f, drawIn(f, swallow, dt, world), world);
    swallowShots(f, MOUTH, dt, world);
    keepDown(f, world);
    if (s.time > 0) return;
    Object.assign(s, { step: 1, time: swallow.out });
    spit(f, world);
    return;
  }
  if (s.time <= 0) endUltimate(f, world);
}
