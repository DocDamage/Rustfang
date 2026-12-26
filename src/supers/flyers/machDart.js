import { ULTIMATES } from '../../config/ultimates.js';
import { burst, fly, homeIn, landWith } from '../flyers.js';

const { redline_dive: dive } = ULTIMATES;

export default function machDart(s, dt, world) {
  const { dart } = dive;
  const t = s.target;
  if (t?.canBeHit() && s.age < dive.lock) homeIn(s, t.body.x, t.body.y + 1, t.body.z, dart.turn, dt);
  const stopped = fly(s, dt, world);
  const hit = landWith(s, dart.part, dart.radius, dart.knock, dart.stop, dive.name, world);
  if (stopped || hit || s.life <= 0) burst(s, dart.blast, dart.wall, 'machDart', world);
}
