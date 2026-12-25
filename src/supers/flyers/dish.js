// One order, on fire. `hits` is shared by the whole meal, and has somebody in it once for every dish they wore.
import { ULTIMATES } from '../../config/ultimates.js';
import { gapTo } from '../../combat/hits.js';
import { countHit, land, shareOf } from '../../ultimates/share.js';
import { landed } from '../common.js';
import { burst, fly } from '../flyers.js';

const { dinner } = ULTIMATES;

export default function dish(s, dt, world) {
  s.vy -= dinner.gravity * dt;
  const stopped = fly(s, dt, world);
  if (!stopped && s.life > 0) return;
  for (const t of world.targets) {
    if (t === s.by || !t.canBeHit() || gapTo(t, s.x, s.y, s.z) > dinner.radius) continue;
    if (s.hits.filter((one) => one === t).length >= dinner.most) continue;
    s.hits.push(t);
    const [dx, dz] = [t.body.x - s.x, t.body.z - s.z];
    const far = Math.hypot(dx, dz) || 1;
    if (landed(land(world, s.by, t, dinner.part, dinner.knock, dinner.stop, dx / far, dz / far))) {
      countHit(s.by, shareOf(t, dinner.part), dinner.name);
    }
  }
  burst(s, dinner.blast, dinner.wall, 'dinner', world);
}
