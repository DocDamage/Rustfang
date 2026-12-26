import { cancelAttack } from '../combat/attack.js';
import { seekTarget } from '../combat/targeting.js';
import { SUPERS } from '../config/supers.js';
import { boom, faceTarget, hitAround, hold, nameIt } from './common.js';

const { twin_turbine: m } = SUPERS;
const last = 4;

export function startTurbine(f, world) {
  cancelAttack(f);
  const target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), m.seek);
  Object.assign(f.super, { target, step: -1, wind: m.wind, time: m.time, hits: [] });
}

export function tickTurbine(f, dt, world) {
  const { super: s, body: b } = f;
  if (s.wind > 0) {
    faceTarget(f, s.target, 8, dt);
    hold(f, dt);
    s.wind -= dt;
    return;
  }
  s.time -= dt;
  if (s.step > last) {
    hold(f, dt);
    if (s.time <= 0) s.on = '';
    return;
  }
  const gap = faceTarget(f, s.target, 3, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const speed = Math.min(s.step < 0 ? m.speed : 8, Math.max(0, gap - 2) * 16);
  b.vx = speed * sin;
  b.vz = speed * cos;
  if (!b.grounded) b.vy -= 30 * dt;
  if (s.step < 0 && (gap < 4 || s.time <= 0)) Object.assign(s, { time: m.beat, step: 0 });
  if (s.time > 0) return;
  const end = s.step === last;
  const spec = { damage: end ? m.last : m.part, knock: end ? m.launch : m.knock, heavy: end, free: true,
    kind: 'super', stop: m.stop };
  if (hitAround(world, f, spec, b.x + sin * 2, b.y + 1.9, b.z + cos * 2, m.radius)) nameIt(f, m.name);
  world.events.emit('machPunch', f);
  if (end) {
    boom(world, f, b.x + sin * 2, b.y + 1.9, b.z + cos * 2, m.blast, m.wall, 'machCrash');
    Object.assign(b, { grounded: false, vy: 13 });
  }
  s.time = end ? m.after : m.beat;
  s.step++;
}
