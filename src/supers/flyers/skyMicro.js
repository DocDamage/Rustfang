// A micro-missile: quick, light, and bad at corners, unless somebody has been pointed out to it.
import { MICRO } from '../../config/kits/skyreaver.js';
import { gapTo } from '../../combat/hits.js';
import { burst, fly, homeIn } from '../flyers.js';
import { deliver } from '../../combat/hits.js';

const blow = { damage: MICRO.damage, knock: MICRO.knock, stop: MICRO.stop, shot: true, kind: 'blast' };

/** `hits` is shared by one volley, and has somebody in it once for every missile that found them. */
export default function skyMicro(s, dt, world) {
  const { target: t } = s;
  if (t?.canBeHit() && s.age > 0.12) homeIn(s, t.body.x, t.body.y + 1.4, t.body.z, s.look ? MICRO.sure : MICRO.turn,
    dt);
  s.yaw = Math.atan2(s.vx, s.vz);
  const stopped = fly(s, dt, world);
  const speed = Math.hypot(s.vx, s.vz) || 1;
  const hit = world.targets.find((one) => one !== s.by && one.canBeHit() && gapTo(one, s.x, s.y, s.z) < MICRO.radius);
  if (!stopped && !hit && s.life > 0) return;
  if (hit && s.hits.filter((one) => one === hit).length < MICRO.most) {
    s.hits.push(hit);
    deliver(world, s.by, hit, blow, s.vx / speed, s.vz / speed);
  }
  burst(s, MICRO.blast, MICRO.wall, 'skyMicro', world);
}
