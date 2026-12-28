import {mountedContact} from '../combat/mounted-contact.js';
// No Brakes, on foot: past somebody with both blades out, a skid, and past them again. Every dash is run at a speed
// anybody can see, and it is over at the end of it whether there was anybody there or not.
import { scar } from '../city/scars.js';
import { gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { ULTIMATES } from '../config/ultimates.js';
import { turnToward, yawOf } from '../core/maths.js';
import { readWish } from '../robots/steering.js';
import { faceTarget, hold, landed } from '../supers/common.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { skidchain: chain } = ULTIMATES;
export const SET = 0; // what `stuck` says: skidding round to face the next one, or on his way
export const DASH = 1;

export function startSkidchain(f, world) {
  Object.assign(f.super, { step: 0, stuck: SET, time: 0, hits: [],
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), chain.seek) });
}

export function windSkidchain(f, dt) {
  hold(f, dt);
  faceTarget(f, f.super.target, 6, dt);
}

function cut(f, sin, cos, world) {
  const { body: b, super: s } = f;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || Math.abs(t.body.y - b.y) > chain.high) continue;
    const had = s.hits.filter((hit) => hit.t === t);
    if (had.length >= chain.most || had.some(({ step }) => step === s.step)) continue;
    if (gapTo(t, b.x + sin, b.y + 1.8, b.z + cos) > chain.radius) continue;
    const contact=mountedContact(world,f,t,b.x + sin, b.y + 1.8, b.z + cos,chain.radius);
    if(contact===null)continue;
    s.hits.push({ t, step: s.step });
    const last = had.length === chain.most - 1;
    const answer = land(world, f, t, chain.part, last ? chain.last : chain.knock, chain.stop, sin, cos, contact);
    if (!landed(answer)) continue;
    countHit(f, shareOf(t, chain.part), chain.name);
    scar(world, t.body.x, t.body.y + 1.8, t.body.z, chain.scar, chain.wall, f);
    world.events.emit('skidThrough', { by: f, x: t.body.x, y: t.body.y + 1.9, z: t.body.z, dx: sin, dz: cos });
  }
  f.hitstop = 0;
}

/** Slides, and looks for them again. */
function set(f, cmd, dt, world) {
  const { body: b, super: s } = f;
  b.vx *= 0.8;
  b.vz *= 0.8;
  const w = readWish(cmd);
  if (!s.target?.canBeHit()) {
    if (w.size > 0.4) f.yaw = turnToward(f.yaw, yawOf(w.x, w.z), chain.swing * dt);
    s.target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), chain.seek);
  } else faceTarget(f, s.target, chain.swing, dt);
  if (s.time > 0) return;
  Object.assign(s, { stuck: DASH, time: chain.dash });
  world.events.emit('skidDash', f);
}

/** Straight past them, by a couple of strides. */
function dash(f, dt, world) {
  const { body: b, super: s } = f;
  const { target: t } = s;
  const ahead = t?.canBeHit() ? (t.body.x - b.x) * Math.sin(f.yaw) + (t.body.z - b.z) * Math.cos(f.yaw) : 0;
  if (ahead > 2) faceTarget(f, t, chain.home, dt);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  b.vx = sin * chain.speed;
  b.vz = cos * chain.speed;
  if (t?.canBeHit() && ahead > 1) b.vy = Math.max(-26, Math.min(22, (t.body.y - b.y) * 7));
  cut(f, sin, cos, world);
  const gone = t?.canBeHit() && ahead < -chain.past;
  const walled = b.wall.hit && b.wall.speed > chain.speed * 0.4;
  if (s.time > 0 && !gone && !walled) return;
  s.step += 1;
  Object.assign(s, { stuck: SET, time: chain.set });
}

export function runSkidchain(f, cmd, dt, world) {
  const { body: b, super: s } = f;
  s.time -= dt;
  if (!b.grounded) b.vy -= 30 * dt;
  if (s.stuck === DASH) dash(f, dt, world);
  else set(f, cmd, dt, world);
  const spent = s.hits.filter(({ t }) => t === s.target).length >= chain.most;
  if (s.step < chain.dashes && !spent) return;
  b.vx *= 0.3;
  b.vz *= 0.3;
  endUltimate(f, world);
}
