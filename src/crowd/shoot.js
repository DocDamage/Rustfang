// The button that turns passengers into ammunition. What each car does with them is in the meat folder.
import { MEAT, MEAT_CONE, MEAT_RANGE } from '../config/crowd.js';
import { isUltimate } from '../config/kits.js';
import { CAR } from '../core/fighter.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { sendFlyer } from '../supers/flyers.js';
import { aimFrom, muzzleOf } from '../weapons/aim.js';
import { endWhirl, startWhirl, tickWhirl } from './meat/flail.js';
import { LAUNCHERS } from './meat/launchers.js';

const muzzle = { x: 0, y: 0, z: 0 };
const aim = { x: 0, y: 0, z: 0, target: null };

/** Loaded, on wheels, and free to use it. */
export const mayShoot = (f) => f.meat.cargo.length > 0 && f.form === CAR && f.state === 'ok' && !f.tie.kind
  && !isUltimate(f.super.on);

/** Sends one passenger off. `more` holds whatever that kind of flyer wants besides a way to go. */
export function fire(f, kind, { x, y, z }, { vx, vy, vz }, more, world) {
  const look = f.meat.cargo.shift();
  const { life } = MEAT[f.def.id];
  const s = sendFlyer(world, f, kind, { x, y, z, vx, vy, vz, yaw: Math.atan2(vx, vz), life, look, ...more });
  world.events.emit('meatShot', { by: f, kind, x, y, z, vx, vy, vz, left: f.meat.cargo.length });
  return s;
}

/** Answers the grab button of a car, and keeps the guns quiet while it is held, since a controller shares a button. */
export function tickMeat(f, cmd, dt, world) {
  const { meat } = f;
  if (meat.whirl > 0) {
    tickWhirl(f, dt, world);
    if (meat.whirl > 0 && !wasPressed(cmd, ACT.grab) && mayShoot(f)) return;
    aimFrom(f, cmd, world, muzzleOf(f, 0, muzzle), MEAT_RANGE, MEAT_CONE, aim);
    endWhirl(f, aim, fire, world);
    return;
  }
  if (!mayShoot(f) || !isHeld(cmd, ACT.grab)) return;
  cmd.held &= ~ACT.gun;
  cmd.pressed &= ~ACT.gun;
  const spec = MEAT[f.def.id];
  const launcher = LAUNCHERS[f.def.id];
  if (world.time - meat.at < spec.wait || (!launcher.auto && !wasPressed(cmd, ACT.grab))) return;
  meat.at = world.time;
  if (launcher.whirls) {
    startWhirl(f, world);
    return;
  }
  aimFrom(f, cmd, world, muzzleOf(f, 0, muzzle), MEAT_RANGE, MEAT_CONE, aim);
  launcher.shoot(f, spec, muzzle, aim, (kind, from, way, more) => fire(f, kind, from, way, more, world), world);
}
