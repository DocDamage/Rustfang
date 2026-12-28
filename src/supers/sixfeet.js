import {animatedContact} from '../combat/armor-contact.js';
// Six Feet Under: arms wide, a lunge, up over his head, and down. If there is nobody in the arms he falls over them.
import { SUPERS } from '../config/supers.js';
import { cancelAttack } from '../combat/attack.js';
import { putDown } from '../combat/held.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { tieUp, untie } from '../combat/tie.js';
import { clamp01, smooth } from '../core/maths.js';
import { seize } from '../ultimates/catch.js';
import { boom, faceTarget, hold, nameIt } from './common.js';

const { sixfeet } = SUPERS;
const spec = { damage: sixfeet.damage, knock: sixfeet.knock, stop: sixfeet.stop, heavy: true, free: true, pierce: true,
  down: 0.8, kind: 'super' };
const OPEN = 0; // what `step` says
const LUNGE = 1;
const LIFT = 2;
const AFTER = 3;
const MISSED = 4;

export function startSixFeet(f, world) {
  cancelAttack(f);
  Object.assign(f.super, { step: OPEN, time: sixfeet.wind, wind: 0, hits: [],
    target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), sixfeet.seek) });
}

function grasp(f, dt, world) {
  const s = f.super;
  const { body: b } = f;
  const gap = faceTarget(f, s.target, 5, dt);
  const speed = gap < 90 ? Math.min(sixfeet.glide, Math.max(4, (gap - 2) * 12)) : sixfeet.glide * 0.6;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  Object.assign(b, { vx: sin * speed, vz: cos * speed });
  if (!b.grounded) b.vy = Math.max(-8, b.vy - 30 * dt);
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || t.tie?.kind) continue;
    if (gapTo(t, b.x + sin * 1.5, b.y + 1.8, b.z + cos * 1.5) > sixfeet.reach * 0.7) continue;
    const contact=animatedContact(world,f,t,'grip',b.x + sin * 1.5, b.y + 1.8, b.z + cos * 1.5,sixfeet.reach * 0.7);
    if(contact===null)continue;
    if (!seize(f, t, sixfeet.lift + 0.4, world, false, contact)) continue;
    tieUp(f, t, 'bury', sixfeet.lift + 0.3, { fromX: t.body.x, fromY: t.body.y, fromZ: t.body.z }, world);
    Object.assign(s, { step: LIFT, time: sixfeet.lift });
    world.events.emit('hoisted', { by: f, target: t });
    return;
  }
  if (s.time > 0) return;
  Object.assign(s, { step: MISSED, time: sixfeet.miss });
  f.openUntil = world.time + sixfeet.miss;
  world.events.emit('fellOver', f);
}

function lift(f, dt, world) {
  const s = f.super;
  const { with: t } = f.tie;
  if (f.tie.kind !== 'bury' || (t.state !== 'held' && !t.isDummy)) {
    if (f.tie.kind === 'bury') putDown(f, world);
    s.on = '';
    return;
  }
  hold(f, dt);
  const k = clamp01(1 - s.time / sixfeet.lift);
  const { body: b } = f;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const { fromX, fromY, fromZ } = f.tie;
  // Up slowly, a look at them, and down a good deal faster.
  const high = k < 0.75 ? smooth(k / 0.75) * sixfeet.high : sixfeet.high * (1 - ((k - 0.75) / 0.25) ** 2);
  const pull = smooth(clamp01(k * 2.5));
  Object.assign(t.body, { x: fromX + (b.x + sin * sixfeet.out - fromX) * pull, y: fromY + (b.y - fromY) * pull + high,
    z: fromZ + (b.z + cos * sixfeet.out - fromZ) * pull, vx: 0, vy: 0, vz: 0 });
  if (s.time > 0) return;
  const { x, z } = t.body;
  untie(f);
  t.letGo();
  deliver(world, f, t, spec, sin, cos);
  boom(world, f, x, b.y + 0.5, z, sixfeet.blast, sixfeet.wall, 'sixfeet');
  world.events.emit('buried', { by: f, target: t, x, y: b.y, z });
  nameIt(f, sixfeet.name);
  Object.assign(s, { step: AFTER, time: sixfeet.after });
}

export function tickSixFeet(f, dt, world) {
  const s = f.super;
  s.time -= dt;
  if (s.step === OPEN) {
    hold(f, dt);
    faceTarget(f, s.target, 7, dt);
    if (s.time <= 0) Object.assign(s, { step: LUNGE, time: sixfeet.lunge });
  } else if (s.step === LUNGE) grasp(f, dt, world);
  else if (s.step === LIFT) lift(f, dt, world);
  else {
    hold(f, dt);
    if (s.time <= 0) s.on = '';
  }
}
