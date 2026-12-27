import {releaseSeat} from '../stages/world/grift-passengers.js';
// Moving a fighter somewhere else in one go.
import { makeWhole } from '../build/dress.js';
import { createStunt } from '../combat/stunts.js';
import { mend } from '../combat/victim.js';
import { emptyStore } from '../crowd/store.js';
import { createSign } from '../signature/state.js';
import { groundAt } from '../physics/queries.js';
import { rememberPrevious } from './fighter.js';
import { noTurn } from './turns.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Moves a fighter somewhere else, whole again, and stops everything it was doing. */
export function placeFighter(world, f, x, y, z, yaw) {
  const b = f.body;
  releaseSeat(f);
  f.placement=(f.placement??0)+1;
  makeWhole(f);
  mend(f);
  f.arms.burn = 0;
  f.riding = null;
  emptyStore(f);
  const height = y ?? groundAt(world.colliders, x, z, 200, 0, 0.5, ground).y;
  Object.assign(b, { x, y: height, z, vx: 0, vy: 0, vz: 0, grounded: true, climbRate: 0 });
  Object.assign(b.ride, { on: false, over: false, vert: false });
  noTurn(b.tilt);
  Object.assign(f.car, { pitch: 0, roll: 0, spinX: 0, spinY: 0, spinZ: 0 });
  f.climb.active = false;
  f.climb.run = 0;
  f.swing.kind = '';
  f.gear.on = false;
  f.slam = false;
  f.stunt = createStunt();
  f.sign = createSign();
  f.yaw = yaw;
  rememberPrevious(f);
}
