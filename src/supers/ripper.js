// Ripsaw Ricochet: the front wheel's guard opens and a saw leaves it, looking for people round corners.
import { SUPERS } from '../config/supers.js';
import { seekTarget } from '../combat/targeting.js';
import { nameIt } from './common.js';
import { sendFlyer } from './flyers.js';

const { ripper } = SUPERS;

export function startRipper(f, world) {
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const target = seekTarget(world, f, sin, cos, ripper.seek);
  sendFlyer(world, f, 'saw', { x: b.x + sin * 1.8, y: b.y + 1.1, z: b.z + cos * 1.8, target, life: ripper.life,
    vx: sin * ripper.speed, vy: 0, vz: cos * ripper.speed });
  f.super.time = ripper.recoil;
  b.vx -= sin * 7;
  b.vz -= cos * 7;
  nameIt(f, ripper.name);
}

export function tickRipper(f, dt) {
  f.super.time -= dt;
  if (f.super.time <= 0) f.super.on = '';
}
