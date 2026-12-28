import {volumeContact} from '../combat/armor-contact.js';
// No Brakes, on wheels: a line, a skid, a line, a skid. He has to drive every metre of it, and between two of them
// everybody can see which way he is pointing.
import { scar } from '../city/scars.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { ACT, wasPressed } from '../core/input/actions.js';
import { turnToward, yawOf } from '../core/maths.js';
import { faceTarget, landed } from '../supers/common.js';
import { startTrick } from '../traversal/tricks.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { skidlanes: lanes } = ULTIMATES;
const OUT = [ACT.ultimate, ACT.super, ACT.transform];
export const LINE = 0; // what `stuck` says: on a line, or turning into the next
export const SKID = 1;

export function startSkidlanes(f, world) {
  Object.assign(f.super, { step: 0, stuck: LINE, time: lanes.lane, hits: [],
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), lanes.seek) });
  f.car.looseGrip = 0;
}

export function windSkidlanes(f, dt) {
  f.body.vx *= 0.86;
  f.body.vz *= 0.86;
  if (f.super.wind > 0.14) faceTarget(f, f.super.target, 6, dt);
}

/** Whoever has had the least of it, and of those the nearest. */
function pick(f, world) {
  const { hits } = f.super;
  let best = null;
  let least = Infinity;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit()) continue;
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
    const had = hits.filter((hit) => hit.t === t).length;
    if (gap > lanes.seek || had >= lanes.most) continue;
    const score = gap + had * 6;
    if (score < least) [best, least] = [t, score];
  }
  return best;
}

function through(f, sin, cos, world) {
  const { body: b, super: s } = f;
  const [x, z] = [b.x + sin * lanes.reach, b.z + cos * lanes.reach];
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || Math.abs(t.body.y - b.y) > lanes.high) continue;
    const had = s.hits.filter((hit) => hit.t === t);
    if (had.length >= lanes.most || had.some(({ step }) => step === s.step)) continue;
    if (Math.hypot(t.body.x - x, t.body.z - z) > lanes.radius) continue;
    const contact=volumeContact(world,t,x,b.y+1,z,lanes.radius);
    if(contact===null)continue;
    s.hits.push({ t, step: s.step });
    const last = had.length === lanes.most - 1;
    const answer = land(world, f, t, lanes.part, last ? lanes.last : lanes.knock, lanes.stop, sin, cos, contact);
    if (!landed(answer)) continue;
    countHit(f, shareOf(t, lanes.part), lanes.name);
    world.events.emit('skidThrough', { by: f, x: t.body.x, y: t.body.y + 1.6, z: t.body.z, dx: sin, dz: cos });
  }
  f.hitstop = 0;
}

function skid(f, cmd, dt, world) {
  const { body: b, super: s } = f;
  b.vx *= lanes.slow;
  b.vz *= lanes.slow;
  if (Math.hypot(cmd.moveX, cmd.moveY) > 0.5 && !s.target) f.yaw -= cmd.moveX * lanes.swing * 0.4 * dt;
  else if (s.target?.canBeHit()) {
    f.yaw = turnToward(f.yaw, yawOf(s.target.body.x - b.x || 0.01, s.target.body.z - b.z), lanes.swing * dt);
  }
  if (s.time > 0) return;
  Object.assign(s, { stuck: LINE, time: lanes.lane });
  world.events.emit('skidLine', f);
}

function line(f, dt, world) {
  const { body: b, super: s } = f;
  faceTarget(f, s.target, lanes.home, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  b.vx = sin * lanes.speed;
  b.vz = cos * lanes.speed;
  through(f, sin, cos, world);
  const walled = s.time < lanes.lane - 0.05 && b.wall.hit && b.wall.speed > lanes.speed * 0.5;
  if (walled) scar(world, b.x + sin * 1.8, b.y + 1.2, b.z + cos * 1.8, lanes.scar, lanes.wall, f);
  if (s.time > 0 && !walled) return;
  s.step += 1;
  if (s.step >= lanes.lanes) return;
  Object.assign(s, { stuck: SKID, time: lanes.drift, target: pick(f, world) });
  startTrick(f, 'flatspin', world, lanes.drift, s.step % 2 ? 1 : -1);
  world.events.emit('skidTurn', f);
}

export function runSkidlanes(f, cmd, dt, world) {
  const { body: b, super: s } = f;
  s.time -= dt;
  if (s.stuck === SKID) skid(f, cmd, dt, world);
  else line(f, dt, world);
  const early = s.step > 0 && OUT.some((action) => wasPressed(cmd, action));
  if (s.step < lanes.lanes && !early) return;
  b.vx *= 0.4;
  b.vz *= 0.4;
  endUltimate(f, world);
}
