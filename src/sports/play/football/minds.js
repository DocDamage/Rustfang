// How the others play football: routes and reads with the ball, coverage, pursuit and blocking without it.
import { wrapAngle, yawOf } from '../../../core/maths.js';
import { busy, gapTo, gesture, lookAt, play, runTo, speedOf, steer } from '../men.js';
import { ahead, KICK, PLAYS } from './field.js';

const { hypot, max, min, sin, cos } = Math;

export function createMinds(world, sport, game) {
  const { men } = sport, { rng } = world, { ball, grid } = game, now = () => world.time;
  const wits = (man) => (sport.human(man.team) ? 0.9 : sport.skill);
  const foes = (man) => men.filter((m) => m.team !== man.team && !m.down);

  /** Runs his route corner by corner, then finds some room. */
  game.follow = (man) => {
    const corner = man.route[man.leg];
    if (!corner) {
      if (game.play.sits) {
        steer(man, 0, 0, 0);
        return lookAt(man, ball);
      }
      const { x, z } = man.body, end = ahead(man, 0.6, man.top);
      const wall = Math.abs(x) > grid.half - 3 || z < -grid.end + 3;
      steer(man, wall ? -x * 0.2 : end.x - x, wall ? 1 : end.z - z, man.top * (wall ? 0.6 : 0.9));
      return (man.face = yawOf(man.wishX, man.wishZ));
    }
    if (runTo(man, corner) < 0.9 || (man.leg && hypot(corner.x - man.body.x, corner.z - man.body.z) < 1.2)) {
      man.leg++;
      const next = man.route[man.leg];
      if (next && !busy(man) && speedOf(man) > 4) {
        play(man, 'routeCut', now(), { free: true });
        man.face = yawOf(next.x - man.body.x, next.z - man.body.z);
      }
    } else {
      steer(man, corner.x - man.body.x, corner.z - man.body.z, man.top);
      man.face = yawOf(man.wishX, man.wishZ);
    }
    return corner;
  };

  /** How much room a receiver will have when a throw got to him now. */
  function room(from, man, lob) {
    const spot = game.pass.lead(from, man, lob), time = spot.time;
    if (Math.abs(spot.x) > grid.half - 0.6 || spot.z < -grid.end + 0.6) return { open: 0, spot };
    const open = min(9, ...foes(man).map((m) => hypot(m.body.x + m.body.vx * time * 0.7 - spot.x, m.body.z + m.body.vz
      * time * 0.7 - spot.z)));
    return { open, spot };
  }

  function quarterback(man) {
    const time = now() - game.snapped, { pass } = game, rushed = pass.rushed(man);
    man.athlete.stance = 'hips';
    if (time < 0.5 || busy(man)) return;
    if (game.play.run) {
      const back = game.attack[2];
      steer(man, 0, 0, 0);
      if (!man.handing && gapTo(man, back.body) < 2.4) return pass.handOff(man);
      if (time < 1.2) return;
    }
    if (now() > man.thinkAt) {
      man.thinkAt = now() + 0.14;
      const [best] = game.attack.slice(1).map((to) => {
        const lob = gapTo(man, to.body) > 16, { open, spot } = room(man.body, to, lob);
        return { to, lob, open, worth: open + (game.spot - spot.z) * 0.055 + rng.range(-0.8, 0.8) * (1.4 - wits(man)) };
      }).sort((a, b) => b.worth - a.worth);
      const need = 4.9 - time * 0.85 - rushed * 1.1;
      if (time > 0.95 && best.open > max(0.7, need)) return pass.throwTo(man, best.to, best.lob);
      if (rushed > 0.75 && time > 2 && rng.next() < 0.25) return pass.throwAway(man);
      const lane = min(...foes(man).map((m) => (m.body.z < man.body.z ? Math.abs(m.body.x - man.body.x) : 9)));
      if (time > 2.4 && lane > 4 && rng.next() < 0.05 + 0.2 * man.skill.quick) man.plan = 'scramble';
    }
    if (man.plan === 'scramble') return carry(man);
    // Drop back, then slide away from whoever is coming.
    const [near] = foes(man).sort((a, b) => gapTo(man, a.body) - gapTo(man, b.body));
    man.face = Math.PI;
    if (time < 1.15) return steer(man, 0, 1, 3);
    if (near && gapTo(man, near.body) < 4.2) {
      const x = man.body.x - near.body.x || 1;
      steer(man, x / Math.abs(x) + (game.center - man.body.x) * 0.06, 0.25, man.top * 0.8);
    } else steer(man, 0, 0, 0);
  }

  /** Looks at every way he could go and takes the one with the most grass in it. */
  function carry(man) {
    const way = man.team === game.offence ? Math.PI : 0, { x, z } = man.body, others = foes(man);
    man.athlete.stance = 'stand';
    if (busy(man)) return;
    if (now() > man.thinkAt || man.heading === undefined) {
      man.thinkAt = now() + 0.12;
      let most = -Infinity;
      for (let i = -5; i <= 5; i++) {
        const turn = way + i * 0.27, dx = sin(turn), dz = cos(turn);
        let worth = cos(i * 0.27) * 5 - Math.abs(wrapAngle(turn - (man.heading ?? way))) * 0.7;
        for (const foe of others) {
          const fx = foe.body.x + foe.body.vx * 0.3 - x, fz = foe.body.z + foe.body.vz * 0.3 - z;
          const along = fx * dx + fz * dz, off = Math.abs(fx * dz - fz * dx);
          if (along > -0.5 && along < 9) worth -= max(0, 3.4 - off) * (1.5 - along / 9);
        }
        for (const mate of men) {
          if (mate.team !== man.team || mate === man) continue;
          const fx = mate.body.x - x, fz = mate.body.z - z, along = fx * dx + fz * dz;
          if (along > 1 && along < 7 && Math.abs(fx * dz - fz * dx) < 1.6) worth += 0.8;
        }
        const edge = grid.half - Math.abs(x + dx * 5);
        if (edge < 1.5) worth -= (1.5 - edge) * 1.6;
        if (worth > most) [most, man.heading] = [worth, turn];
      }
    }
    steer(man, sin(man.heading), cos(man.heading), man.top * 0.97);
    man.face = man.heading;
    const [near] = others.sort((a, b) => gapTo(man, a.body) - gapTo(man, b.body)), { contact } = game;
    if (!near || gapTo(man, near.body) > 2.3) return;
    const fx = near.body.x - x, fz = near.body.z - z, front = fx * sin(man.f.yaw) + fz * cos(man.f.yaw);
    if (front < 0.4 || rng.next() > 0.028 + 0.05 * wits(man)) return;
    const side = fx * cos(man.f.yaw) - fz * sin(man.f.yaw) > 0 ? -1 : 1, { bulk, quick } = man.skill, roll = rng.next();
    if (roll < 0.3 * bulk + 0.08) contact.truck(man);
    else if (roll < 0.3 * bulk + 0.24) contact.stiffArm(man);
    else if (roll > 0.9 - 0.2 * quick && near.athlete.move === 'diveTackle') contact.hurdle(man);
    else contact.evade(man, rng.next() < 0.35 ? -1 : 0, rng.next() < 0.2 ? 0 : side);
  }

  function cover(man) {
    const { aim } = game, own = game.attack[man.slot], b = man.body, { holder } = ball;
    man.athlete.stance = 'guard';
    if (busy(man)) return;
    if (aim && !aim.away) {
      // The nearest two go to where it is coming down once they have seen it leave.
      const late = 0.4 - 0.2 * wits(man), gap = hypot(aim.x - b.x, aim.z - b.z);
      if (now() - aim.thrown > late && (aim.to === own || gap < 9)) {
        runTo(man, aim, man.top * (0.9 + 0.1 * wits(man)));
        return (man.face = gap > 1.5 ? yawOf(man.wishX, man.wishZ) : yawOf(ball.x - b.x, ball.z - b.z));
      }
    }
    if (holder && holder.team !== man.team && (game.gone || holder !== game.attack[0])) {
      // It takes a moment to see that it is a run.
      if (game.play.run && now() - game.handed < 0.55 - 0.25 * wits(man)) return steer(man, 0, -1, 1);
      return chase(man, holder);
    }
    if (man.slot === 0) {
      // Against a person he counts first, longer when the game is easy, and the center gets a piece of him.
      const [qb, center] = game.attack, count = sport.human(game.offence) ? 1.9 - sport.skill : 0.35;
      const wait = now() - game.snapped < count;
      if (!man.chipped && !game.play.run && gapTo(man, center.body) < 1.3) {
        man.chipped = true;
        man.slowUntil = now() + 0.35;
      }
      if (wait || (game.play.run && !game.gone && gapTo(man, qb.body) > 6)) return steer(man, 0, 1, wait ? 0 : 2.5);
      return chase(man, qb);
    }
    // Between his man and the goal, closer the longer he has been at it.
    const cushion = max(0.7, 3.4 - (now() - game.snapped) * 0.7 * wits(man)), lag = 0.22 * wits(man);
    const spot = { x: own.body.x + own.body.vx * lag, z: own.body.z + own.body.vz * lag - cushion };
    if (runTo(man, spot, man.top * (0.88 + 0.1 * wits(man))) > 2 || speedOf(man) > 4.5) {
      man.face = yawOf(man.wishX, man.wishZ);
    } else lookAt(man, own.body);
  }

  function chase(man, run) {
    const b = man.body, r = run.body, far = gapTo(man, r), time = min(1.1, far / (man.top + 1));
    steer(man, r.x + r.vx * time - b.x, r.z + r.vz * time - b.z, man.top * (0.93 + 0.08 * wits(man)));
    man.face = yawOf(man.wishX, man.wishZ);
    if (far < 1.5 || (far < 2.7 && rng.next() < 0.06)) {
      if (now() < (man.missed ?? 0)) return;
      man.missed = now() + 1;
      if (far < 1.4 && rng.next() < 0.1) game.contact.strip(man);
      else game.contact.tackle(man, rng.next() < 0.2 + 0.4 * man.skill.bulk);
    }
  }

  /** A team mate has it: get between him and the nearest trouble. */
  function escort(man, run) {
    man.athlete.stance = 'stand';
    if (busy(man)) return;
    const [foe] = foes(man).sort((a, b) => gapTo(run, a.body) - gapTo(run, b.body) + (gapTo(man, a.body)
      - gapTo(man, b.body)) * 0.6);
    if (!foe) return steer(man, 0, 0, 0);
    const spot = { x: foe.body.x * 0.75 + run.body.x * 0.25, z: foe.body.z * 0.75 + run.body.z * 0.25 };
    steer(man, spot.x - man.body.x, spot.z - man.body.z, man.top);
    man.face = yawOf(man.wishX, man.wishZ);
    if (gapTo(man, foe.body) < 1.25 && now() > (man.blockAt ?? 0)) {
      man.blockAt = now() + 1.6;
      game.contact.block(man, foe);
    }
  }

  const think = (man) => {
    const { aim } = game, { holder } = ball, own = man.team === game.offence;
    if (game.loose) {
      if (!busy(man)) runTo(man, ball);
      return (man.face = yawOf(ball.x - man.body.x, ball.z - man.body.z));
    }
    if (holder === man) return man === game.attack[0] && !game.gone ? quarterback(man) : carry(man);
    if (holder && game.gone && holder.team === man.team) return escort(man, holder);
    if (holder && holder.team !== man.team && own) return chase(man, holder);
    if (!own) return cover(man);
    man.athlete.stance = 'stand';
    if (busy(man) && !man.athlete.free) return undefined;
    if (man.slot === 0) {
      steer(man, 0, 0, 0);
      return lookAt(man, ball);
    }
    if (aim?.to === man) {
      if (runTo(man, aim) > 0.6) man.face = yawOf(man.wishX, man.wishZ);
      else lookAt(man, ball);
      return undefined;
    }
    if (game.play.run) {
      if (man.slot === 1) return escort(man, game.attack[2]);
      const [qb] = game.attack, near = gapTo(man, qb.body);
      if (now() - game.snapped < 0.3 || (near < 1.2 && !qb.handing)) return steer(man, 0, 0, 0);
      return void runTo(man, { x: qb.body.x + (man.body.x > qb.body.x ? 0.8 : -0.8), z: qb.body.z - 0.2 }, 4);
    }
    if (now() - game.snapped < 0.2) return steer(man, 0, 0, 0);
    if (man.leg >= man.route.length && rng.next() < 0.004) gesture(man, 'callForBall', now());
    return game.follow(man);
  };

  /** Which play to run, from the down, the distance and how close the posts are. */
  think.call = () => {
    const togo = (game.spot - game.gain) / grid.yard, left = grid.toGoal(game.spot);
    if (game.number === 4 && togo > 2 && left + 17 < 46) return KICK;
    const short = togo < 4, roll = rng.next();
    if (roll < (short ? 0.4 : 0.22)) return PLAYS[rng.next() < 0.55 ? 6 : 7];
    if (roll < (short ? 0.7 : 0.5)) return PLAYS[rng.pick([0, 1, 4, 5])];
    return PLAYS[left < 18 ? rng.pick([0, 3, 4, 5]) : rng.pick([0, 1, 2, 3, 4, 5])];
  };
  return think;
}
