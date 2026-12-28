// How the others play: spacing, cutting, driving and shooting with the ball; staying in front, helping and rebounding
// without it. Everybody guards the man in the same place in the other line-up.
import { yawOf } from '../../../core/maths.js';
import { landing } from '../ball.js';
import { fidget, HOOPS } from '../feelings.js';
import { busy, doing, gapTo, gesture, lookAt, play, runTo, speedOf, steer } from '../men.js';
import { fromRim, HOOP as rim } from './court.js';

export function createMinds(world, sport, game) {
  const { men } = sport, { rng } = world, { ball, court } = game;
  const foes = (man) => men.filter((m) => m.team !== man.team), mates = (man) => men.filter((m) => m.team === man.team
    && m !== man);
  const room = (man) => Math.min(...foes(man).filter((m) => !m.down).map((m) => gapTo(m, man.body)), 9);
  const pairOf = (man) => men[man.index ^ 1];
  // How a side plays is up to its difficulty, but a person's own team mates always play well.
  const wits = (man) => (sport.human(man.team) ? 0.9 : sport.skill);

  /** Points a man could expect from shooting where he is. */
  const worth = (man) => game.moves.odds(man, fromRim(man.body) < 2.4 ? 'finish' : '')
    * (court.beyond(man.body) ? 2 : 1);

  function withBall(man) {
    const { moves } = game, now = world.time, far = fromRim(man.body);
    man.athlete.stance = 'dribble';
    if (busy(man)) return;
    if (!game.clear) {
      const out = Math.hypot(man.body.x, man.body.z - rim.z) || 1;
      const past = court.arc + 0.9, wide = court.half - 0.7;
      runTo(man, { x: Math.max(-wide, Math.min(wide, (man.body.x / out) * past)),
        z: rim.z + Math.max(1.6, ((man.body.z - rim.z) / out) * past) });
      man.face = yawOf(man.wishX, man.wishZ);
      return;
    }
    if (now > man.thinkAt) {
      man.thinkAt = now + rng.range(0.28, 0.6);
      const late = game.clock < 4, need = late ? 0.25 : game.clock > 10 ? 0.98 : 0.8;
      const mine = worth(man) + rng.range(-0.12, 0.12), open = mates(man).filter((m) => !m.down)
        .map((m) => [m, worth(m) + Math.min(0.35, room(m) * 0.09) + rng.range(-0.15, 0.15)])
        .sort((a, b) => b[1] - a[1])[0];
      if (mine > need || game.clock < 1.6) return moves.shoot(man, { fade: room(man) < 1.2 && rng.next() < 0.4 });
      if (open && open[1] > Math.max(mine + 0.2, 0.75) && rng.next() < 0.55 * wits(man)) {
        return moves.pass(man, open[0], fromRim(open[0].body) < 2.5 && rng.next() < 0.4);
      }
      if (room(man) < 1.7 && rng.next() < 0.34) return moves.dribble(man, rng.range(-0.6, 1), rng.range(-1, 1));
      const lane = !moves.walled(man);
      man.plan = lane || rng.next() < 0.3 + man.skill.quick * 0.3 ? 'drive' : rng.next() < 0.5 ? 'swing' : 'hold';
      man.way = rng.next() < 0.5 ? -1 : 1;
    }
    if (man.plan === 'drive') {
      // Past the shoulder of whoever is in the way, then straight at the rim.
      const guard = pairOf(man), blocked = gapTo(guard, man.body) < 1.6 && moves.walled(man);
      const x = rim.x - man.body.x, z = rim.z - man.body.z;
      steer(man, x - (blocked ? z * 0.8 * man.way : 0), z + (blocked ? x * 0.8 * man.way : 0), man.top * 0.94);
      man.face = yawOf(man.wishX, man.wishZ);
      if (far < 3.4 && speedOf(man) > 2) moves.shoot(man);
    } else if (man.plan === 'swing') {
      steer(man, (-(man.body.z - rim.z) * man.way) / far, (man.body.x * man.way) / far, man.top * 0.5);
      if (Math.abs(man.body.x) > court.half - 1.1 || man.body.z > 4.6) man.way *= -1;
      lookAt(man, rim);
    } else {
      steer(man, 0, 0, 0);
      lookAt(man, rim);
    }
  }

  function spaced(man) {
    const now = world.time, { holder } = ball;
    man.athlete.stance = 'ready';
    if (busy(man)) return;
    if (man.plan === 'screen' && man.target && now < man.thinkAt) {
      const at = man.target.body, spot = { x: at.x + (at.x > 0 ? -0.75 : 0.75), z: at.z - 0.15 };
      if (runTo(man, spot) < 0.45 && !doing(man, 'setScreen')) {
        man.firm = true;
        lookAt(man, at);
        play(man, 'setScreen', now);
      } else man.face = yawOf(man.wishX, man.wishZ);
      return;
    }
    man.firm = false;
    if (now > man.thinkAt || !man.spot) {
      man.thinkAt = now + rng.range(1.6, 3.4);
      const taken = (s) => mates(man).some((m) => Math.hypot(m.body.x - s.x, m.body.z - s.z) < 2.6
        || (m.spot && Math.hypot(m.spot.x - s.x, m.spot.z - s.z) < 1));
      const free = court.spots.filter((s) => !taken(s) && Math.hypot(s.x - ball.x, s.z - ball.z) > 2.6);
      const cut = rng.next() < 0.22 + 0.2 * man.skill.quick;
      man.plan = cut ? 'cut' : '';
      man.spot = cut ? { x: rim.x + rng.range(-1.2, 1.2), z: rim.z + 1.3 } : rng.pick(free.length ? free : court.spots);
      if (cut) man.thinkAt = now + 1.5;
      if (room(man) > 2.8 && holder && rng.next() < 0.4) gesture(man, 'callForBall', now);
    }
    if (runTo(man, man.spot, man.plan === 'cut' ? man.top : man.top * 0.6) < 0.5) lookAt(man, ball);
    else man.face = man.plan === 'cut' || speedOf(man) > 3.4 ? yawOf(man.wishX, man.wishZ) : yawOf(ball.x
      - man.body.x, ball.z - man.body.z);
  }

  function guard(man) {
    const now = world.time, { moves, shot } = game, { holder } = ball, own = pairOf(man), at = own.body;
    man.athlete.stance = 'guard';
    if (busy(man)) return;
    const onBall = holder === own, x = rim.x - at.x, z = rim.z - at.z, far = Math.hypot(x, z) || 1;
    // Close on the ball, looser the further his man is from it, and across to the lane when it is being driven.
    let gap = onBall ? (far > 7.6 ? 2 : 1.05) : 1.2 + Math.min(1.8, gapTo(own, ball) * 0.22);
    let spot = { x: at.x + (x / far) * gap, z: at.z + (z / far) * gap };
    if (!onBall && holder && holder.team !== man.team && fromRim(holder.body) < 4 && moves.walled(holder) === false) {
      const closest = foes(holder).filter((m) => !m.down).sort((a, b) => fromRim(a.body) - fromRim(b.body))[0];
      if (closest === man) spot = { x: (holder.body.x + rim.x) / 2, z: (holder.body.z + rim.z) / 2 };
    }
    gap = runTo(man, spot, man.top * (0.72 + 0.2 * wits(man)) * (onBall ? 0.96 : 0.9));
    if (gap > 2.4) man.face = yawOf(man.wishX, man.wishZ);
    else lookAt(man, onBall ? at : ball);
    if (man.pace < 0.4) fidget(man, HOOPS.guard, rng, 0.012, now);
    if (shot && !shot.sent && shot.by.team !== man.team && gapTo(man, shot.by.body) < 2) {
      const wait = shot.by.clip ? shot.by.clip.release - shot.by.clock : 1;
      if (wait < 0.46 && man.judged !== shot) {
        man.judged = shot;
        if (rng.next() < 0.35 + 0.5 * wits(man)) moves.jump(man);
      }
    } else if (onBall && gapTo(man, at) < 1.35 && rng.next() < 0.0055 * wits(man) * (0.5 + man.skill.hands)) {
      moves.steal(man);
    } else if (onBall && doing(own, 'pumpFake') && man.judged !== own.athlete.at) {
      man.judged = own.athlete.at;
      if (rng.next() < 0.45) moves.jump(man);
    }
  }

  /** The ball is loose or coming off the rim. */
  function chase(man) {
    const drop = game.shot && !game.shot.touched ? { x: rim.x, z: rim.z + 1.2, time: 1 } : landing(ball, 1.9);
    const order = [...men].filter((m) => !m.down).sort((a, b) => gapTo(a, drop) - gapTo(b, drop));
    man.athlete.stance = 'ready';
    if (busy(man)) return;
    const first = order.findIndex((m) => m === man), inside = fromRim(man.body) < 5;
    if (first < 3 || inside) runTo(man, { x: drop.x + (man.team ? 0.25 : -0.25), z: drop.z });
    else runTo(man, man.spot ?? court.spots[man.slot], man.top * 0.6);
    lookAt(man, ball);
    const near = gapTo(man, ball);
    if (game.shot?.touched && ball.vy < 1 && ball.y > man.height && near < 1.5 && drop.time < 0.5) {
      if (rng.next() < 0.12 * wits(man)) game.moves.jump(man);
    } else if (!game.shot && ball.y < 0.6 && near < 2.2 && near > 1.1 && rng.next() < 0.012) {
      play(man, 'diveLooseBall', world.time);
    }
  }

  return (man) => {
    if (ball.holder === man) return withBall(man);
    if (ball.to === man) {
      man.athlete.stance = 'ready';
      if (!busy(man)) steer(man, man.body.vx, man.body.vz, speedOf(man) * 0.7);
      return lookAt(man, ball);
    }
    if (!ball.holder && !ball.to && (!game.shot || game.shot.sent)) return chase(man);
    return man.team === game.offence ? spaced(man) : guard(man);
  };
}
