// One item of rubbish, travelling at the speed of a complaint. `size` is what it does to whoever it lands on.
import { SUPERS } from '../../config/supers.js';
import { burst, fly, homeIn, strikeWith } from '../flyers.js';

const { returns } = SUPERS;
const spec = { damage: 0, knock: returns.knock, stop: returns.stop, free: true, shot: true, pierce: true,
  kind: 'super' };

export default function trash(s, dt, world) {
  const { target: t } = s;
  if (t?.canBeHit()) homeIn(s, t.body.x, t.body.y + 1.6, t.body.z, returns.turn, dt);
  else s.vy -= 9 * dt;
  s.yaw += dt * 9;
  const stopped = fly(s, dt, world);
  spec.damage = s.size;
  if (strikeWith(s, spec, returns.radius, world) || stopped) burst(s, returns.blast, returns.wall, 'salvo', world);
}
