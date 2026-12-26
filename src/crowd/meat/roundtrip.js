// Skidrift: stuck by the belt buckle to a magnet the size of a dustbin lid, and thrown in a circle. It hits on the way
// out, hits again on the way back, and whoever is on it may well be back in the seat for another go. Once.
import { MEAT } from '../../config/crowd.js';
import { CAR } from '../../core/fighter.js';
import { floorUnder, fly, homeIn, strikeWith } from '../../supers/flyers.js';
import { splash } from './splash.js';
import { specOf } from './spec.js';

const FLOAT = 1.5; // metres off the road

export function shootRoundTrip(f, spec, from, way, send) {
  const [flat, side] = [Math.hypot(way.x, way.z) || 1, f.meat.cargo.length % 2 ? 1 : -1];
  const [x, z] = [way.x / flat, way.z / flat];
  // Out to one side of them, so that it comes in on a curve.
  const [sin, cos] = [Math.sin(spec.bow * side), Math.cos(spec.bow)];
  const t = way.target;
  const far = t ? Math.hypot(t.body.x - from.x, t.body.z - from.z) : spec.range;
  send('roundtrip', from, { vx: (x * cos + z * sin) * spec.speed, vy: 0, vz: (z * cos - x * sin) * spec.speed },
    { target: t, goal: { x: from.x + x * (far + spec.past), z: from.z + z * (far + spec.past) } });
}

const mayCatch = (f) => f.alive && f.form === CAR && f.state === 'ok';

/** Home again. The first time, the seat is still warm. */
function comeHome(s, world) {
  const { meat, body: b } = s.by;
  const tired = meat.tired ??= [];
  const again = !tired.includes(s.look) && meat.cargo.length < MEAT.skidrift.carry;
  world.events.emit('skidCatch', { by: s.by, x: b.x, y: b.y + 1.6, z: b.z, again });
  if (!again) {
    splash(s, null, 0, world);
    return;
  }
  s.life = 0;
  tired.push(s.look);
  if (tired.length > 12) tired.shift();
  meat.cargo.push(s.look);
}

export default function roundtrip(s, dt, world) {
  const { turn, home, radius, wall, reach, near } = MEAT.skidrift;
  const { by, goal } = s;
  const back = s.bounces > 0; // on its way home
  if (!back) homeIn(s, goal.x, s.y, goal.z, turn, dt);
  else if (mayCatch(by)) homeIn(s, by.body.x, s.y, by.body.z, home, dt);
  s.vy = (floorUnder(s, world) + FLOAT - s.y) * 7;
  s.yaw = s.age * 16;
  const stopped = fly(s, dt, world);
  const hit = strikeWith(s, specOf('skidrift'), radius, world);
  if (hit) world.events.emit('skidDiscHit', { x: s.x, y: s.y, z: s.z, by });
  const far = Math.hypot(goal.x - s.x, goal.z - s.z);
  const past = (goal.x - s.x) * s.vx + (goal.z - s.z) * s.vz < 0;
  if (!back && (far < near || (past && far < near * 4) || s.age > reach)) {
    Object.assign(s, { bounces: 1, hits: [] }); // everybody may be hit once more
    world.events.emit('skidDiscTurn', s);
  } else if (back && mayCatch(by) && Math.hypot(by.body.x - s.x, by.body.z - s.z) < 2.6
    && Math.abs(by.body.y - s.y) < 4) {
    comeHome(s, world);
    return;
  }
  if (stopped || s.life <= 0) splash(s, null, wall, world);
}
