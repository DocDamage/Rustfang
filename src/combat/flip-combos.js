// Combos that finish by changing form.
import { COMBAT } from '../config/combat.js';
import { DRIVE } from '../config/drive.js';
import { FLIP } from '../config/flip.js';
import { CAR_HITS } from '../config/moves.js';
import { ROBOT } from '../config/robot.js';
import { clamp, clamp01, lerp, yawOf } from '../core/maths.js';
import { startMove } from './attack.js';
import { openStrike } from './car-strike.js';
import { bookOf, moveById } from './combo-book.js';
import { grabOntoHood } from './hold.js';

const recent = (now, at, window) => now - at <= window;

function label(f, log, name) {
  f.combo.log = log;
  f.combo.name = name;
}

/** Car to robot. Returns true when a combo took over the flip. */
export function flipIntoRobot(f, cmd, speed, world) {
  const now = world.time;
  if (recent(now, f.car.driftAt, DRIVE.driftMemory) && speed > DRIVE.driftMinSpeed) {
    startMove(f, moveById(f, 'spinKick'), cmd, world);
    label(f, 'DRIFT F', 'Tail Swipe Kick');
    return true;
  }
  const t = f.ram.target;
  if (t && recent(now, f.ram.at, COMBAT.scoopWindow) && t.canBeHit()) {
    const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
    if (gap < COMBAT.scoopRange) {
      grabOntoHood(f, t, world);
      f.ram.target = null;
      label(f, 'RAM F', 'Scoop');
      return true;
    }
  }
  if (speed > FLIP.hitMinSpeed) {
    const fast = clamp01((speed - FLIP.hitMinSpeed) / (f.def.topSpeed * 1.4 - FLIP.hitMinSpeed));
    openStrike(f, {
      damage: lerp(FLIP.hitMin, FLIP.hitMax, fast), reach: FLIP.hitReach, radius: FLIP.hitRadius,
      knock: [lerp(8, 34, fast), lerp(3, 10, fast)], stop: lerp(0.05, 0.12, fast), heavy: fast > 0.35, kind: 'flip',
    }, FLIP.hitTime);
  }
  return false;
}

/** Robot to car. Returns the launch direction when a combo steers it, otherwise null. */
export function flipIntoCar(f, world) {
  const a = f.attack;
  const alive = a.move || world.time < a.stringUntil;
  if (!alive) return null;
  if (a.string === 'LL') return burstThrough(f);
  if (a.string === 'LLH') return ramOutOfTheAir(f, world);
  if (a.string === 'aL' && bookOf(f).inputs.has('aLFL')) return overTheTop(f, world);
  return null;
}

/** Hops over somebody as a motorcycle. A light attack on the way brings the blade back out. */
function overTheTop(f, world) {
  const { target: t, dirX, dirZ } = f.attack;
  const b = f.body;
  const near = t?.canBeHit();
  f.skipUntil = world.time + COMBAT.skipWindow;
  b.vx = near ? t.body.vx * 0.5 + (t.body.x - b.x) * 2 : dirX * 9;
  b.vz = near ? t.body.vz * 0.5 + (t.body.z - b.z) * 2 : dirZ * 9;
  b.vy = Math.max(b.vy, 9);
  f.car.looseGrip = 0.3;
  label(f, 'AIR L F', 'Over The Top');
  return yawOf(dirX, dirZ);
}

/** Back out of it, blade first. */
export function skipBack(f, now) {
  const a = f.attack;
  f.skipUntil = -100;
  a.string = 'aLF';
  a.stringUntil = now + COMBAT.stringTimeout;
  a.queue.push('L');
  a.bufferedAt = now;
}

function burstThrough(f) {
  const { dirX, dirZ } = f.attack;
  openStrike(f, { ...CAR_HITS.burst, heavy: true, kind: 'knock' }, COMBAT.burstTime);
  label(f, 'LL F', 'Burst Through');
  f.body.vx = dirX * COMBAT.burstSpeed;
  f.body.vz = dirZ * COMBAT.burstSpeed;
  return yawOf(dirX, dirZ);
}

function ramOutOfTheAir(f, world) {
  const t = f.launched.target;
  if (!t || !recent(world.time, f.launched.at, COMBAT.airRamWindow) || t.body.grounded) return null;
  const b = f.body;
  const time = COMBAT.airRamTime;
  const dx = t.body.x + t.body.vx * time - b.x;
  const dz = t.body.z + t.body.vz * time - b.z;
  const targetY = t.body.y + t.body.vy * time - 0.5 * COMBAT.juggleGravity * time * time + 1;
  const gap = Math.hypot(dx, dz);
  const x = gap > 0.5 ? dx / gap : Math.sin(f.yaw);
  const z = gap > 0.5 ? dz / gap : Math.cos(f.yaw);
  const speed = Math.max(gap / time, 12);
  b.vx = x * speed;
  b.vz = z * speed;
  b.vy = clamp((targetY - b.y) / time + 0.5 * DRIVE.gravity * time, 8, ROBOT.leapUp * 1.4);
  b.grounded = false;
  f.car.pitch = -0.7;
  openStrike(f, { ...CAR_HITS.airRam, heavy: true, kind: 'knock' }, time + 0.28);
  label(f, 'LLH F', 'Skyway Ram');
  return yawOf(x, z);
}
