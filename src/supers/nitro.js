// Car super: a burst of burning nitro. Whoever is in the way is hit for 40 and thrown down the street.
import { SUPERS } from '../config/supers.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { scar } from '../city/scars.js';
import { turnToward, yawOf } from '../core/maths.js';

const { nitro } = SUPERS;
const spec = { damage: nitro.damage, knock: nitro.knock, stop: nitro.stop, heavy: true, free: true, kind: 'super' };

export function startNitro(f, world) {
  const s = f.super;
  s.time = nitro.time;
  s.target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), nitro.seek);
  f.car.looseGrip = 0;
}

function boom(f, x, y, z, world) {
  scar(world, x, y, z, nitro.blast * 0.6, nitro.wall, f);
  world.events.emit('blast', { x, y, z, size: nitro.blast, id: 'nitro', by: f });
}

export function tickNitro(f, dt, world) {
  const s = f.super;
  const b = f.body;
  s.time -= dt;
  const t = s.target;
  if (t && t.canBeHit()) {
    const dx = t.body.x - b.x;
    const dz = t.body.z - b.z;
    const ahead = dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw);
    if (ahead > 2) f.yaw = turnToward(f.yaw, yawOf(dx, dz), nitro.turn * dt);
  }
  const sin = Math.sin(f.yaw);
  const cos = Math.cos(f.yaw);
  b.vx = sin * nitro.speed;
  b.vz = cos * nitro.speed;
  const wall = b.wall.hit && b.wall.speed > 30;
  for (const target of world.targets) {
    if (target === f || !target.canBeHit()) continue;
    if (gapTo(target, b.x + sin * nitro.reach, b.y + 1, b.z + cos * nitro.reach) > nitro.radius) continue;
    const answer = deliver(world, f, target, spec, sin, cos);
    if (answer === 'dodged' || answer === 'missed') continue;
    f.combo.name = nitro.name;
    f.combo.log = 'SUPER';
    boom(f, target.body.x, target.body.y + 1.4, target.body.z, world);
    s.time = 0;
    break;
  }
  if (wall && s.time > 0) {
    boom(f, b.x + sin * 2, b.y + 1.4, b.z + cos * 2, world);
    s.time = 0;
  }
  if (s.time > 0) return;
  s.on = '';
  b.vx = sin * f.def.topSpeed * 0.7;
  b.vz = cos * f.def.topSpeed * 0.7;
}
