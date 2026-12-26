// What he does without touching the ground, and the light he shines on people first.
import { COMBAT } from '../../../config/combat.js';
import { LOCK, MICRO } from '../../../config/kits/skyreaver.js';
import { scar } from '../../../city/scars.js';
import { lerp } from '../../../core/maths.js';
import { sendFlyer } from '../../../supers/flyers.js';
import { floorAt, mark } from '../../../supers/sky/marks.js';
import { strikeSphere } from '../../hits.js';

/** Whoever he has pointed out, if that still means anything. */
export const lockedOn = (f, now) => (f.lock.until > now && f.lock.target?.canBeHit() ? f.lock.target : null);

/** DASH H. Hurts nobody. The next lot of missiles will know exactly who was meant. */
export const targetLock = { id: 'target_lock', input: 'DH', label: 'Target Lock', kind: '', startup: 0.16, active: 0.06,
  recovery: 0.14, chain: 0.2, damage: 0, reach: 0, radius: 0, knock: [0, 0], stop: 0, still: true, ownHits: true,
  range: LOCK.range,
  onStrike(f, world) {
    const { target } = f.attack;
    if (!target?.canBeHit()) return;
    Object.assign(f.lock, { target, until: world.time + LOCK.time });
    world.events.emit('skyLock', { by: f, target, sure: true });
  } };

function release(f, i, target, sure, world) {
  const { attack: a, body: b } = f;
  const fan = lerp(-MICRO.spread, MICRO.spread, i / (MICRO.count - 1));
  const yaw = Math.atan2(a.dirX, a.dirZ) + fan;
  const side = (i % 2 ? 1 : -1) * 0.7;
  const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
  const gap = target ? Math.max(4, Math.hypot(target.body.x - b.x, target.body.z - b.z)) : 14;
  const drop = Math.max(-1.2, Math.min(0.4, ((target?.body.y ?? b.y - 5) + 1.2 - b.y - 3.4) / gap));
  const at = { x: b.x + cos * side, y: b.y + 3.6, z: b.z - sin * side };
  sendFlyer(world, f, 'skyMicro', { ...at, vx: sin * MICRO.speed, vy: drop * MICRO.speed, vz: cos * MICRO.speed, yaw,
    life: MICRO.life, target, look: sure ? 1 : 0, hits: a.shots });
  world.events.emit('skyMissile', { by: f, ...at });
}

/** AIR L H: hangs there, tells them, and lets all six go. */
export const aerialBarrage = { id: 'aerial_barrage', input: 'aLH', label: 'Aerial Barrage', kind: '', startup: 0.24,
  active: 0.36, recovery: 0.24, chain: 0.6, damage: 0, reach: 0, radius: 0, knock: [0, 0], stop: 0, still: true,
  hover: true, ownHits: true, range: 34,
  onStart(f, world) {
    const a = f.attack;
    const locked = lockedOn(f, world.time);
    Object.assign(a, { shots: [], sent: 0, sure: Boolean(locked) });
    if (locked) {
      const [dx, dz] = [locked.body.x - f.body.x, locked.body.z - f.body.z];
      const far = Math.hypot(dx, dz) || 1;
      Object.assign(a, { target: locked, dirX: dx / far, dirZ: dz / far });
      f.lock.until = -100;
    }
    f.body.vy = Math.max(f.body.vy, 7);
    if (a.target) world.events.emit('skyLock', { by: f, target: a.target, sure: a.sure });
  },
  onStrike() {},
  onActive(f, world) {
    const a = f.attack;
    const due = Math.min(MICRO.count, Math.ceil(((a.time - this.startup) / this.active) * MICRO.count));
    for (; a.sent < due; a.sent++) release(f, a.sent, a.target, a.sure, world);
  } };

/** AIR L H H: down, with a hand on the brakes. A smaller hole than most, and exactly where he wanted it. */
export const gravityDrop = { id: 'gravity_drop', input: 'aLHH', label: 'Gravity Drop', kind: 'launch', startup: 0.2,
  active: 2, recovery: 0.3, chain: 9, damage: COMBAT.heavy, reach: 0, radius: 4, knock: [9, 15], stop: 0.12,
  heavy: true, dive: 46, steer: 11, endsOnLanding: true,
  onStart(f, world) {
    f.body.vy = 5;
    const t = f.attack.target;
    if (t) mark(world, f, t.body, this.radius, 0.5);
  },
  onActive(f) {
    const { body: b, attack: a } = f;
    b.vy = -this.dive;
    const t = a.target?.canBeHit() ? a.target.body : null;
    b.vx = b.vx * 0.86 + (t ? Math.max(-1, Math.min(1, t.x - b.x)) * this.steer * 0.14 : 0);
    b.vz = b.vz * 0.86 + (t ? Math.max(-1, Math.min(1, t.z - b.z)) * this.steer * 0.14 : 0);
  },
  onLand(f, world) {
    const { x, z } = f.body;
    const y = Math.max(f.body.y, floorAt(world, x, f.body.y, z));
    strikeSphere(world, f, f.attack.hits, this, x, y + 0.8, z, this.radius);
    scar(world, x, y + 0.3, z, 2, 30, f);
    world.events.emit('skyLanding', { by: f, x, y, z, reach: this.radius });
  } };
