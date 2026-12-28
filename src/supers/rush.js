import {animatedContact} from '../combat/armor-contact.js';
// Robot super: five piston punches that pin the target, then a hook that blows it away. 45 in all.
import { SUPERS } from '../config/supers.js';
import { cancelAttack } from '../combat/attack.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { scar } from '../city/scars.js';
import { turnToward, yawOf } from '../core/maths.js';

const { rush } = SUPERS;
const jab = { damage: rush.jab, knock: [1.5, 0], stop: 0.03, free: true, kind: 'super' };
const hook = { damage: rush.last, knock: rush.knock, stop: rush.stop, heavy: true, free: true, kind: 'super' };
const PUNCHES = 5;

export function startRush(f, world) {
  const s = f.super;
  cancelAttack(f);
  s.target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), rush.seek);
  s.time = rush.close;
  s.step = -1;
}

function face(f, dt) {
  const { target: t } = f.super;
  const b = f.body;
  if (!t || !t.canBeHit()) return 99;
  const dx = t.body.x - b.x;
  const dz = t.body.z - b.z;
  f.yaw = turnToward(f.yaw, yawOf(dx, dz), 30 * dt);
  return Math.hypot(dx, dz);
}

/** Rockets across the gap until the first punch can land. */
function closeIn(f, gap, dt) {
  const s = f.super;
  const b = f.body;
  const { target: t } = s;
  const speed = t ? Math.min(rush.lunge, Math.max(0, gap - 2.4) / dt) : rush.lunge * 0.5;
  b.vx = Math.sin(f.yaw) * speed;
  b.vz = Math.cos(f.yaw) * speed;
  if (t && t.canBeHit()) b.vy = Math.max(-40, Math.min(40, (t.body.y - b.y) * 9));
  if (gap > 3 && s.time > 0) return;
  s.step = 0;
  s.time = 0;
}

function punch(f, world) {
  const s = f.super;
  const last = s.step >= PUNCHES;
  const b = f.body;
  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  const [x, y, z] = [b.x + sin * rush.reach, b.y + 2.2, b.z + cos * rush.reach];
  let answer = '';
  for (const target of world.targets) {
    if (target === f || !target.canBeHit() || gapTo(target, x, y, z) > rush.radius) continue;
    const contact=animatedContact(world,f,target,'jab',x,y,z,rush.radius);
    if(contact===null)continue;
    answer = deliver(world, f, target, last ? hook : jab, sin, cos,1,contact);
    if (answer === 'parried') return;
  }
  world.events.emit('piston', { by: f, step: s.step, last, landed: answer === 'hit' || answer === 'broken' });
  if (!last) return;
  scar(world, x, y, z, rush.blast * 0.6, rush.wall, f);
  world.events.emit('blast', { x, y, z, size: rush.blast, id: 'rush', by: f });
}

export function tickRush(f, dt, world) {
  const s = f.super;
  const b = f.body;
  const gap = face(f, dt);
  s.time -= dt;
  if (s.step < 0) {
    closeIn(f, gap, dt);
    return;
  }
  const drift = gap < 12 ? Math.max(0, gap - 2.4) * 8 : 0;
  b.vx = Math.sin(f.yaw) * drift;
  b.vz = Math.cos(f.yaw) * drift;
  b.vy = b.grounded ? 0 : b.vy * 0.7;
  if (s.time > 0) return;
  punch(f, world);
  if (s.on !== 'rush') return; // parried in the middle of it
  s.step += 1;
  s.time = s.step === PUNCHES ? rush.wind : rush.jabTime;
  if (s.step <= PUNCHES) return;
  s.on = '';
  s.doneAt = world.time;
  f.combo.name = rush.name;
  f.combo.log = 'SUPER';
}
