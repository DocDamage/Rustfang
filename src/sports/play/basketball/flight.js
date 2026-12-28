// The ball between hands: off the floor, the iron and the glass, and who gets to it.
import { clamp01 } from '../../../core/maths.js';
import { distanceTo, home, landing, tickBall } from '../ball.js';
import { busy, doing, gapTo, nearest, stop } from '../men.js';
import { HOOP as rim } from './court.js';

const STEPS = 4, CLOCK = 14;

/** `rules` are the ones in game.js that a ball in the air can set off. */
export function createFlight(world, sport, game, { catchIt, basket, turnover, phase, over }) {
  const { men } = sport, { rng } = world, { ball, court } = game;

  function fly(dt) {
    if (ball.to) home(ball, ball.to.body, 1.3, world.time);
    for (let i = 0; i < STEPS && !ball.holder; i++) {
      const before = ball.y;
      const floor = sport.frame.floor(ball.x, ball.z);
      if (tickBall(ball, dt / STEPS, { floor }) && ball.free > 0.2) {
        sport.sound('bounce', ball, clamp01(ball.vy / 5));
      }
      const hit = court.hit(ball, before);
      if (!hit) continue;
      if (hit === 'in') {
        game.net = world.time;
        if (game.shot) basket();
      } else {
        sport.sound('rim', rim, 0.7);
        if (game.shot && !game.shot.touched) {
          game.shot.touched = game.rebounded = true;
          game.shot.from = landing(ball, 2.2);
        }
      }
    }
    // A missed shot nobody can still foul on becomes anybody's ball.
    if (game.phase === 'foul' && game.shot?.sent && (ball.bounces > 0 || game.shot.touched)) {
      phase('live');
      game.clock = CLOCK;
    }
    if (over() || game.phase === 'dead') return;
    if (court.outside(ball, 0.3) && ball.y < 0.5 && game.phase === 'live') {
      return turnover(ball.last ? 1 - ball.last.team : 1 - game.offence, 'OUT OF BOUNDS');
    }
    if (ball.to) return arrive();
    const { shot } = game;
    if (shot && !shot.touched && ball.y > 1.6 && ball.free < 3) return; // nobody touches a shot on its way
    const got = nearest(men, ball, (man) => (man !== ball.last || ball.free > 0.45)
      && (!man.down || doing(man, 'diveLooseBall'))
      && (!busy(man) || doing(man, 'rebound', 'diveLooseBall', 'contest', 'block'))
      && ball.y < (doing(man, 'rebound') ? man.reach + man.lift : man.height * 0.95));
    if (got && gapTo(got, ball) < 0.62 + (doing(got, 'rebound') ? 0.2 : 0)) catchIt(got);
  }

  function arrive() {
    const { to, tried } = ball;
    for (const foe of men) {
      if (foe.team === to.team || foe.down || tried.has(foe)) continue;
      if (Math.min(gapTo(foe, ball), 9) > 0.8 || ball.y > foe.reach + 0.1) continue;
      tried.add(foe);
      const pad = sport.padOf(foe), keen = pad ? (pad.held.assist || pad.held.act ? 0.75 : 0.2)
        : (0.04 + 0.17 * foe.skill.hands) * sport.skill;
      if (rng.next() > keen) continue;
      ball.to = null;
      sport.say('PICKED OFF', 'hot');
      stop(foe);
      return catchIt(foe);
    }
    if (world.time < ball.arrive - 0.02) return;
    if (distanceTo(ball, to.body, ball.y) < 1.2 && !to.down) {
      if (busy(to)) stop(to);
      catchIt(to);
    } else ball.to = null;
  }
  return fly;
}
