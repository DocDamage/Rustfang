// When a bot pulls the trigger: guns whenever somebody is in line, missiles at a sensible distance.
import { HABITS } from '../config/bots-roster.js';
import { BOTS, SHORE } from '../config/bots.js';
import { hidden } from '../combat/smoke.js';
import { WEAPONS } from '../config/weapons.js';
import { CAR } from '../core/fighter.js';
import { ACT } from '../core/input/actions.js';
import { wrapAngle, yawOf } from '../core/maths.js';
import { superReady } from '../supers/super.js';
import { ultReady } from '../ultimates/ultimate.js';
import { chestOf, clearShot } from '../weapons/aim.js';
import { chosen } from '../weapons/arms.js';
import { gunOf } from '../weapons/guns.js';
import { carTrick } from './car-tricks.js';
import { tap } from './hands.js';
import { firePassengers } from './passengers.js';
import { wetAhead } from './shore.js';

function sees(f, t, world) {
  const { body: a } = f;
  return !hidden(world, t, a.x, a.z) && clearShot(world, a.x, a.y + 1.8, a.z, t.body.x, chestOf(t), t.body.z);
}

function useMine(brain, world) {
  const { mine } = brain.f.arms;
  if (!mine || mine.life <= 0 || mine.age < 0.6) return false;
  for (const t of world.fighters) {
    if (t === brain.f || !t.alive) continue;
    if (Math.hypot(t.body.x - mine.x, t.body.y - mine.y, t.body.z - mine.z) < mine.gear.blast * 0.75) return true;
  }
  return false;
}

/** The standing tower nearest a point, or undefined. */
function towerNear(world, { x, z }) {
  const gapOf = ({ middle: m }) => Math.hypot(m.x - x, m.z - z);
  return world.ruin?.towers.filter((tower) => tower.phase === 'stand').sort((a, b) => gapOf(a) - gapOf(b))[0];
}

/** The tower stands between this bot and its target: what is shot at this side of it brings it down on the other. */
function undermine(brain, world) {
  const { f, hands, target: t } = brain;
  const tower = towerNear(world, f.body);
  const slot = chosen(f);
  if (!tower || !slot || !WEAPONS[slot.id].wall || slot.id === 'mine') return false;
  const { x, z } = tower.middle;
  const gap = Math.hypot(x - f.body.x, z - f.body.z);
  if (gap < BOTS.fell[0] || gap > BOTS.fell[1] || world.time < brain.fireAfter) return false;
  const beyond = ((t.body.x - x) * (x - f.body.x) + (t.body.z - z) * (z - f.body.z)) / gap;
  if (beyond < 5 || beyond > BOTS.under || sees(f, t, world)) return false;
  const facing = f.form === CAR ? f.yaw : hands.cmd.aimYaw;
  if (Math.abs(wrapAngle(yawOf(x - f.body.x, z - f.body.z) - facing)) > 0.25) return false;
  tap(hands, 'fire');
  brain.fireAfter = world.time + 0.6;
  return true;
}

/** Looked at once every reaction time, so slower bots miss their chances. */
export function shoot(brain, world) {
  const { f, hands, target: t } = brain;
  if (brain.firing) hands.cmd.held |= ACT.gun;
  if (world.time < brain.lookAt) return;
  brain.lookAt = world.time + brain.level.react * 0.7;
  brain.firing = false;
  if (!t || !t.alive || f.state !== 'ok') return;
  const dx = t.body.x - f.body.x;
  const dz = t.body.z - f.body.z;
  const gap = Math.hypot(dx, dz);
  const facing = f.form === CAR ? f.yaw : hands.cmd.aimYaw;
  const off = Math.abs(wrapAngle(yawOf(dx, dz) - facing));
  if (f.def.id === 'blacktop' && gap < 10) {
    if (f.tactic.on === 'dead_stop' && f.tactic.phase === 'go' && f.tactic.time < 0.5) {
      tap(hands, 'light');
      return;
    }
    if (f.form !== CAR && f.attack.string === 'G' && f.attack.stringUntil > world.time) {
      tap(hands, 'heavy');
      return;
    }
  }
  if (useMine(brain, world)) {
    tap(hands, 'fire');
    return;
  }
  if (off < 0.6 && undermine(brain, world)) return;
  if (gap < 50 && sees(f, t, world) && firePassengers(brain, gap, off, world)) return;
  // Save a clear run for a charged attack or a flip. Never brake to wind up while fleeing or on a detour.
  const trick = f.form === CAR && gap < 40 && !brain.errand && !brain.mood.resting
    && !(hands.taps & (ACT.transform | ACT.jump | ACT.shield)) && !f.gasp.on && !(f.car.boosting && off < 0.2);
  if (trick && off > 0.5 && sees(f, t, world) && carTrick(brain, gap, world)) return;
  if (off > 0.5 || gap > 80 || !sees(f, t, world)) {
    // Somebody chasing: leave a present behind.
    if (chosen(f)?.id === 'mine' && off > 2 && gap < 22) tap(hands, 'fire');
    return;
  }
  const gun = gunOf(f);
  brain.firing = !f.arms.hot && !f.attack.move && gap > 4 && gap < Math.min(gun.range * 0.9, gun.full * 2.6)
    && f.arms.heat < 0.9;
  const { reach } = HABITS[f.def.id];
  const within = ([least, most]) => gap >= least && gap < most && off < 0.35 && Math.abs(t.body.y - f.body.y) < 4;
  const near = within(f.form === CAR ? reach.car : reach.robot);
  const lined = within(f.form === CAR ? reach.carUlt : reach.robotUlt);
  // Blacktop's on-foot counters need an incoming attack, including the ultimate.
  const waiting = f.def.id === 'blacktop' && f.form !== CAR && !t.attack.move && t.form !== CAR;
  if (!waiting && ultReady(f) && lined && f.body.grounded && t.state === 'ok' && !t.gasp.on && world.time > t.hurt.safe
    && !(f.form === CAR && wetAhead(world, f.body, f.yaw, SHORE.runUp))) {
    tap(hands, 'ultimate');
    return;
  }
  if (!waiting && superReady(f) && near && !f.attack.move && t.state !== 'down' && world.time > t.hurt.safe) {
    tap(hands, 'super');
    return;
  }
  if (trick && carTrick(brain, gap, world)) return;
  fireChosen(brain, gap, world);
}

function fireChosen(brain, gap, world) {
  const { f, hands } = brain;
  const slot = chosen(f);
  if (!slot || world.time < brain.fireAfter || f.attack.move) return;
  const [near, far] = BOTS.rockets;
  const range = WEAPONS[slot.id].range ?? far;
  if (slot.id === 'mine') {
    if (gap > 14) return;
  } else if (gap > range || (gap < near && slot.id !== 'lightning')) {
    if (f.arms.slots.length > 1) tap(hands, 'weaponNext');
    return;
  }
  tap(hands, 'fire');
  brain.fireAfter = world.time + 0.9 + world.rng.next() * 1.6;
}
