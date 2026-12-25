// Homing Casket: the tailgate drops, and somebody's name is already on it.
import { SUPERS } from '../config/supers.js';
import { seekTarget } from '../combat/targeting.js';
import { nameIt } from './common.js';
import { sendFlyer } from './flyers.js';

const { casket } = SUPERS;

export function startCasket(f, world) {
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const target = seekTarget(world, f, sin, cos, casket.seek);
  // Out over the roof, so that it clears his own bonnet.
  sendFlyer(world, f, 'casket', { x: b.x + sin * 0.6, y: b.y + 2.7, z: b.z + cos * 0.6, target, life: casket.life,
    vx: sin * casket.speed, vy: 3, vz: cos * casket.speed, yaw: f.yaw });
  f.super.time = casket.recoil;
  b.vx -= sin * 5;
  b.vz -= cos * 5;
  nameIt(f, casket.name);
}

export function tickCasket(f, dt) {
  f.super.time -= dt;
  if (f.super.time <= 0) f.super.on = '';
}
