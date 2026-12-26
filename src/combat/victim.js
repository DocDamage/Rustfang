import { allied } from '../core/teams.js';
// What a blow does to a fighter: armor lost, thrown, slammed into walls, knocked down, and wrecked.
import { strainFrame } from './weight.js';
import { COMBAT } from '../config/combat.js';
import { BOUT } from '../config/bout.js';
import { HURT, SHIELD } from '../config/evade.js';
import { GASP } from '../config/finish.js';
import { ROBOT } from '../config/robot.js';
import { TRAVEL } from '../config/travel.js';
import { approach } from '../core/maths.js';
import { BOT, CAR } from '../core/fighter.js';
import { makeWhole } from '../build/dress.js';
import { leaveWall } from '../robots/climb.js';
import { stopSignature } from '../signature/state.js';
import { stopGear } from '../traversal/gear.js';
import { startTrick } from '../traversal/tricks.js';
import { cancelAttack } from './attack.js';
import { endChase } from './chase.js';
import { mayGasp, startGasp } from './gasp.js';
import { putDown } from './held.js';
import { releaseHold } from './hold.js';
import { batter, soakUp } from './loss.js';
import { shrugsOff, soaked } from './brace.js';
import { startPlunge } from './plunge.js';
import { receive } from './receive.js';
import { untie } from './tie.js';
import { breakUltimate } from '../ultimates/ultimate.js';
import { floats, sceneryDamage, setTravel, throughFloor, throughWall } from './travel.js';

const NEVER = -100;

/** Lets a fighter be fought. The same few calls work on practice dummies. */
export function makeTarget(f, world) {
  Object.assign(f, {
    canBeHit: () => f.alive && (f.state !== 'held' || world.encounter?.boss === f),
    suffer: (damage, by) => wound(f, damage, by, world),
    guard: (hit) => world.encounter?.boss === f && world.encounter.guard?.(hit)
      ? 'blocked' : receive(f, hit, world),
    takeHit: (hit) => takeHit(f, hit, world),
    reel: (seconds, hit) => {
      f.openUntil = world.time + seconds;
      if (hit) knock(f, { ...hit, heavy: true }, world);
      else stagger(f, seconds, world);
    },
    halt: () => drop(f, world),
    wreck: (by, way) => wreck(f, world, by, way),
    beHeld: (by, seconds = COMBAT.holdTime + 0.2) => {
      drop(f, world);
      lose(f, 'held', seconds, world);
    },
    recover: () => recover(f, world),
    letGo: () => {
      if (f.state !== 'held') return;
      f.body.grounded = false;
      f.hurt.since = Math.min(f.hurt.since, world.time - 0.5); // let go in the middle of being finished
      lose(f, 'air', HURT.thrown, world);
    },
  });
  return f;
}

export function mend(f) {
  if (f.lock) Object.assign(f.lock, { target: null, until: NEVER });
  Object.assign(f, { alive: true, projectile: null, reaction: null, state: 'ok', armor: f.def.armor, fate: null,
    rammedAt: NEVER, openUntil: NEVER, hurtAt: NEVER, wallHits: 0 });
  Object.assign(f.hurt, { time: 0, safe: NEVER, since: NEVER, last: NEVER, down: HURT.down });
  Object.assign(f.credit, { by: null, at: NEVER });
}

/** Takes control away. A run of blows can never hold anyone longer than `HURT.most`. */
function lose(f, state, seconds, world) {
  const h = f.hurt;
  if (f.state === 'ok' && world.time - h.last > 0.25) h.since = world.time;
  h.last = world.time;
  f.state = state;
  const most = f.gasp.on ? GASP.reel : seconds; // three seconds are few enough
  const left = Math.max(0.02, h.since + HURT.most - world.time);
  h.time = Math.min(seconds, most, left);
  f.hitstop = Math.min(f.hitstop, left); // being frozen by a blow counts too
}

/** Stops whatever the fighter was in the middle of. */
function drop(f, world) {
  if (f.attack.move || f.attack.queue.length) cancelAttack(f);
  if (f.hold.target) releaseHold(f);
  putDown(f, world);
  stopGear(f, null, world);
  if (f.climb.active) leaveWall(f, world.time);
  f.swing.kind = '';
  f.dash.time = 0;
  f.evade.time = 0;
  f.jump.charging = false;
  f.strike.time = 0;
  breakUltimate(f);
  Object.assign(f.tactic, { on: '', phase: '' });
  f.car.jack = 0;
  stopSignature(f, world);
  f.super.on = '';
  f.slam = false;
  f.line.until = NEVER;
  endChase(f);
  untie(f);
}

export function stagger(f, seconds, world) {
  drop(f, world);
  lose(f, 'stagger', seconds, world);
}

/** Sends a fighter flying, or shoves it along the ground when the blow has no lift. */
export function knock(f, hit, world) {
  const b = f.body;
  const give = f.tune.give / Math.sqrt(f.def.mass);
  const lifted = f.form === CAR && hit.heavy && hit.from?.form === BOT;
  const vy = lifted ? Math.max(hit.vy, HURT.carLift) : hit.vy;
  const flying = !b.grounded || f.climb.active;
  const thrown = flying || vy > 5 || Math.hypot(hit.vx, hit.vz) > 26;
  drop(f, world);
  f.hurt.down = hit.down ?? HURT.down;
  setTravel(f, hit);
  if (f.form === CAR) {
    b.vx = b.vx * 0.4 + hit.vx * give;
    b.vz = b.vz * 0.4 + hit.vz * give;
    f.car.looseGrip = 0.5;
    if (hit.heavy) {
      f.car.spinX = -Math.min(7, vy * 0.35);
      f.car.spinZ = vy * 0.18;
    } else startTrick(f, 'carspin', world, 0.45);
  } else {
    b.vx = hit.vx * give;
    b.vz = hit.vz * give;
  }
  if (vy < -20 && b.grounded) spikeStanding(f, vy, hit.from, world);
  else if (thrown) b.vy = vy;
  if (thrown) {
    b.grounded = false;
    lose(f, 'air', HURT.thrown, world);
  } else {
    const delay = f.form === CAR ? HURT.car : hit.heavy ? HURT.heavy : HURT.light;
    lose(f, 'stagger', delay * (hit.stun ?? 1), world);
  }
}

/** Hammered down while already standing: through the floor if it will give, otherwise a bounce. */
function spikeStanding(f, vy, by, world) {
  const dealt = throughFloor(f, -vy, by, world);
  if (dealt < 0) f.body.vy = 9;
  else wound(f, dealt, by, world);
}

/** Armor lost without being moved: fire, bullets and falling buildings. */
export function wound(f, damage, by, world) {
  if (allied(world,f,by)) return;
  if (world.bout?.rule === 'race' || !f.alive || damage <= 0) return;
  const e = world.encounter;
  if (e?.boss === f) damage = Math.max(0, Math.min(damage, f.armor - (e.gate ?? e.floor)));
  f.hurtAt = world.time;
  if (by && by !== f) Object.assign(f.credit, { by, at: world.time });
  if (f.gasp.on) return; // nothing kills a burning wreck early
  world.events.emit('armorLost', { target: f, by, damage: Math.min(damage, f.armor) });
  if (world.bout) f.armor -= damage;
  else f.armor = Math.max(1, f.armor - damage); // nobody is wrecked in practice
  if (f.armor > 0) return;
  f.armor = 0;
  if (mayGasp(f, world)) startGasp(f, world);
  else wreck(f, world);
}

/** The end. `finisher` is whoever did it properly, if anyone did, and `way` what they left behind. */
function wreck(f, world, finisher = null, way = 'apart') {
  f.armor = 0;
  f.gasp.on = false;
  f.alive = false;
  f.state = 'dead';
  f.fate = { way, by: finisher, at: world.time };
  drop(f, world);
  const { credit } = f;
  const killer = finisher ?? (credit.by && world.time - credit.at < BOUT.credit ? credit.by : null);
  world.events.emit('wrecked', f);
  world.events.emit('killed', { target: f, by: killer, finished: Boolean(finisher), way });
}

function takeHit(f, hit, world) {
  if (allied(world,f,hit.from)) return;
  if (world.bout?.rule === 'race') return;
  if (world.encounter?.boss === f) {
    wound(f, hit.damage, hit.from, world);
    if (f.alive) world.events.emit('hurt', f);
    return;
  }
  if (soakUp(f, hit, world)) return;
  const clung = f.climb.active;
  hit.damage = soaked(f, hit);
  wound(f, hit.damage, hit.from, world);
  strainFrame(f, hit, world);
  if (!f.alive || hit.soft) return;
  if (hit.heavy && !f.gasp.on) batter(f, hit, world);
  f.wallHits = 0;
  if (hit.kind === 'ultimate') f.hitstop = Math.max(f.hitstop, hit.stop);
  if (hit.shattered) stagger(f, SHIELD.broken, world);
  else if (shrugsOff(f, hit, world)) world.events.emit('shrugged', { f, by: hit.from });
  else if (!f.super.on || hit.heavy || f.super.on === 'firingline') knock(f, hit, world);
  if (clung && hit.from && !hit.shot) startPlunge(hit.from, f, world);
  if (hit.safe) f.hurt.safe = world.time + hit.safe;
  world.events.emit('hurt', f);
}

const throwerOf = (f, world) => (world.time - f.credit.at < 2 ? f.credit.by : null);

/** Being thrown into scenery hurts. A strong enough blow carries on through; otherwise the wall throws back. */
export function slamWall(f, world) {
  const b = f.body;
  const w = b.wall;
  if (f.state !== 'air' || !w.hit || w.speed < COMBAT.wallHitSpeed || f.wallHits >= COMBAT.wallHitsMax) return;
  f.wallHits += 1;
  const by = throwerOf(f, world);
  const through = throughWall(f, by, world);
  if (through >= 0) {
    wound(f, through, by, world);
    return;
  }
  const dealt = sceneryDamage(by, COMBAT.wallDamage);
  b.vx += w.nx * w.speed * 0.45;
  b.vz += w.nz * w.speed * 0.45;
  b.vy = Math.max(b.vy, 4);
  world.events.emit('wallSlam', { target: f, damage: dealt, x: b.x - w.nx, y: b.y + 2, z: b.z - w.nz, nx: w.nx,
    nz: w.nz, speed: w.speed });
  wound(f, dealt, by, world);
}

/** Moves a robot that has no say in it. */
export function driftHurt(f, dt, world) {
  const b = f.body;
  const pull = floats(f, world) ? TRAVEL.gravity : world.time - f.hurtAt < 0.7 ? COMBAT.juggleGravity : ROBOT.gravity;
  b.vy -= pull * dt;
  if (!b.grounded) return;
  const speed = Math.hypot(b.vx, b.vz);
  const k = speed > 0.01 ? approach(speed, 0, HURT.slide * dt) / speed : 0;
  b.vx *= k;
  b.vz *= k;
}

function landHurt(f, world) {
  const by = throwerOf(f, world);
  const through = throughFloor(f, f.body.landSpeed, by, world);
  if (through >= 0) {
    wound(f, through, by, world);
    return;
  }
  if (f.form === CAR) {
    f.car.looseGrip = Math.max(f.car.looseGrip, 0.35);
    f.state = 'ok';
    f.hurt.time = 0;
    return;
  }
  lose(f, 'down', f.hurt.down, world);
  world.events.emit('groundSlam', { target: f, x: f.body.x, y: f.body.y, z: f.body.z, speed: f.body.landSpeed });
}

/** Back in charge: a flip in mid-air ends a throw early. */
export function recover(f, world) {
  if (f.state === 'ok') return;
  f.state = 'ok';
  f.hurt.time = 0;
  world.events.emit('recover', f);
}

/** Out of control for as long as anyone may be. Freezes on impact count too. */
export const overdue = (f, world) => f.state !== 'ok' && world.time - f.hurt.since >= HURT.most;

/** Counts down stagger, flight and lying on the ground. Runs once per tick, after movement. */
export function tickVictim(f, dt, world) {
  const h = f.hurt;
  if (!world.bout && f.armor < f.def.armor && world.time - f.hurtAt > HURT.mend) makeWhole(f);
  if (f.state === 'ok') return;
  h.last = world.time;
  h.time -= dt;
  if (f.state === 'air') {
    slamWall(f, world);
    if (!f.alive) return;
    if (f.body.grounded && f.state === 'air') landHurt(f, world);
  }
  if ((h.time > 0 && !overdue(f, world)) || f.state === 'dead') return;
  if (f.state === 'down' || world.time - h.since >= HURT.most - 0.05) h.safe = world.time + HURT.rise;
  f.state = 'ok';
  h.time = 0;
}
