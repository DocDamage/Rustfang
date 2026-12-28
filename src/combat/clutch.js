import {scriptedContact} from './armor-contact.js';
// Getting hold of somebody with both hands. Everybody held this way can hammer their way out again.
import { GRAB } from '../config/props.js';
import { tieUp } from './tie.js';

/** Returns true when it has them. A shield, a parry or a dodge stops it. */
export function clutch(f, t, seconds, world) {
  if(scriptedContact(world,f,t,{...f.attack?.move,volume:'grip'})===null)return false;
  const [vx, vz] = [t.body.vx, t.body.vz];
  const hit = { from: f, shot: false, heavy: true, pierce: false, vx: Math.sin(f.yaw), vy: 0, vz: Math.cos(f.yaw) };
  const answer = t.guard ? t.guard(hit) : 'hit';
  if (answer !== 'hit' && answer !== 'broken') return false;
  t.beHeld(f, seconds);
  t.grab.safe = world.time + seconds + GRAB.safe;
  tieUp(f, t, 'grab', seconds, { presses: 0, shook: -100, harmed: false }, world);
  // Catching something fast drags the catcher along.
  f.body.vx += vx * 0.35;
  f.body.vz += vz * 0.35;
  world.events.emit('grabbed', { by: f, target: t });
  return true;
}
