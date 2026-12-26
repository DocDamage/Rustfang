// Seeing a blow, a missile or a car coming, and doing something about it one reaction time later.
import { BOTS } from '../config/bots.js';
import { BREAK, SHIELD } from '../config/evade.js';
import { CAR } from '../core/fighter.js';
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
  const speed = Math.hypot(vx, vy, vz);
  if (speed < 8) return Infinity;
  const along = (dx * vx + dy * vy + dz * vz) / speed;
  if (along <= 0) return Infinity;
  const miss = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along));
  return miss > width ? Infinity : along / speed;
}

function findThreat(brain, world) {
  const { f, threat } = brain;
  threat.kind = '';
  threat.time = 0.9;
  for (const s of world.shots) {
    if (s.life <= 0 || s.by === f || s.stuck) continue;
    const time = arrival(f, s.x, s.y, s.z, s.vx, s.vy, s.vz, 3);
    if (time < threat.time) Object.assign(threat, { kind: 'shot', time, vx: s.vx, vz: s.vz, by: s });
  }
  for (const t of world.fighters) {
    if (t === f || !t.alive || t.state !== 'ok') continue;
    const b = t.body;
    if (t.form === CAR && t.tactic.phase === 'wind' && Math.hypot(b.x - f.body.x, b.z - f.body.z) < CLOSE) {
      Object.assign(threat, { kind: 'car', time: 0.1, vx: f.body.x - b.x, vz: f.body.z - b.z, by: t });
    } else if (t.form === CAR) {
      const time = arrival(f, b.x, b.y + 1, b.z, b.vx, 0, b.vz, 2.4);
      if (time < threat.time) Object.assign(threat, { kind: 'car', time, vx: b.vx, vz: b.vz, by: t });
    } else if (t.attack.move && t.attack.target === f && Math.hypot(b.x - f.body.x, b.z - f.body.z) < 9) {
      Object.assign(threat, { kind: 'fist', time: 0.1, vx: f.body.x - b.x, vz: f.body.z - b.z, by: t });
    } else {
      const time = arrival(f, b.x, b.y + 1.6, b.z, b.vx, b.vy, b.vz, 2.6) - ARM; // running in to throw a punch
      if (time < threat.time) Object.assign(threat, { kind: 'fist', time, vx: b.vx, vz: b.vz, by: t });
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
    brain.seenAt = Infinity;
    return false;
  }
  if (brain.seen !== threat.by) {
    // Something new. Whether it will be answered is settled now; when, depends on how quick this bot is.
    brain.seen = threat.by;
    const late = world.rng.range(0.7, 1.4) * brain.level.react;
    brain.seenAt = world.rng.next() < (patience(f) < 1 ? BOTS.wary : BOTS.guards) ? world.time + late : Infinity;
  }
  if (world.time < brain.seenAt) return false;
  if (threat.time < 0.35 && trySign(brain, world, threat)) return true;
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
