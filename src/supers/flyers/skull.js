// Tombhaul's shell: worth most to whoever it meets first, and a little to everybody who was standing with them.
import { CAR_MOVES } from '../../config/car-moves.js';
import { burst, fly, strikeWith } from '../flyers.js';

const spec = CAR_MOVES.tombhaul.neutral;
const direct = { damage: spec.damage, knock: spec.knock, stop: spec.stop, heavy: true, shot: true, kind: 'skull' };
const near = { damage: spec.splash, knock: spec.splashKnock, stop: 0.04, shot: true, kind: 'blast' };

export default function skull(s, dt, world) {
  s.vy -= spec.gravity * dt;
  s.yaw = Math.atan2(s.vx, s.vz);
  const stopped = fly(s, dt, world);
  const hit = strikeWith(s, direct, spec.radius, world);
  if (!stopped && !hit && s.hits.length === 0 && s.life > 0) return;
  strikeWith(s, near, spec.blast, world);
  burst(s, spec.blast, spec.wall, 'skull', world);
}
