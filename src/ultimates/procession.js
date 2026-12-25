// Funeral Procession: everyone he has ever carried comes down the road behind him, three abreast, and does not slow
// down for anybody.
import { ULTIMATES } from '../config/ultimates.js';
import { seekTarget } from '../combat/targeting.js';
import { faceTarget } from '../supers/common.js';
import { sendFlyer } from '../supers/flyers.js';
import { endUltimate } from './share.js';

const { procession } = ULTIMATES;

export function startProcession(f, world) {
  const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), procession.seek);
  Object.assign(f.super, { target: t, step: 0, time: 0 });
}

export function windProcession(f, dt) {
  f.body.vx *= 0.82;
  f.body.vz *= 0.82;
  faceTarget(f, f.super.target, 5, dt);
}

function sendRow(f, world) {
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const hits = []; // one row hurts nobody twice
  const middle = (procession.abreast - 1) / 2;
  for (let i = 0; i < procession.abreast; i++) {
    const side = (i - middle) * procession.apart;
    const back = procession.from + Math.abs(i - middle) * 2.5;
    sendFlyer(world, f, 'cortege', { x: b.x - sin * back + cos * side, y: b.y + 0.1, z: b.z - cos * back - sin * side,
      vx: sin * procession.speed, vz: cos * procession.speed, yaw: f.yaw, life: procession.life, target: f.super.target,
      hits, look: (f.super.step + i) % 3 });
  }
  world.events.emit('cortege', { by: f, step: f.super.step });
}

export function runProcession(f, cmd, dt, world) {
  const s = f.super;
  f.body.vx *= 0.82;
  f.body.vz *= 0.82;
  s.time -= dt;
  if (s.time > 0) return;
  if (s.step >= procession.waves) {
    endUltimate(f, world);
    return;
  }
  faceTarget(f, s.target, 9, 0.1);
  sendRow(f, world);
  s.step += 1;
  s.time = procession.gap;
}
