// The Reaping: he glides up, and the scythe goes round once. Whatever it takes out of them, some of it goes into him.
import { SUPERS } from '../config/supers.js';
import { scar } from '../city/scars.js';
import { cancelAttack } from '../combat/attack.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { faceTarget, hold, landed, nameIt } from './common.js';

const { reaping } = SUPERS;
const spec = { damage: reaping.damage, knock: reaping.knock, stop: reaping.stop, heavy: true, free: true,
  kind: 'super' };

export function startReaping(f, world) {
  cancelAttack(f);
  Object.assign(f.super, { target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), reaping.seek),
    time: reaping.time + reaping.wind, step: 0 });
}

function reap(f, world) {
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  let count = 0;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || gapTo(t, b.x, b.y + 2, b.z) > reaping.radius) continue;
    const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
    const gap = Math.hypot(dx, dz) || 1;
    if (gap > 2 && (dx * sin + dz * cos) / gap < reaping.behind) continue;
    if (landed(deliver(world, f, t, spec, dx / gap, dz / gap))) count += 1;
  }
  const healed = count ? Math.min(reaping.heal, f.def.armor - f.armor) : 0;
  f.armor += healed;
  scar(world, b.x + sin * 4, b.y + 2, b.z + cos * 4, reaping.scar, reaping.wall, f);
  world.events.emit('reap', { by: f, count, healed });
}

export function tickReaping(f, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  if (s.step === 0) {
    const gap = faceTarget(f, s.target, 14, dt);
    const speed = gap < 90 ? Math.min(reaping.glide, Math.max(0, gap - reaping.close) * 9) : 0;
    b.vx = Math.sin(f.yaw) * speed;
    b.vz = Math.cos(f.yaw) * speed;
    b.vy = b.grounded ? 0 : Math.max(-3, b.vy - 20 * dt);
    if (s.time > reaping.time) return;
    s.step = 1;
    reap(f, world);
    nameIt(f, reaping.name);
    return;
  }
  hold(f, dt);
  if (s.time > 0) return;
  s.on = '';
}
