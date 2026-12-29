import {scriptedContact} from '../combat/armor-contact.js';
// Final Round: a ring of fire goes up round somebody. If they are still in it when the bell goes they get twelve
// punches and an uppercut that clears the skyline.
import { scar } from '../city/scars.js';
import { gapTo } from '../combat/hits.js';
import { putDown } from '../combat/held.js';
import { seekTarget } from '../combat/targeting.js';
import { tieUp, untie } from '../combat/tie.js';
import { ULTIMATES } from '../config/ultimates.js';
import { BOT, shapeBody } from '../core/fighter.js';
import { slowTo } from '../core/slow.js';
import { clamp, turnToward, yawOf } from '../core/maths.js';
import { countHit, land, shareOf } from './share.js';

const { round } = ULTIMATES;

export function startRound(f, world) {
  const s = f.super;
  const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), round.seek);
  const { x, y, z } = t ? t.body : { x: f.body.x + Math.sin(f.yaw) * round.ahead, y: f.body.y,
    z: f.body.z + Math.cos(f.yaw) * round.ahead };
  Object.assign(s, { target: t, x, y, z, step: -1, time: round.close });
}

function settle(f, dt, vx = 0, vz = 0) {
  const b = f.body;
  b.vx = vx;
  b.vz = vz;
  b.vy = b.grounded ? 0 : b.vy * 0.8 - 6 * dt;
}

/** The ring stays where it was drawn, so stepping out of it is the way to survive this. */
export function windRound(f, dt) {
  const s = f.super;
  f.yaw = turnToward(f.yaw, yawOf(s.x - f.body.x || 0.01, s.z - f.body.z), 16 * dt);
  settle(f, dt);
}

const inside = ({ body: b }, s) => Math.hypot(b.x - s.x, b.z - s.z) <= round.ring && Math.abs(b.y - s.y) < round.high;

/** The bell. Returns whoever is caught: the one it was meant for, or the nearest to the middle. */
function trap(f, world) {
  const s = f.super;
  const caught = world.targets.filter((t) => t !== f && t.canBeHit() && !t.tie.kind &&
    inside(t, s) && scriptedContact(world,f,t,{volume:'jab'})!==null);
  const t = caught.includes(s.target) ? s.target : caught[0];
  if (!t) return null;
  const hit = { from: f, heavy: true, pierce: true, shot: false, vx: 0, vy: 0, vz: 0 };
  const answer = t.guard ? t.guard(hit) : 'hit';
  if (answer !== 'hit' && answer !== 'broken') return null;
  const seconds = round.close + round.punches * round.jabTime + 0.2;
  t.beHeld(f, seconds);
  if (!t.isDummy && t.form !== BOT && world.bout?.rule !== 'car') {
    t.form = BOT;
    t.marks.flip = world.time;
    shapeBody(t);
  }
  tieUp(f, t, 'round', seconds, { step: 0 }, world);
  return t;
}

function uppercut(f, t, world) {
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const { x, y, z } = t.body;
  untie(f);
  if(land(world, f, t, round.upper, [round.out, round.up], round.stop, sin, cos)==='missed')return;
  countHit(f, shareOf(t, round.upper), round.name);
  for (const other of world.targets) {
    if (other === f || other === t || !other.canBeHit() || gapTo(other, x, y + 1, z) > round.blast * 0.7) continue;
    const [dx, dz] = [other.body.x - x, other.body.z - z];
    const gap = Math.hypot(dx, dz) || 1;
    land(world, f, other, round.bystanders / ULTIMATES.most, [28, 12], 0.05, dx / gap, dz / gap);
  }
  if (f === world.hero || t === world.hero) slowTo(world, 0.25, 0.35);
  scar(world, x, y + 2, z, round.blast, round.wall, f);
  world.events.emit('blast', { x, y: y + 1.5, z, size: round.blast, id: 'round', by: f });
}

function end(f, world) {
  const s = f.super;
  if (f.tie.kind === 'round') putDown(f, world);
  s.on = '';
  s.doneAt = -100;
  world.events.emit('ultEnd', { by: f, kind: 'round' });
}

/** Holds the victim up and hammers it. */
function flurry(f, t, dt, world) {
  const s = f.super;
  const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
  const gap = Math.hypot(dx, dz) || 1;
  f.yaw = yawOf(dx || 0.01, dz);
  t.yaw = f.yaw + Math.PI;
  const speed = clamp((gap - round.apart) / Math.max(dt, s.step < 0 ? s.time : 0.05), -40, 90);
  settle(f, dt, (dx / gap) * speed, (dz / gap) * speed);
  f.body.vy = clamp((t.body.y - f.body.y) * 12, -40, 40);
  if (f.body.vy > 0.5) f.body.grounded = false;
  s.time -= dt;
  if (s.time > 0) return;
  s.step += 1;
  s.time = round.jabTime;
  if (s.step < round.punches) {
    if(scriptedContact(world,f,t,{volume:'jab'})===null)return;
    Object.assign(t.tie, { step: s.step + 1, struckAt: world.time });
    const damage = shareOf(t, round.jab);
    countHit(f, damage, round.name);
    t.suffer(damage, f);
    world.events.emit('ultPunch', { by: f, target: t, step: s.step });
    return;
  }
  uppercut(f, t, world);
  s.uppedAt = world.time;
  Object.assign(f.body, { vy: round.leap, grounded: false });
  end(f, world);
}

export function runRound(f, cmd, dt, world) {
  const s = f.super;
  if (s.step === -1 && !f.tie.kind && !s.missed) {
    const t = trap(f, world);
    s.missed = !t;
    world.events.emit('bell', { by: f, target: t, x: s.x, y: s.y, z: s.z });
    if (!t) s.time = round.miss;
  }
  const t = f.tie.kind === 'round' ? f.tie.with : null;
  if (t?.state === 'held') {
    flurry(f, t, dt, world);
    return;
  }
  // Nobody home, or whoever it was is already scrap.
  settle(f, dt);
  s.time -= dt;
  if (t || !s.missed || s.time <= 0) end(f, world);
}
