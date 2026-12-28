// A person's buttons on the basketball court.
import { yawOf } from '../../../core/maths.js';
import { heldFor } from '../buttons.js';
import { aheadOf, busy, gapTo, gesture, lookAt, play, steer, stop } from '../men.js';
import { HOOP as rim } from './court.js';

/** The mate the stick points at, or the one with the most room when it points nowhere. */
function target(sport, man, pad) {
  let best = null, most = -Infinity;
  for (const mate of sport.men) {
    if (mate === man || mate.team !== man.team || mate.down) continue;
    const x = mate.body.x - man.body.x, z = mate.body.z - man.body.z, far = Math.hypot(x, z) || 1;
    const room = Math.min(...sport.men.filter((m) => m.team !== man.team).map((m) => gapTo(m, mate.body)));
    const score = pad.push > 0.3 ? (x * pad.x + z * pad.z) / far : room;
    if (score > most) [best, most] = [mate, score];
  }
  return best;
}

export function byHand(world, sport, game, man, pad) {
  const { moves, ball } = game, now = world.time, { athlete: a } = man, mine = ball.holder === man;
  const attack = man.team === game.offence;
  a.stance = mine ? 'dribble' : attack ? 'ready' : 'guard';
  man.firm = false;
  // The shot is let go, or it is held too long.
  if (game.meter?.man === man) {
    if (pad.up.act || (!pad.held.act && man.clock > 0.05)) moves.timing(man);
    else if (man.clock > game.meter.ideal + 0.04) moves.timing(man, true);
  }
  if (busy(man)) return;
  const pace = pad.run ? man.top : man.top * (mine ? 0.62 : 0.68);
  steer(man, pad.x, pad.z, pace * Math.min(1, pad.push));
  if (pad.push > 0.15) man.face = yawOf(pad.x, pad.z);
  if (pad.down.show) gesture(man, mine ? 'spinBallFinger' : 'hypeCrowd', now);
  if (mine) {
    man.posting = pad.held.guard;
    if (pad.push < 0.15) lookAt(man, rim);
    if (man.posting) {
      // Back to the basket: slow, strong and hard to move.
      man.firm = true;
      steer(man, pad.x, pad.z, 1.5 * pad.push);
      man.face = yawOf(man.body.x - rim.x, man.body.z - rim.z);
      if (!busy(man) && a.move !== 'postUp') play(man, 'postUp', now, { free: true });
    } else if (a.move === 'postUp') stop(man);
    if (pad.down.act) moves.shoot(man, { fade: pad.held.guard || pad.push > 0.4 && aheadOf(man, rim).ahead < 0 });
    else if (pad.down.assist) moves.pass(man, target(sport, man, pad), pad.held.guard);
    else if (pad.down.flair) {
      const spot = aheadOf(man, { x: man.body.x + pad.x, z: man.body.z + pad.z });
      moves.dribble(man, spot.ahead, spot.left);
    } else if (pad.down.leap) play(man, 'pumpFake', now);
    else if (pad.down.extra) {
      const mate = target(sport, man, { push: 0 });
      if (mate) moves.screen(mate);
    }
    return;
  }
  man.posting = false;
  if (attack) {
    if (pad.push < 0.15) lookAt(man, ball);
    if (pad.down.extra) moves.screen(man);
    if (pad.down.assist && ball.holder?.team === man.team) {
      gesture(man, 'callForBall', now);
      moves.pass(ball.holder, man);
    }
    if (pad.down.act || pad.down.leap) moves.jump(man);
    return;
  }
  if (pad.held.guard) {
    // Squared up to the ball, sliding instead of running.
    lookAt(man, ball);
    steer(man, pad.x, pad.z, man.top * 0.66 * pad.push);
  } else if (pad.push < 0.15) lookAt(man, ball);
  if (pad.down.act || pad.down.leap) moves.jump(man);
  else if (pad.down.assist) moves.steal(man);
  else if (pad.down.extra) moves.charge(man);
  else if (pad.down.flair && heldFor(pad, 'guard', now) === 0) {
    const next = sport.men.filter((m) => m.team === man.team && m !== man && !m.down)
      .sort((p, q) => gapTo(p, ball) - gapTo(q, ball))[0];
    if (next) sport.control(next);
  }
}
