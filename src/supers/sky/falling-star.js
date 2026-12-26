// Falling Star: up, slowly enough to be shot at; a mark; and down on it from twelve metres. Hurt him on the way up and
// there is no star, only the falling.
import { SUPERS } from '../../config/supers.js';
import { cancelAttack } from '../../combat/attack.js';
import { seekTarget } from '../../combat/targeting.js';
import { faceTarget, boom, hitAround, hold, nameIt } from '../common.js';
import { hang, mark } from './marks.js';

const { fallingstar: star } = SUPERS;
const spec = { damage: star.damage, knock: star.knock, stop: star.stop, heavy: true, free: true, pierce: true,
  kind: 'super' };
const RISE = 0; // what `step` says
const HANG = 1;
const DIVE = 2;
const AFTER = 3;

export function startFallingStar(f, world) {
  cancelAttack(f);
  Object.assign(f.super, { step: RISE, time: star.rise, wind: 0, hits: [], y: f.body.y, stuck: f.armor,
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), star.seek) });
}

function rise(f, dt, world) {
  const s = f.super;
  const { body: b } = f;
  if (s.stuck - f.armor >= star.crack) {
    s.on = '';
    world.events.emit('starOut', f);
    f.reel(star.miss);
    return;
  }
  b.vx *= 0.9;
  b.vz *= 0.9;
  hang(b, s.y, star.high, star.climb, dt, 0);
  faceTarget(f, s.target, 6, dt);
  if (s.time > 0) return;
  const t = s.target?.canBeHit() ? s.target.body : null;
  Object.assign(s, { step: HANG, time: star.hang, x: t ? t.x + t.vx * star.lead : b.x + Math.sin(f.yaw) * star.ahead,
    z: t ? t.z + t.vz * star.lead : b.z + Math.cos(f.yaw) * star.ahead, y: t ? t.y : s.y });
  s.y = mark(world, f, s, star.radius, star.hang + star.dive)?.y ?? s.y;
}

function dive(f, dt, world) {
  const s = f.super;
  const { body: b } = f;
  if (!b.grounded && s.time > -0.25) {
    const left = Math.max(dt, s.time);
    Object.assign(b, { vx: (s.x - b.x) / left, vz: (s.z - b.z) / left, vy: Math.min(-30, (s.y - b.y) / left) });
    return;
  }
  Object.assign(b, { vx: 0, vz: 0 });
  const count = hitAround(world, f, spec, b.x, b.y + 1, b.z, star.radius);
  boom(world, f, b.x, b.y + 0.5, b.z, star.blast, star.wall, 'fallingstar');
  world.events.emit('starfall', { by: f, x: b.x, y: b.y, z: b.z, reach: star.radius });
  if (count) nameIt(f, star.name);
  else f.openUntil = world.time + star.miss;
  Object.assign(s, { step: AFTER, missed: !count, time: count ? star.after : star.miss });
}

export function tickFallingStar(f, dt, world) {
  const s = f.super;
  s.time -= dt;
  if (s.step === RISE) rise(f, dt, world);
  else if (s.step === HANG) {
    hang(f.body, f.body.y, 0, 1, dt, 0);
    hold(f, 0);
    if (s.time <= 0) Object.assign(s, { step: DIVE, time: star.dive });
  } else if (s.step === DIVE) dive(f, dt, world);
  else {
    hold(f, dt);
    if (s.time <= 0) s.on = '';
  }
}
