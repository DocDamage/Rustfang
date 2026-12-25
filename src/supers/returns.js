// Return to Sender: everything fired at him goes in at the front. Then it all comes out of the front.
import { SUPERS } from '../config/supers.js';
import { seekTarget } from '../combat/targeting.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { clamp } from '../core/maths.js';
import { nameIt } from './common.js';
import { sendFlyer } from './flyers.js';
import { swallowShots } from './suck.js';

const { returns } = SUPERS;

/** `step` is what he has swallowed until it turns negative, which counts pieces still to come out. */
export function startReturns(f) {
  Object.assign(f.super, { time: returns.time, step: 0, hits: null, wind: 0, target: null });
}

function load(f, world) {
  const s = f.super;
  const count = Math.min(returns.most, returns.pieces + s.step);
  const damage = Math.min(returns.top, returns.damage + s.step * returns.extra) / count;
  Object.assign(s, { hits: { count, damage, sent: 0 }, time: 0,
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), returns.seek) });
  nameIt(f, returns.name);
}

function fire(f, world) {
  const s = f.super;
  const { hits: { count, damage, sent } } = s;
  const { body: b } = f;
  const { target: t } = s;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const from = { x: b.x + sin * 2.6, y: b.y + 1.5, z: b.z + cos * 2.6 };
  const gap = t ? Math.hypot(t.body.x - from.x, t.body.z - from.z) || 1 : 1;
  let yaw = f.yaw + (sent - (count - 1) / 2) * returns.spread * 0.5;
  if (t) {
    const off = Math.atan2(t.body.x - from.x, t.body.z - from.z) - f.yaw;
    yaw += clamp(Math.atan2(Math.sin(off), Math.cos(off)), -0.6, 0.6);
  }
  const rise = t ? clamp((t.body.y + 1.6 - from.y) / gap, -0.5, 0.8) : 0.02;
  sendFlyer(world, f, 'trash', { ...from, vx: Math.sin(yaw) * returns.speed, vy: rise * returns.speed,
    vz: Math.cos(yaw) * returns.speed, life: returns.life, target: t, look: sent, size: damage });
  world.events.emit('spat', { by: f, ...from, yaw });
  b.vx -= sin * 1.4;
  b.vz -= cos * 1.4;
  s.hits.sent += 1;
}

export function tickReturns(f, dt, world, cmd) {
  const s = f.super;
  s.time -= dt;
  if (!s.hits) {
    f.body.vx *= 0.985;
    f.body.vz *= 0.985;
    s.step += swallowShots(f, returns, dt, world);
    const early = s.time < returns.time - returns.early && wasPressed(cmd, ACT.super);
    if (s.time <= 0 || early) load(f, world);
    return;
  }
  while (s.time <= 0 && s.hits.sent < s.hits.count) {
    fire(f, world);
    s.time += returns.gap;
  }
  if (s.hits.sent >= s.hits.count) s.on = '';
}
