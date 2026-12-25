// The saw: straight at somebody, off every wall in between, and on to the next one.
import { SUPERS } from '../../config/supers.js';
import { scar } from '../../city/scars.js';
import { bounce, floorUnder, homeIn, nextVictim, strikeWith } from '../flyers.js';

const { ripper } = SUPERS;
const spec = { damage: ripper.damage, knock: ripper.knock, stop: ripper.stop, heavy: true, free: true, shot: true,
  kind: 'super' };

export default function saw(s, dt, world) {
  if (!s.target?.canBeHit() || s.hits.includes(s.target)) s.target = nextVictim(s, world, ripper.seek);
  const { target: t } = s;
  if (t) {
    const gap = Math.hypot(t.body.x - s.x, t.body.z - s.z);
    homeIn(s, t.body.x, t.body.y + 1.3, t.body.z, gap < ripper.near ? ripper.sharp : ripper.turn, dt);
  } else s.vy = (floorUnder(s, world) + 1.2 - s.y) * 6;
  const { x, y, z } = s;
  if (bounce(s, dt, world)) {
    scar(world, x, y, z, ripper.scar, ripper.wall, s.by);
    world.events.emit('sawBounce', s);
    if (s.bounces > ripper.bounces) s.life = 0;
  }
  const hit = strikeWith(s, spec, ripper.radius, world);
  if (hit) world.events.emit('sawBite', { by: s.by, target: hit, x: s.x, y: s.y, z: s.z });
}
