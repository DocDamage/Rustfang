// Fighting on foot: closing in, stringing presses into real combos, and finishing them with a flip.
import { HABITS } from '../config/bots-roster.js';
import { BOTS } from '../config/bots.js';
import { COMBAT } from '../config/combat.js';
import { ACT } from '../core/input/actions.js';
import { yawOf } from '../core/maths.js';
import { chestOf } from '../weapons/aim.js';
import { push, tap } from './hands.js';
import { guardedSide, patience } from './repairs.js';
import { waterNear } from './shore.js';

// The same strings a player learns. F is a flip, J a jump, D a dash, and a dot a short wait.
const KEYS = { L: 'light', H: 'heavy', D: 'dash', F: 'transform', J: 'jump' };

function begin(brain, world, shove) {
  const far = Math.hypot(brain.target.body.x - brain.f.body.x, brain.target.body.z - brain.f.body.z) > 6.5;
  brain.string = far && brain.f.turbo.value > 40 ? 'DLH' : world.rng.pick(HABITS[brain.f.def.id].strings);
  if (brain.f.def.id === 'skyreaver' && far && brain.f.turbo.value > 40) brain.string = 'DHJLH';
  if (shove && !far) brain.string = world.rng.next() < 0.5 ? 'LH' : 'H'; // the big one, before it gets away
  if (brain.f.gasp.on) brain.string = far ? 'DLL' : 'LLL'; // any hit will do
  brain.beat = 0;
  brain.nextKey = world.time + brain.level.react * world.rng.range(0.15, 0.5);
}

function press(brain, world) {
  const { f, hands } = brain;
  const key = brain.string[brain.beat];
  const last = f.combo.hits > brain.landed;
  // A string that missed is dropped after its second press, as a person would.
  const barrage = f.def.id === 'skyreaver' && brain.string.includes('JLH');
  if (!barrage && brain.beat >= 2 && !last && key !== 'F' && key !== 'J' && f.combo.hits === 0) {
    brain.string = '';
    brain.restUntil = world.time + brain.level.react;
    return;
  }
  if (key === '.') {
    brain.beat += 1;
    brain.nextKey = world.time + COMBAT.pause + 0.12;
    return;
  }
  tap(hands, KEYS[key]);
  brain.landed = f.combo.hits;
  brain.beat += 1;
  if (key === 'F') brain.flipAfter = world.time + 0.8;
  brain.nextKey = world.time + 0.13 + brain.level.react * world.rng.range(0.1, 0.35);
  if (barrage && key === 'J') brain.nextKey = world.time + 0.23;
  if (barrage && key === 'H' && brain.beat === 2) brain.nextKey = world.time + 0.42;
  if (brain.beat < brain.string.length) return;
  brain.string = '';
  brain.restUntil = world.time + brain.level.react * world.rng.range(...BOTS.breather) * patience(f);
}

/** Circles, closes in and throws combos. */
export function brawl(brain, world, target) {
  const { f, hands } = brain;
  const { cmd } = hands;
  const b = f.body;
  const dx = target.body.x - b.x;
  const dz = target.body.z - b.z;
  const gap = Math.hypot(dx, dz);
  const yaw = yawOf(dx, dz);
  cmd.aimYaw = yaw;
  cmd.aimPitch = Math.atan2(chestOf(target) - b.y - 2.3, Math.max(1, gap));
  const water = waterNear(world, target.body.x, target.body.z, brain.mood.nature.shove);
  // How squarely the target stands between this bot and the water.
  const square = water ? (dx * water.nx + dz * water.nz) / (gap || 1) : 0;
  const ready = target.state !== 'down' && world.time >= target.hurt.safe;
  // Circle through invulnerability. A shield can be broken after the parry window closes.
  if (!ready || world.time < target.evade.parryUntil) brain.string = '';
  if (brain.string) {
    push(cmd, yaw, gap > 2.6 ? 1 : 0.3);
    if (world.time >= brain.nextKey) press(brain, world);
    return;
  }
  const exposed = target.openUntil > world.time || target.attack.phase === 'recovery';
  const shield = target.shield.until > world.time && target.evade.parryUntil <= world.time;
  const chance = brain.chance;
  if (!exposed && !shield) chance.counter = null;
  else if (chance.counter !== target) {
    chance.counter = target;
    chance.answer = world.rng.next() < brain.level.wits ? world.time + brain.level.react * 0.6 : Infinity;
  }
  const punish = chance.counter === target && world.time >= chance.answer && gap < 7;
  const pause = world.time < brain.restUntil && !f.gasp.on && !punish;
  if (pause || !ready || world.time < target.evade.parryUntil || (shield && !punish && !f.gasp.on)) {
    // Between strings: round the target, never standing still in front of it.
    if (water && square < 0.7) {
      const [gx, gz] = [dx - water.nx * 4, dz - water.nz * 4];
      push(cmd, yawOf(gx, gz), 1);
    } else push(cmd, yaw + (gap < 5 ? 2.1 : 1.1) * guardedSide(brain), 0.8);
    if (gap > 7) cmd.held |= ACT.gun;
    return;
  }
  push(cmd, yaw, 1);
  if (gap < 10 && Math.abs(target.body.y - b.y) < 6) {
    begin(brain, world, square > 0.6);
    if (punish) {
      brain.string = shield ? 'H' : 'LH';
      brain.nextKey = world.time;
      chance.answer = Infinity;
    }
  }
}
