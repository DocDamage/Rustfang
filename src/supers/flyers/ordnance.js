// Things of Warbringer's that come down on a mark somebody could have read: shoulder rockets, and Operation Zero.
// `target` is the mark, and `target.at` when. `hits` is shared by everything sent together.
import { SUPERS } from '../../config/supers.js';
import { ULTIMATES } from '../../config/ultimates.js';
import { deliver, gapTo } from '../../combat/hits.js';
import { countHit, land, shareOf } from '../../ultimates/share.js';
import { blowMines } from '../../weapons/field-mines.js';
import { landed } from '../common.js';
import { burst, fly } from '../flyers.js';

const { suppression } = SUPERS;
const { opzero } = ULTIMATES;
const small = { damage: suppression.part, knock: suppression.rocketKnock, stop: suppression.rocketStop, free: true,
  shot: true, kind: 'blast' };

function under(s, radius, world, strike) {
  for (const t of world.targets) {
    if (t === s.by || !t.canBeHit() || gapTo(t, s.x, s.y, s.z) > radius) continue;
    const [dx, dz] = [t.body.x - s.x, t.body.z - s.z];
    const far = Math.hypot(dx, dz) || 1;
    strike(t, dx / far, dz / far);
  }
  blowMines(world, s.by, s.x, s.y, s.z, radius);
}

export function podRocket(s, dt, world) {
  s.vy -= suppression.gravity * dt;
  if (!fly(s, dt, world) && s.life > 0) return;
  under(s, suppression.burst, world, (t, dx, dz) => deliver(world, s.by, t, small, dx, dz));
  burst(s, suppression.burst, suppression.rocketWall, 'podRocket', world);
}

export function heavyRound(s, dt, world) {
  if (!fly(s, dt, world) && s.life > 0) return;
  under(s, opzero.radius, world, (t, dx, dz) => {
    if (s.hits.filter((one) => one === t).length >= opzero.most) return;
    s.hits.push(t);
    const answer = land(world, s.by, t, opzero.part, s.look ? opzero.last : opzero.knock, opzero.stop, dx, dz);
    if (landed(answer)) countHit(s.by, shareOf(t, opzero.part), opzero.name);
  });
  burst(s, opzero.blast, opzero.wall, 'heavyRound', world);
}
