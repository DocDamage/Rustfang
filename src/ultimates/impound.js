import {scriptedContact} from '../combat/armor-contact.js';
// Impound: a chain for everybody within thirty metres. Then he drives off with them.
import { ULTIMATES } from '../config/ultimates.js';
import { scar } from '../city/scars.js';
import { gapTo } from '../combat/hits.js';
import { castSegment } from '../physics/queries.js';
import { seize } from './catch.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { impound } = ULTIMATES;

export function startImpound(f) {
  Object.assign(f.super, { step: 0, time: impound.time, hits: [], x: 0 });
  f.car.looseGrip = 0;
}

export function windImpound(f) {
  f.body.vx *= 0.84;
  f.body.vz *= 0.84;
}

function chain(f, world) {
  const s = f.super;
  const { x, y, z } = f.body;
  const near = world.targets.filter((t) => t !== f && t.canBeHit() && !t.tie?.kind && gapTo(t, x, t.body.y, z)
    < impound.reach && Math.abs(t.body.y - y) < impound.high).sort((a, b) => gapTo(a, x, y, z) - gapTo(b, x, y, z));
  for (const t of near) {
    if (s.hits.length >= impound.most) break;
    const contact=scriptedContact(world,f,t,{volume:'chain'});
    if(contact!==null&&seize(f,t,impound.time+.3,world,false,contact))s.hits.push(t);
  }
  s.missed = !s.hits.length;
  if (s.missed) s.time = impound.miss;
  world.events.emit('chained', { by: f, targets: s.hits });
}

/** They come along in a line behind, bouncing off whatever is at the side of the road. */
function drag(f, dt, world) {
  const s = f.super;
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  s.hits.forEach((t, i) => {
    if (t.state !== 'held' && !t.isDummy) return;
    const back = impound.first + i * impound.apart;
    const side = (i % 2 ? 1 : -1) * impound.wide;
    const [x, z] = [b.x - sin * back + cos * side, b.z - cos * back - sin * side];
    const pull = Math.min(1, dt * 9);
    t.body.x += (x - t.body.x) * pull;
    t.body.z += (z - t.body.z) * pull;
    t.body.y += (b.y + Math.abs(Math.sin(world.time * 17 + i)) * 0.9 - t.body.y) * Math.min(1, dt * 14);
    Object.assign(t.body, { vx: b.vx, vy: 0, vz: b.vz });
    t.yaw += dt * (i % 2 ? 9 : -9);
    if (!t.isDummy && scriptedContact(world,f,t,{volume:'chain'})!==null) t.suffer((shareOf(t,
      impound.drag) * dt) / impound.time, f);
  });
}

/** Handbrake, half a turn, and all of them at once. */
function whip(f, world) {
  const s = f.super;
  const { body: b } = f;
  s.hits.forEach((t, i) => {
    if (!t.isDummy && (!t.alive || t.state !== 'held')) return;
    const side = i % 2 ? 1 : -1;
    const a = f.yaw + side * (0.7 + i * 0.16);
    const [dx, dz] = [Math.sin(a), Math.cos(a)];
    const clear = castSegment(world.colliders, b.x, b.y + 1.5, b.z, t.body.x, t.body.y + 1.5, t.body.z) >= 1;
    if (!clear) Object.assign(t.body, { x: b.x + dx * 0.5, z: b.z + dz * 0.5 });
    Object.assign(t.body, { y: Math.max(t.body.y, b.y) + 0.8, grounded: false });
    t.letGo();
    const contact=scriptedContact(world,f,t,{volume:'chain'});
    if(contact===null)return;
    const result=land(world,f,t,t.isDummy?1:impound.whip,impound.knock,impound.stop,dx,dz,contact);
    if(result==='hit'||result==='broken')countHit(f, shareOf(t, 1), impound.name);
  });
  f.hitstop = 0;
  scar(world, b.x, b.y + 2, b.z, 4, impound.wall, f);
  world.events.emit('whipped', { by: f, targets: s.hits });
}

export function runImpound(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  if (s.step === 0) {
    s.step = 1;
    chain(f, world);
  }
  s.time -= dt;
  if (s.missed) {
    windImpound(f);
    if (s.time <= 0) endUltimate(f, world);
    return;
  }
  f.yaw -= cmd.moveX * impound.steer * dt;
  const speed = f.def.topSpeed * impound.pace;
  const now = Math.hypot(b.vx, b.vz);
  const next = Math.min(speed, now + 70 * dt);
  b.vx = Math.sin(f.yaw) * next;
  b.vz = Math.cos(f.yaw) * next;
  drag(f, dt, world);
  if (s.time > 0 && s.hits.some((t) => t.alive || t.isDummy)) return;
  whip(f, world);
  f.yaw += Math.PI * 0.5;
  b.vx *= 0.3;
  b.vz *= 0.3;
  endUltimate(f, world);
}
