// Grease Fire: the furnace door comes open. He can walk about while it is.
import { SUPERS } from '../config/supers.js';
import { cancelAttack } from '../combat/attack.js';
import { deliver, gapTo } from '../combat/hits.js';
import { scar } from '../city/scars.js';
import { turnToward } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';
import { readWish } from '../robots/steering.js';
import { landed, nameIt } from './common.js';

const { greasefire: G } = SUPERS;
const bite = { damage: G.bite, knock: [G.push, 0], stop: 0, free: true, kind: 'super' };
const last = { damage: G.last + G.bite, knock: G.knock, stop: G.stop, heavy: true, free: true, kind: 'super' };

export function startGreasefire(f) {
  cancelAttack(f);
  Object.assign(f.super, { step: 0, time: G.wind, hits: [] });
}

/** Whether the fire reaches `t`: in front, near enough, and with nothing solid between them. */
function burns(f, t, world) {
  const { body: b } = f;
  const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
  const gap = Math.hypot(dx, dz);
  if (gap > G.reach || Math.abs(t.body.y - b.y) > G.high) return false;
  if (gap > 2.6 && Math.abs(Math.atan2(dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw),
    dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw))) > G.half) return false;
  return castSegment(world.colliders, b.x, b.y + 2, b.z, t.body.x, t.body.y + 1.6, t.body.z) >= 1
    || gapTo(t, b.x, b.y + 1.6, b.z) < 3;
}

function breathe(f, world) {
  const s = f.super;
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const spec = s.step === G.bites ? last : bite;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || !burns(f, t, world)) continue;
    if (landed(deliver(world, f, t, spec, sin, cos)) && !s.hits.includes(t)) {
      s.hits.push(t);
      world.events.emit('fried', { by: f, target: t });
    }
  }
  f.hitstop = 0;
  const reach = G.reach * 0.8;
  const free = castSegment(world.colliders, b.x, b.y + 1.8, b.z, b.x + sin * reach, b.y + 1.8, b.z + cos * reach);
  scar(world, b.x + sin * reach * free, b.y + 1.8, b.z + cos * reach * free, 2, G.wall, f);
}

export function tickGreasefire(f, dt, world, cmd) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  f.yaw = turnToward(f.yaw, cmd.aimYaw, G.turn * dt);
  const w = readWish(cmd);
  b.vx += (w.x * w.size * G.walk - b.vx) * Math.min(1, dt * 10);
  b.vz += (w.z * w.size * G.walk - b.vz) * Math.min(1, dt * 10);
  if (!b.grounded) b.vy = Math.max(-12, b.vy - 20 * dt);
  while (s.time <= 0 && s.step < G.bites) {
    s.step += 1;
    s.time += G.beat;
    breathe(f, world);
    if (s.on !== 'greasefire') return; // parried
  }
  if (s.step < G.bites || s.time > 0) return;
  s.on = '';
  s.doneAt = world.time;
  nameIt(f, G.name);
}
