// A mine. It rolls to a stop, thinks about it, and then waits for a foot. It has a lamp on it, because he believes in
// rules. `bounces` is not zero once something has set it off, and `look` is 1 when it is lying still.
import { CAR_MOVES } from '../../config/car-moves.js';
import { trodden } from '../../weapons/field-mines.js';
import { bounce, burst, strikeWith } from '../flyers.js';

const spec = CAR_MOVES.warbringer.back;
const hurt = { damage: spec.damage, knock: spec.knock, stop: spec.stop, heavy: true, shot: true, kind: 'blast' };

export default function landmine(s, dt, world) {
  if (!s.look && !s.bounces) {
    s.vy -= spec.gravity * dt;
    const met = bounce(s, dt, world, 0.25);
    s.bounces = 0; // that was only the road
    if (met) {
      s.vx *= 0.7;
      s.vz *= 0.7;
      if (Math.abs(s.vy) < 2) Object.assign(s, { look: 1, vx: 0, vy: 0, vz: 0 });
    }
  }
  const armed = s.age > spec.arm;
  if (s.life <= 0) {
    world.events.emit('mineSpent', { by: s.by, x: s.x, y: s.y, z: s.z });
    return;
  }
  if (!s.bounces && !(armed && trodden(s, world))) return;
  strikeWith(s, hurt, spec.blast, world);
  burst(s, spec.blast, spec.wall, 'landmine', world);
}
