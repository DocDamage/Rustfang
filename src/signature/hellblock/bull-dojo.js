// The stance. Held still, it stores blows from ahead and gives them back as one: a shock on foot, a launch on wheels.
import { BOT } from '../../core/fighter.js';
import { ACT, isHeld } from '../../core/input/actions.js';
import { clamp01, lerp } from '../../core/maths.js';
import { clearShot } from '../../weapons/aim.js';
import { aheadness, brake, strikeAround, turnBy } from '../common.js';
import { stopSignature, tell } from '../state.js';

const MOVED = 0.55; // how far the stick may go before it counts as stepping away
const NAMES = { robot: 'Bull-Dojo Shock', car: 'Bull-Dojo Launch' };

/** Locks in, and takes blows from ahead without giving ground. */
function lock(f, spec, world) {
  Object.assign(f.sign, { charge: spec.start, braces: spec.front });
  tell(f, 'locked', world);
}

/** Never turns a blow aside: it lands, and is remembered. */
function remember(f, hit, spec, world) {
  const s = f.sign;
  if (s.phase !== 'go' || s.step || hit.shot || !hit.from || world.time < f.hurt.safe) return '';
  if (aheadness(f, hit.from.body.x, hit.from.body.z) < spec.front) return '';
  s.charge = clamp01(s.charge + spec.answer);
  tell(f, 'answered', world);
  return '';
}

/** Stays put and coils up. Returns true once it is time to give it back. */
function coil(f, spec, dt, world, cmd, moved) {
  const s = f.sign;
  brake(f, 0.7);
  if (moved) {
    tell(f, 'slipped', world);
    stopSignature(f, world);
    return false;
  }
  turnBy(f, cmd, spec.turn, dt);
  s.charge = clamp01(s.charge + spec.build * dt);
  return s.time <= 0.02 || !isHeld(cmd, ACT.signature);
}

const blowOf = ({ damage: [least, more], knock: [away, further, up, higher], stop }, charge) => ({
  damage: least + more * charge, knock: [away + further * charge, up + higher * charge], stop, heavy: charge > 0.5 });

const robot = {
  go: lock,
  met: remember,
  run(f, spec, dt, world, cmd) {
    if (!coil(f, spec, dt, world, cmd, Math.hypot(cmd.moveX, cmd.moveY) > MOVED)) return false;
    const { charge } = f.sign;
    if (charge < spec.least) return true;
    const { x, y, z } = f.body;
    const reach = spec.radius[0] + spec.radius[1] * charge;
    tell(f, 'shock', world, { reach });
    strikeAround(f, blowOf(spec, charge), [x, y + 0.4, z], reach, world, NAMES.robot);
    return true;
  },
};

const car = {
  wind(f, spec) {
    brake(f, 0.8);
    f.car.jack = spec.drop * (1 - f.sign.time / f.sign.long);
  },
  go: lock,
  met: remember,
  run(f, spec, dt, world, cmd) {
    const s = f.sign;
    if (!s.step) {
      if (!coil(f, spec, dt, world, cmd, cmd.throttle > MOVED)) return false;
      if (s.charge < spec.least) return true;
      Object.assign(s, { step: 1, braces: 0, time: spec.run, long: spec.run });
      f.car.jack = 0;
      tell(f, 'launch', world);
    }
    const speed = lerp(spec.speed[0], spec.speed[0] + spec.speed[1], s.charge);
    const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    f.body.vx = sin * speed;
    f.body.vz = cos * speed;
    const { x, y, z } = f.body;
    strikeAround(f, blowOf(spec, s.charge), [x + sin * spec.reach, y + 1.2, z + cos * spec.reach], spec.radius, world,
      NAMES.car, [sin, cos]);
    return s.met;
  },
  stop(f) {
    f.car.jack = 0;
  },
};

const bot = {
  odds: 0.4,
  /** On foot, when somebody is coming at him; on wheels, with somebody lined up. Returns how long to hold it. */
  seize({ f, t, gap, off, world }) {
    if (f.form === BOT) return gap < 6 && Math.abs(off) < 0.6 && t.state === 'ok' ? world.rng.range(0.7, 1.7) : null;
    const a = f.body;
    const b = t.body;
    if (gap <= 7 || gap >= 20 || Math.abs(off) >= 0.35 || !b.grounded || Math.abs(b.y - a.y) > 2) return null;
    if (!clearShot(world, a.x, a.y + 1, a.z, b.x, b.y + 1, b.z)) return null;
    return world.rng.range(0.6, 1.1);
  },
  /** Keeps facing them, without quite stepping out of the stance. */
  steer({ f, cmd, off, phase, step }) {
    cmd.aimYaw = f.yaw + off;
    cmd.moveX = 0;
    cmd.moveY = phase === 'go' && !step ? 0.45 : 0; // Only steer while coiling.
  },
};

export const BULL_DOJO = { robot, car, bot };
