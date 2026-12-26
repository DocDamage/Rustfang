// A Thousand and One. Somebody else has a thousand; this is about the principle. One person, as many cuts as they
// stand still for, and the last one counts double.
import { scar } from '../city/scars.js';
import { SUPERS } from '../config/supers.js';
import { cancelAttack } from '../combat/attack.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { faceTarget, hold, landed, nameIt } from './common.js';

const { thousandone: cuts } = SUPERS;
const cut = { damage: cuts.cut, knock: [0.6, 0], stop: 0.02, free: true, kind: 'super' };
const last = { damage: cuts.last, knock: cuts.knock, stop: cuts.stop, heavy: true, free: true, kind: 'super' };
export const DRAW = -2; // what `step` says before the first cut
export const CLOSE = -1;
export const DONE = 99;

export function startThousandOne(f, world) {
  cancelAttack(f);
  Object.assign(f.super, { step: DRAW, time: cuts.wind, wind: 0, hits: [], missed: false,
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), cuts.seek) });
}

const inReach = (f, t, more = 0) => t?.canBeHit()
  && gapTo(t, f.body.x, f.body.y + 1.8, f.body.z) < cuts.keep + more;

function stop(f, seconds, missed, world) {
  Object.assign(f.super, { step: DONE, time: seconds, missed });
  if (!missed) return;
  f.openUntil = world.time + seconds;
  world.events.emit('skidStumble', f);
}

function closeIn(f, dt, world) {
  const { body: b, super: s } = f;
  const gap = faceTarget(f, s.target, 9, dt);
  const speed = gap < 90 ? Math.min(cuts.glide, Math.max(0, gap - 2.3) / dt) : cuts.glide * 0.6;
  Object.assign(b, { vx: Math.sin(f.yaw) * speed, vz: Math.cos(f.yaw) * speed });
  if (s.target?.canBeHit() && gap < 12) b.vy = Math.max(-30, Math.min(30, (s.target.body.y - b.y) * 8));
  else if (!b.grounded) b.vy -= 30 * dt;
  if (gap < 3.2 && inReach(f, s.target)) Object.assign(s, { step: 0, time: 0 });
  else if (s.time <= 0) stop(f, cuts.miss, true, world);
}

function slash(f, world) {
  const { body: b, super: s } = f;
  const { target: t } = s;
  const final = s.step >= cuts.cuts;
  if (!inReach(f, t, final ? 0.8 : 0)) {
    stop(f, cuts.miss, true, world);
    return;
  }
  const [dx, dz] = [t.body.x - b.x, t.body.z - b.z];
  const far = Math.hypot(dx, dz) || 1;
  const answer = deliver(world, f, t, final ? last : cut, dx / far, dz / far);
  if (s.on !== 'thousandone') return; // parried in the middle of it
  world.events.emit('skidCut', { by: f, target: t, step: s.step, last: final });
  if (!landed(answer) && answer !== 'blocked' && answer !== 'missed') {
    stop(f, cuts.miss, true, world);
    return;
  }
  s.step += 1;
  s.time = s.step === cuts.cuts ? cuts.hush : cuts.beat;
  f.hitstop = final ? f.hitstop : 0;
  if (!final) return;
  scar(world, t.body.x, t.body.y + 1.8, t.body.z, cuts.scar, cuts.wall, f);
  nameIt(f, cuts.name);
  s.doneAt = world.time;
  stop(f, cuts.after, false, world);
}

export function tickThousandOne(f, dt, world) {
  const { body: b, super: s } = f;
  s.time -= dt;
  if (s.step === CLOSE) {
    closeIn(f, dt, world);
    return;
  }
  hold(f, dt, s.step >= 0 && s.step < DONE ? 0 : 30);
  if (s.step === DRAW) {
    faceTarget(f, s.target, 8, dt);
    if (s.time <= 0) Object.assign(s, { step: CLOSE, time: cuts.close });
  } else if (s.step === DONE) {
    if (s.time <= 0) s.on = '';
  } else {
    const gap = faceTarget(f, s.target, 20, dt);
    if (!b.grounded) b.vy = 0;
    if (gap < 12) Object.assign(b, { vx: Math.sin(f.yaw) * (gap - 2.3) * 8, vz: Math.cos(f.yaw) * (gap - 2.3) * 8 });
    if (s.time <= 0) slash(f, world);
  }
}
