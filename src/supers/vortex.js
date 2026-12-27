import {mountedContact} from '../combat/mounted-contact.js';
// Vortex: jaw down, fan up, and everybody in the street starts leaning the same way. Then it shuts.
import { SUPERS } from '../config/supers.js';
import { cancelAttack } from '../combat/attack.js';
import { gapTo, deliver } from '../combat/hits.js';
import { scar } from '../city/scars.js';
import { hold, landed, nameIt } from './common.js';
import { drawIn, swallowShots } from './suck.js';

const { vortex } = SUPERS;
const spec = { damage: vortex.damage, knock: vortex.knock, stop: vortex.stop, heavy: true, free: true, kind: 'super' };
const MOUTH = { reach: vortex.reach, wide: 0.1, swallow: 3, pull: 40 };

export function startVortex(f) {
  cancelAttack(f);
  Object.assign(f.super, { time: vortex.time, step: 0, wind: 0 });
}

function snap(f, world) {
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  let count = 0;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || gapTo(t, b.x + sin * 1.8, b.y + 1.4, b.z + cos * 1.8) > vortex.bite * 0.7) continue;
    const contact=mountedContact(world,f,t,b.x + sin * 1.8, b.y + 1.4, b.z + cos * 1.8,vortex.bite * 0.7);
    if(contact===null)continue;
    if (landed(deliver(world, f, t, spec, sin, cos, 1, contact))) count += 1;
  }
  scar(world, b.x + sin * 3, b.y + 1.6, b.z + cos * 3, 3, vortex.wall, f);
  nameIt(f, vortex.name);
  world.events.emit('jawsShut', { by: f, count });
}

export function tickVortex(f, dt, world, cmd) {
  const s = f.super;
  s.time -= dt;
  hold(f, dt);
  if (s.step === 0) {
    f.yaw += Math.atan2(Math.sin(cmd.aimYaw - f.yaw), Math.cos(cmd.aimYaw - f.yaw)) * Math.min(1, dt * 4);
    drawIn(f, vortex, dt, world);
    swallowShots(f, MOUTH, dt, world);
    if (s.time > 0) return;
    Object.assign(s, { step: 1, time: vortex.end });
    snap(f, world);
    return;
  }
  if (s.time <= 0) s.on = '';
}
