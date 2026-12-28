// Running with the ball and bringing down whoever has it.
import { clamp01, lerp, yawOf } from '../../../core/maths.js';
import { aheadOf, busy, doing, gapTo, lookAt, play, speedOf } from '../men.js';

/** How well each move gets rid of each tackle: taken off the tackler's chances while it lasts. */
const DODGE = { spinTackle: { wrapTackle: 0.55, diveTackle: 0.4, bigHit: 0.6 },
  'signature:juke': { wrapTackle: 0.55, diveTackle: 0.5, bigHit: 0.65 },
  deadLeg: { wrapTackle: 0.45, diveTackle: 0.35, bigHit: 0.5 },
  hurdle: { wrapTackle: 0.2, diveTackle: 0.8, bigHit: -0.2 },
  stiffArm: { wrapTackle: 0.38, diveTackle: 0.2, bigHit: 0.1 },
  truckStick: { wrapTackle: 0.3, diveTackle: 0.3, bigHit: 0.15 } };
const SURE = { wrapTackle: 0.86, diveTackle: 0.72, bigHit: 0.8 };

export function createContact(world, sport, game) {
  const { rng } = world, { ball } = game, now = () => world.time;

  const contact = {
    /** Goes for the man with the ball in the way that suits how far off he is. */
    tackle(man, big = false) {
      const run = ball.holder;
      if (busy(man) || !run || run.team === man.team) return;
      const far = gapTo(man, run.body), time = far > 1.7 ? 0.3 : 0.2;
      const spot = { x: run.body.x + run.body.vx * time, z: run.body.z + run.body.vz * time };
      const name = far > 1.9 ? 'diveTackle' : big && speedOf(man) > 4.5 ? 'bigHit' : 'wrapTackle';
      const reach = Math.min(1, (name === 'diveTackle' ? 3 : 1.9) / Math.max(0.01, gapTo(man, spot)));
      play(man, name, now(), { rate: 1.1, face: yawOf(spot.x - man.body.x, spot.z - man.body.z), by: time + 0.12,
        to: { x: lerp(man.body.x, spot.x, reach), z: lerp(man.body.z, spot.z, reach) } });
      man.met = false;
      sport.sound('grunt', man.body, 0.6);
    },
    strip(man) {
      const run = ball.holder;
      if (busy(man) || !run) return;
      lookAt(man, run.body);
      play(man, 'stripBall', now(), { rate: 1.1 });
      man.met = false;
    },
    /** Shakes a tackler. `side` is where the stick points across him and `front` along him, from -1 to 1. */
    evade(man, front, side) {
      if (busy(man) || ball.holder !== man) return;
      const name = front < -0.3 ? 'spinTackle' : Math.abs(side) < 0.25 ? 'deadLeg' : 'signature:juke';
      const left = man.lefty ? -side : side;
      play(man, name, now(), { rate: 1.1, face: man.f.yaw + (Math.abs(side) > 0.25 ? left * 0.35 : 0) });
    },
    hurdle: (man) => ball.holder === man && !busy(man) && play(man, 'hurdle', now()),
    stiffArm: (man) => ball.holder === man && !busy(man) && play(man, 'stiffArm', now(), { rate: 1.1 }),
    truck: (man) => ball.holder === man && !busy(man) && play(man, 'truckStick', now(), { rate: 1.05 }),
    /** Gives himself up, or stretches for the last yard. */
    dive(man) {
      if (busy(man) || ball.holder !== man) return;
      const slide = man === game.attack[0] && man.team === game.offence;
      play(man, slide ? 'qbSlide' : 'diveForLine', now());
      man.diving = now();
    },
    /** Gets in somebody's way. */
    block(man, foe) {
      if (busy(man) || foe.down) return;
      lookAt(man, foe.body);
      play(man, rng.next() < 0.12 + 0.16 * man.skill.bulk ? 'pancake' : 'driveBlock', now(), { rate: 1.1 });
      const held = 0.8 + 0.7 * clamp01(0.5 + (man.skill.bulk - foe.skill.bulk) * 0.6);
      foe.slowUntil = now() + held;
      if (doing(man, 'pancake') && rng.next() < 0.5) play(foe, 'tackledBack', now() + 0.2);
    },
    tick(man) {
      const run = ball.holder;
      if (!run || man.team === run.team || man.met || !man.clip) return;
      if (doing(man, 'stripBall') && man.clock > 0.16 && man.clock < 0.5 && gapTo(man, run.body) < 1.15) {
        man.met = true;
        const loose = (0.1 + 0.2 * man.skill.hands - 0.12 * run.skill.hands)
          * (sport.human(man.team) ? 1.2 : sport.skill);
        if (rng.next() < loose) game.pass.fumble(run);
        return;
      }
      const name = man.athlete.move;
      if (!SURE[name] || man.clock < 0.12 || man.clock > 0.62 || gapTo(man, run.body) > 1.12) return;
      man.met = true;
      meet(man, run, name);
    },
  };

  function meet(man, run, name) {
    const heavier = man.skill.bulk - run.skill.bulk, move = run.athlete.move, fresh = run.clock < 0.55;
    let sure = SURE[name] + 0.16 * heavier + 0.12 * (run.breaks ?? 0);
    if (fresh && DODGE[move]) {
      sure -= DODGE[move][name] * (0.75 + 0.5 * run.skill.quick);
      if (move === 'truckStick') sure += 0.5 * heavier;
    }
    if (doing(run, 'diveForLine', 'qbSlide')) sure = 1;
    sure *= sport.padOf(run) ? lerp(0.86, 1, sport.skill) : sport.padOf(man) ? 1.06 : 1;
    if (rng.next() > sure) {
      run.breaks = (run.breaks ?? 0) + 1;
      if (move !== 'truckStick') man.slowUntil = now() + 0.6;
      else if (!man.down) play(man, 'tackledBack', now());
      sport.say(move === 'hurdle' ? 'OVER THE TOP!' : move === 'truckStick' ? 'RUN OVER!' : /juke|Leg/.test(move)
        ? 'LEFT HIM STANDING' : 'BROKEN TACKLE', 'hot', 1.1);
      sport.sound('thump', run.body, 0.5);
      return;
    }
    const { ahead } = aheadOf(run, man.body), z = run.body.z + (run.team === game.offence ? -0.6 : 0.6);
    const loose = 0.018 + (name === 'bigHit' ? 0.07 : 0) - 0.03 * run.skill.hands;
    sport.sound('thump', run.body, name === 'bigHit' ? 1.2 : 0.9);
    if (run.team === game.offence && rng.next() < loose && !run.diving) game.pass.fumble(run);
    play(run, name === 'bigHit' ? 'flippedOver' : ahead > 0 && speedOf(run) < 5 ? 'tackledBack' : 'tackledFront',
      now());
    if (!game.loose) game.down(run, man, z);
  }

  return contact;
}
