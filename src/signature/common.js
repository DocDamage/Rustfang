import {volumeContact} from '../combat/armor-contact.js';
// Small things most signature parts need.
import { deliver, gapTo } from '../combat/hits.js';
import { turnToward, yawOf } from '../core/maths.js';
import { readWish } from '../robots/steering.js';

export const landed = (answer) => answer === 'hit' || answer === 'broken';

/** Slows to a stop. */
export function brake(f, keep = 0.84) {
  f.body.vx *= keep;
  f.body.vz *= keep;
}

/** How squarely something comes from ahead: 1 is dead ahead, -1 from behind. */
export function aheadness(f, x, z) {
  const [dx, dz] = [x - f.body.x, z - f.body.z];
  return (dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw)) / (Math.hypot(dx, dz) || 1);
}

/** Where the stick points in the world, or straight ahead when it is let go. */
export function steered(f, cmd) {
  const w = readWish(cmd);
  return w.size > 0.35 ? [w.x, w.z] : [Math.sin(f.yaw), Math.cos(f.yaw)];
}

/** Turns on the spot toward the stick, at `rate` radians a second. */
export function turnBy(f, cmd, rate, dt) {
  const w = readWish(cmd);
  if (w.size > 0.2) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), rate * dt);
}

/** Lands one blow of the part at work on somebody, along `dirX, dirZ`. */
export function strike(f, t, { reach, radius, height, damage, knock, stop, heavy = true,
  down, pierce = false }, dirX, dirZ, world, name, contact) {
  const hit = { reach, radius, height, damage, knock, stop, heavy, down, pierce, kind: 'signature' };
  const answer = deliver(world, f, t, hit, dirX, dirZ,1,contact);
  if (landed(answer)) {
    f.sign.met = true;
    Object.assign(f.combo, { name, log: 'SIGNATURE' });
  }
  return answer;
}

/**
 * Hits everybody around a point whom the part has not hit yet. `way` is the direction they are knocked in; without it
 * they fly away from the point. Returns how many it hurt.
 */
export function strikeAround(f, blow, [x, y, z], radius, world, name, way = null) {
  let count = 0;
  for (const t of world.targets) {
    if (t === f || f.sign.hits.includes(t) || !t.canBeHit() || gapTo(t, x, y, z) > radius) continue;
    const contact=volumeContact(world,t,x,y,z,radius);
    if(contact===null)continue;
    f.sign.hits.push(t);
    const [dx, dz] = [t.body.x - x, t.body.z - z];
    const far = Math.hypot(dx, dz);
    const [ax, az] = way ?? (far < 0.4 ? [Math.sin(f.yaw), Math.cos(f.yaw)] : [dx / far, dz / far]);
    const answer = strike(f, t, blow, ax, az, world, name,contact);
    if (landed(answer)) count += 1;
    if (answer === 'parried' || answer === 'clash' || !f.sign.on) break;
  }
  return count;
}
