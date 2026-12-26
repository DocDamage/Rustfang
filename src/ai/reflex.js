// Seeing a blow, a missile or a car coming, and doing something about it one reaction time later.
import { BOTS } from '../config/bots.js';
import { BREAK, SHIELD } from '../config/evade.js';
import { CAR } from '../core/fighter.js';
import { allied } from '../core/teams.js';
import { yawOf } from '../core/maths.js';
import { push, tap } from './hands.js';
import { trySign } from './signature.js';
import { patience } from './repairs.js';

const CLOSE = 9; // metres within which a car that is up to something is a worry
const ARM = 0.15; // seconds a robot's reach takes off its run

/** Seconds until something moving reaches a fighter, or Infinity when it is going elsewhere. */
function arrival(f, x, y, z, vx, vy, vz, width) {
  const dx = f.body.x - x;
  const dy = f.body.y + 1.6 - y;
  const dz = f.body.z - z;
  const speed2 = vx * vx + vy * vy + vz * vz;
  if (speed2 < 64) return Infinity;
  const dot = dx * vx + dy * vy + dz * vz;
  if (dot <= 0 || dot > speed2 * (0.9 + ARM)) return Infinity;
  const time = dot / speed2;
  return dx * dx + dy * dy + dz * dz - dot * time > width * width ? Infinity : time;
}

function consider(threat, kind, by, time, vx, vz) {
  if (time >= threat.time) return;
  threat.by = by;
  threat.kind = kind;
  threat.time = time;
  threat.vx = vx;
  threat.vz = vz;
}

function findThreat(brain, world) {
  const { f, threat } = brain;
  threat.kind = '';
  threat.time = 0.9;
  for (const s of world.shots) {
    if (s.life <= 0 || s.by === f || s.stuck || allied(world, f, s.by)) continue;
    const time = arrival(f, s.x, s.y, s.z, s.vx, s.vy, s.vz, 3);
    consider(threat, 'shot', s, time, s.vx, s.vz);
  }
  for (const t of world.fighters) {
    if (t === f || !t.alive || t.state !== 'ok' || allied(world, f, t)) continue;
    const b = t.body;
    const dx = f.body.x - b.x, dz = f.body.z - b.z;
    const close = dx * dx + dz * dz < CLOSE * CLOSE && Math.abs(b.y - f.body.y) < 5;
    if (t.form === CAR) {
      if (close && t.tactic.phase === 'wind') consider(threat, 'car', t, 0.1, dx, dz);
      const time = arrival(f, b.x, b.y + 1, b.z, b.vx, 0, b.vz, 2.4);
      consider(threat, 'car', t, time, b.vx, b.vz);
    } else if (t.attack.move) {
      if (close && t.attack.target === f && t.attack.phase !== 'recovery') {
        consider(threat, 'fist', t, 0.1, dx, dz);
      }
    } else {
      const time = arrival(f, b.x, b.y + 1.6, b.z, b.vx, b.vy, b.vz, 2.6) - ARM;
      consider(threat, 'fist', t, time, b.vx, b.vz);
    }
  }
  return threat.kind;
}

const winding = (t) => t.attack.move?.heavy && t.attack.phase === 'startup';

/** Dodges across the line of whatever is coming. */
function sidestep(brain) {
  const { hands, threat } = brain;
  push(hands.cmd, yawOf(threat.vx, threat.vz) + (Math.PI / 2) * brain.side, 1);
  if (brain.f.form === CAR) {
    hands.cmd.moveX = brain.side;
    hands.cmd.moveY = 0;
  }
  tap(hands, 'shield');
}

function struggle(brain, world) {
  const { f, hands } = brain;
  if (brain.pinned !== f.hurt.since) {
    brain.pinned = f.hurt.since;
    brain.freeAt = world.rng.next() < BOTS.breaks ? world.time + brain.level.react + 0.25 : Infinity;
  }
  if (world.time < brain.freeAt) return;
  if (f.turbo.value >= BREAK.cost && f.state !== 'down') tap(hands, 'shield');
  else if (f.state === 'air' && world.time > brain.flipAfter) {
    tap(hands, 'transform');
    brain.flipAfter = world.time + 0.8;
  }
  brain.freeAt = world.time + 0.3;
}

/** Returns true when it used the stick this tick. */
export function react(brain, world) {
  const { f, hands, threat } = brain;
  if (f.state !== 'ok') {
    struggle(brain, world);
    return true;
  }
  const kind = f.gasp.on ? '' : findThreat(brain, world); // nothing left to lose
  if (!kind) {
    brain.seen = null;
    brain.seenAt = Infinity;
    return false;
  }
  // A new swing or a recycled projectile can still belong to the same object.
  const stamp = kind === 'shot' ? threat.by.age : threat.by.attack.startedAt;
  const fresh = kind === 'shot' ? stamp < brain.stamp : stamp !== brain.stamp && !Number.isFinite(brain.seenAt);
  brain.stamp = stamp;
  if (brain.seen !== threat.by || brain.seenKind !== kind || fresh) {
    brain.seenKind = kind;
    // Something new. Whether it will be answered is settled now; when, depends on how quick this bot is.
    brain.seen = threat.by;
    const late = world.rng.range(0.7, 1.4) * brain.level.react;
    brain.seenAt = world.rng.next() < (patience(f) < 1 ? BOTS.wary : BOTS.guards) ? world.time + late : Infinity;
  }
  if (world.time < brain.seenAt || world.time < f.evade.restUntil) return false;
  if (threat.time < 0.35 && trySign(brain, world, threat)) {
    brain.seenAt = Infinity;
    return true;
  }
  if (kind === 'shot') {
    if (threat.time > 0.1 + brain.level.aim) return false;
    if (f.turbo.value < SHIELD.cost) sidestep(brain);
    else {
      hands.cmd.moveX = 0;
      hands.cmd.moveY = 0;
      tap(hands, 'shield');
    }
  } else if (threat.time > 0.34) return false;
  else if (kind === 'fist' && winding(threat.by) && f.form !== CAR && world.rng.next() < BOTS.contest) {
    tap(hands, 'heavy');
  }
  else if (f.turbo.value < SHIELD.cost || world.rng.next() > BOTS.blocks) sidestep(brain);
  else {
    hands.cmd.moveX = 0;
    hands.cmd.moveY = 0;
    tap(hands, 'shield');
  }
  brain.seenAt = Infinity;
  return true;
}
