// One of the three who were in there. They rise, look round, and go through walls to get to you.
import { SUPERS } from '../../config/supers.js';
import { homeIn, nextVictim, strikeWith } from '../flyers.js';

const { casket } = SUPERS;
const spec = { damage: casket.ghost, knock: casket.ghostKnock, stop: casket.ghostStop, free: true, shot: true,
  kind: 'super' };

export default function ghost(s, dt, world) {
  if (s.age < casket.float) {
    s.vx *= 0.94;
    s.vz *= 0.94;
    s.vy -= 26 * dt;
  } else {
    if (!s.bounces) {
      s.bounces = 1; // looked round once
      world.events.emit('ghostWakes', s);
    }
    if (!s.target?.canBeHit()) s.target = nextVictim(s, world, casket.seek);
    const { target: t } = s;
    if (t) {
      const [dx, dy, dz] = [t.body.x - s.x, t.body.y + 2 - s.y, t.body.z - s.z];
      const speed = Math.hypot(s.vx, s.vy, s.vz) || 1;
      const k = casket.ghostSpeed / speed;
      if (speed < casket.ghostSpeed) Object.assign(s, { vx: s.vx * k, vy: s.vy * k, vz: s.vz * k });
      homeIn(s, s.x + dx, s.y + dy, s.z + dz, casket.ghostTurn, dt);
    }
  }
  s.x += s.vx * dt;
  s.y = Math.max(0.4, s.y + s.vy * dt);
  s.z += s.vz * dt;
  s.yaw = Math.atan2(s.vx, s.vz);
  const hit = s.age > casket.float ? strikeWith(s, spec, casket.ghostRadius, world) : null;
  if (!hit) return;
  s.life = 0;
  world.events.emit('ghostBite', { by: s.by, target: hit, x: s.x, y: s.y, z: s.z });
}
