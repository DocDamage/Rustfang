import {volumeContact} from '../combat/armor-contact.js';
// Blue Plate Special: up, out of sight, and then a shadow that keeps up with them and gets bigger.
import { ULTIMATES } from '../config/ultimates.js';
import { gapTo } from '../combat/hits.js';
import { footingAt } from '../physics/queries.js';
import { boom, hold } from '../supers/common.js';
import { placeSpot } from './catch.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { special } = ULTIMATES;
const { wave } = special;
const RISE = 0; // what `step` says
const HANG = 1;
const DROP = 2;
const WAVE = 3;
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** Whether he is out of sight, and the shadow at x, y, z is all there is of him. */
export const isAloft = (f) => f.super.on === 'special' && f.super.wind <= 0 && f.super.step === HANG;

export function startSpecial(f, world) {
  placeSpot(f, special.seek, special.ahead, world);
  Object.assign(f.super, { step: RISE, time: special.up, hits: [] });
}

export const windSpecial = (f, dt) => hold(f, dt);

function follow(f, dt, world) {
  const s = f.super;
  const { target: t } = s;
  if (t?.canBeHit() && s.time > special.lock) {
    const [dx, dz] = [t.body.x - s.x, t.body.z - s.z];
    const far = Math.hypot(dx, dz) || 1;
    const step = Math.min(far, special.chase * dt);
    s.x += (dx / far) * step;
    s.z += (dz / far) * step;
  }
  s.y = footingAt(world.colliders, s.x, s.z, Math.max(s.y, t?.body.y ?? 0) + 3, 0.5, 0.3, 0, ground).y;
}

function hit(f, t, part, blow, world, contact) {
  const s = f.super;
  const [dx, dz] = [t.body.x - s.x, t.body.z - s.z];
  const far = Math.hypot(dx, dz) || 1;
  const answer = land(world, f, t, part, blow.knock, blow.stop, dx / far, dz / far, contact);
  if (answer === 'hit' || answer === 'broken') countHit(f, shareOf(t, part), special.name);
}

function arrive(f, world) {
  const s = f.super;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || gapTo(t, s.x, s.y + 1, s.z) > special.radius) continue;
    const contact=volumeContact(world,t,s.x,s.y+1,s.z,special.radius);
    if(contact===null)continue;
    s.hits.push(t);
    hit(f, t, special.part, special, world, contact);
  }
  f.hitstop = 0;
  boom(world, f, s.x, s.y + 1.2, s.z, special.blast, special.wall, 'special');
  world.events.emit('served', { by: f, x: s.x, y: s.y, z: s.z });
}

/** One long ring along the ground. Anybody off it is all right. */
function roll(f, world) {
  const s = f.super;
  const at = (wave.reach / wave.speed - s.time) * wave.speed;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || t.body.y - s.y > wave.high || s.y - t.body.y > 4) continue;
    if (s.hits.filter((one) => one === t).length > 1 || s.waved.includes(t)) continue;
    const far = Math.hypot(t.body.x - s.x, t.body.z - s.z);
    if (Math.abs(far - at) > wave.thick) continue;
    s.waved.push(t);
    hit(f, t, wave.part, wave, world);
  }
  f.hitstop = 0;
}

export function runSpecial(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  if (s.step < WAVE) f.evade.safe = Math.max(f.evade.safe, world.time + 0.1);
  if (s.step === RISE) {
    Object.assign(b, { vx: 0, vy: special.speed, vz: 0 });
    if (s.time > 0) return;
    Object.assign(s, { step: HANG, time: special.hang + special.lock });
  } else if (s.step === HANG) {
    follow(f, dt, world);
    Object.assign(b, { x: s.x, y: s.y + special.high, z: s.z, vx: 0, vy: 0, vz: 0, grounded: false });
    if (s.time > 0) return;
    Object.assign(s, { step: DROP, time: special.fall });
    world.events.emit('dropping', f);
  } else if (s.step === DROP) {
    const k = Math.max(0, s.time / special.fall);
    Object.assign(b, { x: s.x, y: s.y + special.high * k * 0.5, z: s.z, vx: 0, vy: 0, vz: 0 });
    if (s.time > 0) return;
    arrive(f, world);
    Object.assign(s, { step: WAVE, time: wave.reach / wave.speed, waved: [] });
  } else {
    hold(f, dt);
    roll(f, world);
    if (s.time <= 0) endUltimate(f, world);
  }
}
