// Bounces after somebody, whistling higher each time, until it touches them or the valve goes.
import { SUPERS } from '../../config/supers.js';
import { gapTo } from '../../combat/hits.js';
import { yawOf } from '../../core/maths.js';
import { bounce, burst, strikeWith } from '../flyers.js';

const { cooker: C } = SUPERS;
const spec = { damage: C.damage, knock: C.knock, stop: C.stop, heavy: true, free: true, shot: true, pierce: true,
  kind: 'super' };

export default function cooker(s, dt, world) {
  s.vy -= C.gravity * dt;
  const { target: t } = s;
  if (t?.canBeHit()) {
    const speed = Math.hypot(s.vx, s.vz) || 1;
    const [dx, dz] = [t.body.x - s.x, t.body.z - s.z];
    const far = Math.hypot(dx, dz) || 1;
    const k = Math.min(1, C.home * dt * 3);
    s.vx += ((dx / far) * speed - s.vx) * k;
    s.vz += ((dz / far) * speed - s.vz) * k;
  }
  s.yaw = yawOf(s.vx || 0.01, s.vz);
  const { vy } = s;
  if (bounce(s, dt, world, C.keep)) {
    if (vy < -3 && s.vy < 9) s.vy = 9; // always comes up to about head height
    world.events.emit('cookerBounce', s);
  }
  const close = s.age > C.armed && world.targets.some((o) => o !== s.by && o.canBeHit()
    && gapTo(o, s.x, s.y, s.z) < C.touch);
  if (!close && s.life > 0) return;
  strikeWith(s, spec, C.radius, world);
  burst(s, C.blast, C.wall, 'cooker', world);
}
