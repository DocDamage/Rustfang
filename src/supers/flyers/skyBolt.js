// Skyreaver's plasma. The bolts of one sweep share a list, so nobody is ever hit by two of them.
import { CAR_MOVES } from '../../config/car-moves.js';
import { burst, fly, strikeWith } from '../flyers.js';

const spec = CAR_MOVES.skyreaver.neutral;
const blow = { damage: spec.damage, knock: spec.knock, stop: spec.stop, heavy: true, shot: true, kind: 'plasma' };

export default function skyBolt(s, dt, world) {
  const stopped = fly(s, dt, world);
  const hit = strikeWith(s, blow, spec.radius, world);
  if (stopped || hit) burst(s, 1.8, stopped ? spec.wall : 0, 'skyBolt', world);
}
