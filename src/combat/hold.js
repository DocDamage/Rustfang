import {scriptedContact} from './armor-contact.js';
// Carrying a scooped target overhead for a moment.
import { COMBAT } from '../config/combat.js';

export function grabOntoHood(f, target, world) {
  if(scriptedContact(world,f,target,{volume:'hood'})===null)return;
  f.hold.target = target;
  f.hold.time = COMBAT.holdTime;
  target.beHeld(f);
  world.events.emit('scoop', f);
}

export function releaseHold(f) {
  const target = f.hold.target;
  f.hold.target = null;
  f.hold.time = 0;
  if (target) target.letGo();
  return target;
}

/** Keeps the target above the holder, and tosses it if nothing follows. */
export function tickHold(f, dt) {
  const { target } = f.hold;
  if (!target) return;
  f.hold.time -= dt;
  const b = target.body;
  const k = 1 - Math.exp(-22 * dt);
  const x = f.body.x + Math.sin(f.yaw) * 1.1;
  const z = f.body.z + Math.cos(f.yaw) * 1.1;
  b.x += (x - b.x) * k;
  b.y += (f.body.y + 4.1 - b.y) * k;
  b.z += (z - b.z) * k;
  if (f.hold.time > 0) return;
  releaseHold(f);
  b.vx = Math.sin(f.yaw) * 9;
  b.vz = Math.cos(f.yaw) * 9;
  b.vy = 5;
}
