// Pressure Cooker: thrown out of the serving hatch with the lid taped down.
import { SUPERS } from '../config/supers.js';
import { seekTarget } from '../combat/targeting.js';
import { nameIt } from './common.js';
import { sendFlyer } from './flyers.js';

const { cooker } = SUPERS;

export function startCooker(f, world) {
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const target = seekTarget(world, f, sin, cos, cooker.seek);
  const { body: b } = f;
  let [dx, dz] = [sin, cos];
  if (target) {
    const far = Math.hypot(target.body.x - b.x, target.body.z - b.z) || 1;
    [dx, dz] = [(target.body.x - b.x) / far, (target.body.z - b.z) / far];
  }
  sendFlyer(world, f, 'cooker', { x: b.x + dx, y: b.y + 3.6, z: b.z + dz, vx: dx * cooker.speed, vy: cooker.lift,
    vz: dz * cooker.speed, life: cooker.fuse, target });
  Object.assign(f.super, { time: cooker.wait });
  nameIt(f, cooker.name);
}

export function tickCooker(f, dt) {
  f.super.time -= dt;
  if (f.super.time <= 0) f.super.on = '';
}
