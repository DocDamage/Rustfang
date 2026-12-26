// The club. On foot it comes down once, and again on the way up; on wheels it is the peg the car swings round.
import { BOT } from '../../core/fighter.js';
import { ACT, isHeld, wasPressed } from '../../core/input/actions.js';
import { brake, strikeAround, turnBy } from '../common.js';
import { tell, turnTo } from '../state.js';

const NAMES = ['Iron Club', 'Iron Club Upswing'];

const ahead = (f, reach) => [f.body.x + Math.sin(f.yaw) * reach, f.body.y + 1.6, f.body.z + Math.cos(f.yaw) * reach];

const robot = {
  wind(f, spec, dt, world, cmd) {
    turnBy(f, cmd, spec.turn, dt);
    const share = f.sign.step ? 0.6 : 1;
    f.body.vx = Math.sin(f.yaw) * spec.creep * share;
    f.body.vz = Math.cos(f.yaw) * spec.creep * share;
  },
  go(f, spec, world) {
    tell(f, 'swing', world);
  },
  run(f, spec, dt, world) {
    brake(f);
    strikeAround(f, spec, ahead(f, spec.reach), spec.radius, world, NAMES[f.sign.step],
      [Math.sin(f.yaw), Math.cos(f.yaw)]);
    return false;
  },
  over(f, spec, world) {
    tell(f, 'thud', world);
  },
  rest(f, spec, dt, world, cmd) {
    brake(f);
    const s = f.sign;
    if (s.step || world.time - s.since < 0.1 || !wasPressed(cmd, ACT.signature)) return;
    Object.assign(s, { step: 1, met: false, out: 1, hits: [], spec: { ...spec, ...spec.again } });
    turnTo(f, 'wind', spec.again.wind, world);
  },
};

const car = {
  start(f, spec, world, cmd) {
    f.sign.way = Math.sign(cmd.moveX) || (f.car.steer < 0 ? -1 : 1);
  },
  wind(f) {
    brake(f, 0.72);
  },
  go(f, spec, world) {
    f.openUntil = world.time + spec.time;
    f.sign.x = f.yaw;
    tell(f, 'planted', world);
  },
  /** Round the club, which stands at arm's length on the inside of the turn. */
  run(f, spec, dt, world, cmd) {
    const s = f.sign;
    f.yaw -= s.way * spec.turn * dt;
    f.body.vx = Math.sin(f.yaw) * spec.turn * spec.arm;
    f.body.vz = Math.cos(f.yaw) * spec.turn * spec.arm;
    s.met = true; // it always works, so there is no missing with it
    return s.long - s.time > spec.least && !isHeld(cmd, ACT.signature);
  },
  over(f, spec, world) {
    f.body.vx = Math.sin(f.yaw) * spec.away;
    f.body.vz = Math.cos(f.yaw) * spec.away;
    tell(f, 'pulled', world);
  },
  rest(f) {
    brake(f, 0.99);
  },
};

const bot = {
  odds: 0.45,
  /** At arm's length, best of all when somebody hides behind a shield. In a car, to come about. */
  seize({ f, t, gap, off, world }) {
    if (f.form === BOT) {
      const slow = t.shield?.until > world.time || t.attack?.phase === 'recovery' || t.state === 'stagger';
      return gap < 5.6 && Math.abs(off) < 0.5 && (slow || gap > 3) ? 0 : null;
    }
    return gap < 24 && Math.abs(off) > 1.9 ? Math.min(0.55, (Math.abs(off) - 0.4) / 8.2 + 0.14) : null;
  },
  steer({ f, off, cmd, phase, step, met, tap }) {
    if (f.form === BOT) {
      cmd.moveY = phase === 'wind' ? 1 : 0; // Only the wind-up accepts steering.
      if (phase === 'rest' && !step && met) tap();
    } else Object.assign(cmd, { moveX: -Math.sign(off), moveY: 0 });
  },
};

export const IRON_CLUB = { robot, car, bot };
