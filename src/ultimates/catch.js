import {scriptedContact} from '../combat/armor-contact.js';
// Getting hold of people for as long as an ultimate wants them.
import { BOT, shapeBody } from '../core/fighter.js';
import { seekTarget } from '../combat/targeting.js';

/** Where an ultimate that has a place goes: under whoever is being looked at, or a little way ahead. */
export function placeSpot(f, seek, ahead, world) {
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const t = seekTarget(world, f, sin, cos, seek);
  const { x, y, z } = t ? t.body : { x: f.body.x + sin * ahead, y: f.body.y, z: f.body.z + cos * ahead };
  Object.assign(f.super, { target: t, x, y, z });
}

/** Takes hold of somebody, unless they dodge. They are free again when the time is up, whatever happens to `f`. */
export function seize(f, t, seconds, world, upright = false, contact) {
  if(!contact&&scriptedContact(world,f,t,{volume:'grip'})===null)return false;
  const hit = { from: f, heavy: true, pierce: true, shot: false, vx: 0, vy: 0, vz: 0 };
  const answer = t.guard ? t.guard(hit) : 'hit';
  if (answer !== 'hit' && answer !== 'broken') return false;
  t.beHeld(f, seconds);
  if (upright && !t.isDummy && t.form !== BOT && world.bout?.rule !== 'car') {
    t.form = BOT;
    t.marks.flip = world.time;
    shapeBody(t);
  }
  return true;
}
