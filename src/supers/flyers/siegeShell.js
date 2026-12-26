// Warbringer's shells: the one he stops for, and the ones he does not. Worth most to whoever it meets first. `look`
// says which it is.
import { CAR_MOVES } from '../../config/car-moves.js';
import { SUPERS } from '../../config/supers.js';
import { blowMines } from '../../weapons/field-mines.js';
import { burst, fly, strikeWith } from '../flyers.js';

const KINDS = [CAR_MOVES.warbringer.neutral, SUPERS.barrage].map((spec, i) => ({
  ...spec,
  direct: { damage: spec.damage, knock: spec.knock, stop: spec.stop, heavy: true, shot: true, free: i > 0,
    kind: 'shell' },
  near: { damage: spec.splash, knock: spec.splashKnock, stop: 0.04, shot: true, kind: 'blast' },
}));

export default function siegeShell(s, dt, world) {
  const spec = KINDS[s.look];
  s.vy -= spec.gravity * dt;
  s.yaw = Math.atan2(s.vx, s.vz);
  const stopped = fly(s, dt, world);
  const hit = strikeWith(s, spec.direct, spec.radius, world);
  if (!stopped && !hit && s.hits.length === 0 && s.life > 0) return;
  strikeWith(s, spec.near, spec.blast, world);
  blowMines(world, s.by, s.x, s.y, s.z, spec.blast);
  burst(s, spec.blast, spec.wall, 'siegeShell', world);
}
