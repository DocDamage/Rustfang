// Carrying, choosing and firing weapons. The same rules hold in both forms, on walls and in the air.
import { ARMS, WEAPONS } from '../config/weapons.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { aimFrom, muzzleOf } from './aim.js';
import { coolGuns, tickGuns } from './guns.js';
import { zap } from './lightning.js';
import { setOff } from './mine.js';
import { tickBurning } from './napalm.js';
import { launch } from './shots.js';

const muzzle = { x: 0, y: 0, z: 0 };
const aim = { x: 0, y: 0, z: 1, target: null };
const PICKS = [ACT.slot1, ACT.slot2, ACT.slot3];
const LOCK = 90; // metres at which missiles pick up a target

export const chosen = (f) => f.arms.slots[f.arms.pick] ?? null;

/** Adds ammunition. Returns false when every slot already holds something else. */
export function carry(f, id, ammo = WEAPONS[id].ammo) {
  const a = f.arms;
  const slot = a.slots.find((s) => s.id === id);
  if (slot) {
    slot.ammo = Math.min(slot.ammo + ammo, WEAPONS[id].ammo * 2);
    return true;
  }
  if (a.slots.length >= ARMS.slots) return false;
  a.slots.push({ id, ammo });
  return true;
}

function choose(f, cmd, world) {
  const a = f.arms;
  const count = a.slots.length;
  if (count < 2) return;
  const direct = PICKS.findIndex((bit) => wasPressed(cmd, bit));
  if (direct >= 0 && direct < count && direct !== a.pick) {
    a.pick = direct;
    world.events.emit('choose', f);
    return;
  }
  const step = (wasPressed(cmd, ACT.weaponNext) ? 1 : 0) - (wasPressed(cmd, ACT.weaponPrev) ? 1 : 0);
  if (!step) return;
  a.pick = (a.pick + step + count) % count;
  world.events.emit('choose', f);
}

function spend(f) {
  const a = f.arms;
  const slot = a.slots[a.pick];
  slot.ammo -= 1;
  if (slot.ammo > 0) return;
  a.slots.splice(a.pick, 1);
  a.pick = Math.max(0, Math.min(a.pick, a.slots.length - 1));
}

function dropMine(f, world) {
  muzzleOf(f, 0, muzzle);
  const back = { x: -Math.sin(f.yaw), y: 0, z: -Math.cos(f.yaw), target: null };
  muzzle.x = f.body.x + back.x * 2;
  muzzle.y = f.body.y + 0.8;
  muzzle.z = f.body.z + back.z * 2;
  f.arms.mine = launch(world, f, 'mine', muzzle, back);
}

function fire(f, cmd, world) {
  const a = f.arms;
  if (setOff(f, world)) {
    a.wait = 0.2;
    return;
  }
  const slot = chosen(f);
  if (!slot) {
    world.events.emit('empty', f);
    return;
  }
  const gear = WEAPONS[slot.id];
  muzzleOf(f, 0, muzzle);
  aimFrom(f, cmd, world, muzzle, gear.range ?? LOCK, gear.cone ?? 0.5, aim);
  muzzleOf(f, 0, muzzle);
  if (slot.id === 'mine') dropMine(f, world);
  else if (slot.id === 'lightning') {
    if (!zap(f, muzzle, aim, world)) {
      world.events.emit('empty', f);
      return;
    }
  } else {
    if (f.aimError) stray(f, world);
    if (!launch(world, f, slot.id, muzzle, aim)) return;
  }
  a.wait = gear.wait;
  a.firedAt = world.time;
  spend(f);
}

/** Bots are not perfect shots. */
function stray(f, world) {
  aim.x += world.rng.range(-f.aimError, f.aimError);
  aim.z += world.rng.range(-f.aimError, f.aimError);
  const size = Math.hypot(aim.x, aim.y, aim.z);
  aim.x /= size;
  aim.y /= size;
  aim.z /= size;
}

export function tickArms(f, cmd, dt, world) {
  const a = f.arms;
  a.wait = Math.max(0, a.wait - dt);
  tickBurning(f, dt, world);
  if (!f.alive) return;
  if (f.state !== 'ok' || f.super.on) {
    coolGuns(f, dt);
    return;
  }
  choose(f, cmd, world);
  tickGuns(f, cmd, isHeld(cmd, ACT.gun), dt, world);
  if (wasPressed(cmd, ACT.fire) && a.wait <= 0) fire(f, cmd, world);
}
