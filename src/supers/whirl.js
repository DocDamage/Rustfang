import {volumeContact} from '../combat/armor-contact.js';
// Carousel: picks somebody up by whatever comes to hand, goes round three times, and lets go. Bystanders ride for free.
import { SUPERS } from '../config/supers.js';
import { scar } from '../city/scars.js';
import { cancelAttack } from '../combat/attack.js';
import { putDown, setFree } from '../combat/held.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { tieUp, untie } from '../combat/tie.js';
import { castSegment } from '../physics/queries.js';
import { castLine } from '../traversal/line.js';
import { seize } from '../ultimates/catch.js';
import { faceTarget, hold, landed, nameIt } from './common.js';

const { whirl } = SUPERS;
const thrown = { damage: whirl.damage, knock: whirl.knock, stop: whirl.stop, heavy: true, free: true, pierce: true,
  kind: 'super' };
const clipped = { damage: whirl.extra, knock: whirl.extraKnock, stop: 0.04, heavy: true, free: true, kind: 'super' };

export function startWhirl(f, world) {
  cancelAttack(f);
  Object.assign(f.super, { target: seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), whirl.seek), step: 0,
    time: whirl.lunge, hits: [], wind: 0 });
}

/** Goes and gets them. */
function fetch(f, dt, world) {
  const s = f.super;
  const { body: b } = f;
  const gap = faceTarget(f, s.target, 16, dt);
  const speed = gap < 90 ? Math.min(whirl.glide, Math.max(0, gap - 2.6) * 11) : whirl.glide * 0.4;
  b.vx = Math.sin(f.yaw) * speed;
  b.vz = Math.cos(f.yaw) * speed;
  b.vy = b.grounded ? 0 : Math.max(-6, b.vy - 30 * dt);
  s.time -= dt;
  const [x, z] = [b.x + Math.sin(f.yaw) * 1.6, b.z + Math.cos(f.yaw) * 1.6];
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || t.tie?.kind || gapTo(t, x, b.y + 1.8, z) > whirl.reach * 0.7) continue;
    const contact=volumeContact(world,t,x, b.y + 1.8, z,whirl.reach * 0.7);
    if(contact===null)continue;
    if (!seize(f, t, whirl.time + 0.4, world, false, contact)) continue;
    tieUp(f, t, 'whirl', whirl.time + 0.3, {}, world);
    Object.assign(s, { step: 1, time: whirl.time, hits: [t] });
    world.events.emit('hooked', { by: f, target: t });
    return;
  }
  if (s.time <= 0) Object.assign(s, { step: 2, time: whirl.miss });
}

function letFly(f, t, world) {
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  untie(f);
  setFree(f, t, 3, world);
  t.grab.safe = -100;
  deliver(world, f, t, thrown, sin, cos);
  nameIt(f, whirl.name);
  world.events.emit('whirled', { by: f, target: t });
}

function swing(f, cmd, dt, world) {
  const s = f.super;
  const { with: t } = f.tie;
  const { body: b } = f;
  if (f.tie.kind !== 'whirl' || (t.state !== 'held' && !t.isDummy)) {
    if (f.tie.kind === 'whirl') putDown(f, world);
    s.on = '';
    return;
  }
  s.time -= dt;
  hold(f, dt);
  // Winds up to speed, and comes round to wherever he is looking on the last turn.
  const k = 1 - Math.max(0, s.time) / whirl.time;
  const total = whirl.turns * Math.PI * 2;
  f.yaw = cmd.aimYaw + total * (k ** 1.5 - 1);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const clear = castSegment(world.colliders, b.x, b.y + 2, b.z, b.x + sin * whirl.wide, b.y + 2,
    b.z + cos * whirl.wide);
  const out = Math.max(1.6, whirl.wide * clear);
  Object.assign(t.body, { x: b.x + sin * out, y: b.y + whirl.high, z: b.z + cos * out, vx: 0, vy: 0, vz: 0 });
  t.yaw = f.yaw + Math.PI;
  castLine(f, t.body.x, t.body.y + 1.6, t.body.z, world);
  if (clear < 1 && world.tick % 5 === 0) scar(world, t.body.x, b.y + 2, t.body.z, 2.4, whirl.wall, f);
  for (const other of world.targets) {
    if (other === f || s.hits.includes(other) || !other.canBeHit()) continue;
    if (gapTo(other, t.body.x, b.y + 1.8, t.body.z) > whirl.extraRadius) continue;
    const contact=volumeContact(world,other,t.body.x, b.y + 1.8, t.body.z,whirl.extraRadius);
    if(contact===null)continue;
    s.hits.push(other);
    if (landed(deliver(world, f, other, clipped, sin, cos, 1, contact))) world.events.emit('whirlClip',
      { by: f, target: other });
    f.hitstop = 0;
  }
  if (s.time > 0) return;
  letFly(f, t, world);
  s.on = '';
}

export function tickWhirl(f, dt, world, cmd) {
  const s = f.super;
  if (s.step === 0) fetch(f, dt, world);
  else if (s.step === 1) swing(f, cmd, dt, world);
  else {
    hold(f, dt);
    s.time -= dt;
    if (s.time <= 0) s.on = '';
  }
}
