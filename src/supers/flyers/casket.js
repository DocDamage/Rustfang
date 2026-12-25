// The coffin: follows its customer, bursts, and lets the staff out.
import { SUPERS } from '../../config/supers.js';
import { burst, fly, homeIn, nextVictim, sendFlyer, strikeWith } from '../flyers.js';

const { casket } = SUPERS;
const spec = { damage: casket.damage, knock: casket.knock, stop: casket.stop, heavy: true, free: true, shot: true,
  kind: 'super' };

function open(s, world) {
  const { x, y, z, by } = s;
  burst(s, casket.blast, casket.wall, 'casket', world);
  world.events.emit('casketOpen', { by, x, y, z });
  for (let i = 0; i < casket.ghosts; i++) {
    const a = (i / casket.ghosts) * Math.PI * 2 + s.yaw;
    sendFlyer(world, by, 'ghost', { x, y: y + 0.6, z, vx: Math.sin(a) * 9, vy: 11, vz: Math.cos(a) * 9, yaw: a,
      life: casket.ghostLife, target: s.target, look: i });
  }
}

export default function coffin(s, dt, world) {
  if (!s.target?.canBeHit()) s.target = nextVictim(s, world, casket.seek);
  const { target: t } = s;
  if (t) {
    const gap = Math.hypot(t.body.x - s.x, t.body.z - s.z);
    homeIn(s, t.body.x, t.body.y + 1.8, t.body.z, gap < casket.near ? casket.sharp : casket.turn, dt);
  }
  s.yaw = Math.atan2(s.vx, s.vz);
  const stopped = fly(s, dt, world);
  if (strikeWith(s, spec, casket.radius, world) || stopped || s.life <= 0) open(s, world);
}
