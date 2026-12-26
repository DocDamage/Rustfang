// The horns. On foot they catch a fist and throw its owner; on wheels they turn a ram aside.
import { BOT, CAR } from '../../core/fighter.js';
import { turnToward } from '../../core/maths.js';
import { aheadness, brake, steered, strike } from '../common.js';
import { tell } from '../state.js';

const NAME = 'Oni-Kabuto';

const fromAhead = (f, { from, pierce, shot }, spec) => from && from !== f && !pierce && !shot
  && aheadness(f, from.body.x, from.body.z) > spec.front;

/** Gets a grip on whoever it was. What becomes of them is settled a moment later. */
function hook(f, from, world, more) {
  Object.assign(f.sign, { met: true, target: from });
  f.hitstop = Math.max(f.hitstop, 0.08);
  tell(f, 'caught', world, { target: from, ...more });
}

const robot = {
  met(f, hit, spec, world) {
    const s = f.sign;
    if (s.phase !== 'go' || s.target || hit.from?.form !== BOT || !fromAhead(f, hit, spec)) return '';
    hook(f, hit.from, world);
    hit.from.reel(spec.hold + 0.25, null);
    Object.assign(s, { time: spec.hold, long: spec.hold });
    return 'parried';
  },
  run(f, spec, dt, world, cmd) {
    const s = f.sign;
    brake(f);
    if (!s.target || s.time > 0) return false;
    const t = s.target;
    if (t.canBeHit() && Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z) < 6) {
      const [x, z] = steered(f, cmd);
      strike(f, t, spec, x, z, world, NAME);
      tell(f, 'thrown', world, { target: t });
    }
    return true;
  },
};

const car = {
  start(f) {
    f.sign.way ||= f.yaw >= f.prev.yaw ? -1 : 1;
  },
  go(f, spec, world) {
    f.body.vx *= spec.keep;
    f.body.vz *= spec.keep;
    f.sign.x = f.yaw - f.sign.way * spec.swing;
    tell(f, 'swerve', world);
  },
  met(f, hit, spec, world) {
    const s = f.sign;
    if (s.phase !== 'go' || s.target || hit.from?.form !== CAR || !fromAhead(f, hit, spec)) return '';
    hook(f, hit.from, world);
    return 'parried';
  },
  run(f, spec, dt, world) {
    const s = f.sign;
    f.yaw = turnToward(f.yaw, s.x, 9 * dt);
    brake(f, 0.985);
    if (!s.target) return false;
    // Off to the side he swung to, and a little on the way it was going.
    const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
    const [x, z] = [-cos * s.way * 0.94 + sin * 0.34, sin * s.way * 0.94 + cos * 0.34];
    if (s.target.canBeHit()) strike(f, s.target, spec, x, z, world, NAME);
    return true;
  },
  over(f) {
    if (!f.sign.met) f.car.looseGrip = 0.6;
  },
};

/** Bots answer a threat with it, on whichever feet they are on. */
const bot = {
  odds: 0.4,
  answer: ({ f, kind, by }) => (f.form === BOT ? kind === 'fist' && by.form === BOT : kind === 'car') ? 0 : null,
};

export const ONI_KABUTO = { robot, car, bot };
