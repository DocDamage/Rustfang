// Runs whichever signature gear the fighter carries. Every kind has the same four steps:
//   start(f, cmd, world) false to refuse    tick(f, cmd, dt, world) false when it runs out
//   stop(f, cmd, world) when let go          touch(f, before, world) after the body moved; true to stay out
import { GEAR, TRAVERSAL } from '../config/traversal.js';
import { drainTurbo } from '../core/turbo.js';
import { HOOK } from './gear/hook.js';
import { HOVER } from './gear/hover.js';
import { MEATBALL } from './gear/meatball.js';
import { ROCKETS } from './gear/rockets.js';
import { SKATES } from './gear/skates.js';
import { VTOL } from './gear/vtol.js';
import { WINGS } from './gear/wings.js';

const KINDS = { rockets: ROCKETS, wings: WINGS, hook: HOOK, skates: SKATES, hover: HOVER, meatball: MEATBALL,
  vtol: VTOL };

export const gearOf = (f) => TRAVERSAL[f.def.id].gear;

export function startGear(f, cmd, world) {
  const kind = gearOf(f);
  if (GEAR[kind].drain && f.turbo.value < 6) return false;
  if (KINDS[kind].start(f, cmd, world) === false) return false;
  f.gear.on = true;
  f.gear.time = 0;
  f.gear.at = world.time;
  f.trick.name = '';
  world.events.emit('gear', f);
  return true;
}

/** Puts the gear away. `cmd` is missing when something else, such as a change of form, cuts it short. */
export function stopGear(f, cmd, world) {
  if (!f.gear.on) return;
  f.gear.on = false;
  f.gear.hooked = false;
  if (cmd) KINDS[gearOf(f)].stop?.(f, cmd, world);
  world.events.emit('gearOff', f);
}

/** Moves the robot. Returns true while the gear owns its movement. */
export function tickGear(f, cmd, dt, world) {
  const { gear } = f;
  if (!gear.on) return false;
  const kind = gearOf(f);
  gear.time += dt;
  const { drain } = GEAR[kind];
  if ((drain && !drainTurbo(f, drain * dt)) || KINDS[kind].tick(f, cmd, dt, world) === false) {
    stopGear(f, cmd, world);
    return false;
  }
  return true;
}

/** After the body has moved: most gear folds away on contact, some of it lives for contact. */
export function touchGear(f, vx, vy, vz, world) {
  if (!f.gear.on) return;
  const { grounded, wall } = f.body;
  if (!grounded && !wall.hit) return;
  if (!KINDS[gearOf(f)].touch?.(f, vx, vy, vz, world)) stopGear(f, null, world);
}
