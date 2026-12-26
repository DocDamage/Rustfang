import { seekTarget } from '../combat/targeting.js';
import { SUPERS } from '../config/supers.js';
import { boom, faceTarget, hitAround, hold, nameIt } from './common.js';

const { mach_madness: m } = SUPERS;

export function startMadness(f, world) {
  const target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), m.seek);
  Object.assign(f.super, { target, step: 0, wind: m.wind, hits: [], met: false });
}

export function tickMadness(f, dt, world) {
  const { super: s, body: b } = f;
  if (s.wind > 0) {
    hold(f, 0);
    const gap = faceTarget(f, s.target, 16, dt);
    s.wind -= dt;
    if (s.wind <= 0) {
      s.time = Math.min(m.longest, (gap + m.past) / m.speed);
      s.hits.length = 0;
      world.events.emit('machPass', f);
    }
    return;
  }
  s.time -= dt;
  if (!s.hits.length) faceTarget(f, s.target, m.turn, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const last = s.step === m.passes - 1;
  Object.assign(b, { vx: sin * m.speed, vz: cos * m.speed });
  const blow = { damage: m.part, knock: last ? m.last : m.knock, heavy: true, free: true, kind: 'super', stop: m.stop };
  const hits = hitAround(world, f, blow, b.x + m.reach * sin, b.y + 1, b.z + m.reach * cos, m.radius, s.hits);
  if (hits) {
    nameIt(f, m.name);
    s.met = true;
    f.hitstop = 0;
  }
  const crash = b.wall.hit && b.wall.speed > m.speed * 0.4;
  if (s.time > 0 && !crash) return;
  if (!last && !crash) {
    s.step++;
    s.wind = m.spin;
    return;
  }
  boom(world, f, b.x, b.y + 0.5, b.z, m.blast, m.wall, 'machCrash');
  if (crash || !s.met) f.openUntil = world.time + (crash ? m.crash : m.miss);
  b.vx *= 0.16;
  b.vz *= 0.16;
  s.on = '';
}
