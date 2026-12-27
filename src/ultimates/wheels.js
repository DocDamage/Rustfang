import {mountedContact} from '../combat/mounted-contact.js';
// Hell on Wheels: the car becomes a comet at twice its top speed, goes through whoever and whatever it can, and ends
// in an explosion. It can be steered, and set off early.
import { scar } from '../city/scars.js';
import { gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { turnToward, yawOf } from '../core/maths.js';
import { countHit, land, shareOf } from './share.js';

const { wheels } = ULTIMATES;
const FUSE = [ACT.ultimate, ACT.super, ACT.transform]; // any of these sets it off early

export function startWheels(f, world) {
  const s = f.super;
  Object.assign(s, { time: wheels.time, hits: [], stuck: 0, x: f.body.x, z: f.body.z });
  s.target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), wheels.seek);
  f.car.looseGrip = 0;
}

function aim(f, rate, dt) {
  const { target: t } = f.super;
  if (!t || !t.canBeHit()) return;
  const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
  if (dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw) > 1) f.yaw = turnToward(f.yaw, yawOf(dx, dz), rate * dt);
}

/** Tyres screaming, going nowhere. */
export function windWheels(f, dt) {
  f.body.vx *= 0.86;
  f.body.vz *= 0.86;
  aim(f, 5, dt);
}

function explode(f, world) {
  const { x, y, z } = f.body;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || gapTo(t, x, y + 1, z) > wheels.blast) continue;
    const [dx, dz] = [t.body.x - x, t.body.z - z];
    const gap = Math.hypot(dx, dz) || 1;
    const answer = land(world, f, t, wheels.burst, wheels.burstKnock, 0.1, dx / gap, dz / gap);
    if (answer === 'hit' || answer === 'broken') countHit(f, shareOf(t, wheels.burst), wheels.name);
  }
  scar(world, x, y + 1.4, z, wheels.blast * 0.75, wheels.wall, f);
  world.events.emit('blast', { x, y: y + 1.4, z, size: wheels.blast, id: 'wheels', by: f });
  world.events.emit('ultEnd', { by: f, kind: 'wheels' });
  f.super.on = '';
  Object.assign(f.body, { vx: f.body.vx * 0.3, vz: f.body.vz * 0.3, vy: 13, grounded: false });
}

export function runWheels(f, cmd, dt, world) {
  const s = f.super;
  const b = f.body;
  s.time -= dt;
  f.yaw -= cmd.moveX * wheels.steer * dt;
  if (Math.abs(cmd.moveX) < 0.4) aim(f, wheels.home, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const speed = f.def.topSpeed * wheels.pace;
  // Clipping a corner is nothing to a comet. Getting nowhere against a wall is the end of it.
  const going = Math.hypot(b.x - s.x, b.z - s.z) / dt > speed * wheels.slow;
  s.stuck = b.wall.hit && !going ? s.stuck + dt : 0;
  Object.assign(s, { x: b.x, z: b.z });
  b.vx = sin * speed;
  b.vz = cos * speed;
  for (const t of world.targets) {
    if (t === f || s.hits.includes(t) || !t.canBeHit()) continue;
    if (gapTo(t, b.x + sin * wheels.reach, b.y + 1, b.z + cos * wheels.reach) > wheels.radius) continue;
    const contact=mountedContact(world,f,t,b.x + sin * wheels.reach, b.y + 1, b.z + cos * wheels.reach,wheels.radius);
    if(contact===null)continue;
    s.hits.push(t);
    const answer = land(world, f, t, wheels.hit, wheels.knock, wheels.stop, sin, cos, contact);
    if (answer === 'hit' || answer === 'broken') countHit(f, shareOf(t, wheels.hit), wheels.name);
    f.hitstop = 0; // nothing slows it down
  }
  const early = s.time < wheels.time - 0.25 && FUSE.some((action) => wasPressed(cmd, action));
  if (s.stuck > wheels.stuck || early || s.time <= 0) explode(f, world);
}
