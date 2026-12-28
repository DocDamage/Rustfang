import {mountedContact} from '../combat/mounted-contact.js';
// Blade Cyclone: every wheel and the chainsaw held out while he spins down the street, dragging people along.
import { SUPERS } from '../config/supers.js';
import { cancelAttack } from '../combat/attack.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { turnToward, yawOf } from '../core/maths.js';
import { readWish } from '../robots/steering.js';
import { boom, hitAround, nameIt } from './common.js';

const { cyclone } = SUPERS;
const bite = { damage: cyclone.bite, knock: [0, 1], stop: 0.02, free: true, kind: 'super' };
const last = { damage: cyclone.last, knock: cyclone.knock, stop: cyclone.stop, heavy: true, free: true, kind: 'super' };

export function startCyclone(f, world) {
  cancelAttack(f);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  Object.assign(f.super, { target: seekTarget(world, f, sin, cos, cyclone.seek), time: cyclone.time, step: 0,
    x: f.yaw, y: 0 });
}

/** Bites everyone in reach, and carries them along. Returns true when there was somebody to bite. */
function chew(f, world) {
  const { body: b } = f;
  let count = 0;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || gapTo(t, b.x, b.y + 1.6, b.z) > cyclone.radius) continue;
    const contact=mountedContact(world,f,t,b.x, b.y + 1.6, b.z,cyclone.radius);
    if(contact===null)continue;
    const answer = deliver(world, f, t, bite, 0, 0, 1, contact);
    if (answer === 'parried') return false;
    if (answer !== 'hit' && answer !== 'broken') continue;
    count += 1;
    t.body.vx = b.vx + (b.x - t.body.x) * cyclone.pull;
    t.body.vz = b.vz + (b.z - t.body.z) * cyclone.pull;
  }
  f.hitstop = 0;
  if (count) world.events.emit('cycloneBite', f);
  return count > 0;
}

export function tickCyclone(f, dt, world, cmd) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  const w = readWish(cmd);
  const { target: t } = s;
  // `x` holds the way he is going; he is spinning far too fast to be facing it.
  if (w.size > 0.3) s.x = turnToward(s.x, yawOf(w.x, w.z), cyclone.turn * dt);
  else if (t?.canBeHit()) s.x = turnToward(s.x, yawOf(t.body.x - b.x || 0.01, t.body.z - b.z), cyclone.turn * dt);
  f.yaw = s.x;
  b.vx = Math.sin(s.x) * cyclone.speed;
  b.vz = Math.cos(s.x) * cyclone.speed;
  b.vy = b.grounded ? 0 : Math.max(-14, b.vy - 24 * dt);
  s.y -= dt; // until the next bite
  if (s.y <= 0 && s.step < cyclone.bites) {
    if (chew(f, world)) {
      s.step += 1;
      s.y = cyclone.beat;
    }
    if (s.on !== 'cyclone') return; // parried in the middle of it
  }
  if (s.time > 0 && !(s.step === cyclone.bites && s.y <= 0)) return;
  hitAround(world, f, last, b.x, b.y + 1.6, b.z, cyclone.radius + 0.6);
  boom(world, f, b.x, b.y + 1.4, b.z, cyclone.blast, cyclone.wall, 'cyclone');
  s.on = '';
  s.doneAt = world.time;
  nameIt(f, cyclone.name);
}
