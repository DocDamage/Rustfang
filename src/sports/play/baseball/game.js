// Three on three baseball: three innings, three outs a side and a count that starts at one and one. The side at bat
// lends a catcher, and when the next batter is still out on the bases somebody nobody can see runs for him.
import { clamp, wrapAngle, yawOf } from '../../../core/maths.js';
import { carryBall, createBall, give } from '../ball.js';
import { afterwards, DIAMOND, feel, fidget, moody } from '../feelings.js';
import { busy, crossed, doing, gapTo, gesture, lookAt, play, runTo, steer, stop } from '../men.js';
import { createDiamond } from './diamond.js';
import { createFielding } from './fielding.js';
import { byHand, ordersOf } from './hands.js';
import { createPitching, PITCHES, ZONE } from './pitching.js';
import { createPlays } from './plays.js';
import { createRunning } from './running.js';
import { createShow, INNINGS } from './show.js';

const MERCY = 10; // runs ahead after a whole inning that end it early

export function createBaseball(world, sport) {
  const { men } = sport, { rng } = world, ball = createBall('baseball'), diamond = createDiamond(sport.field);
  const game = { ball, diamond, phase: 'set', since: world.time, offence: 0, inning: 1, turns: 0, outs: 0, balls: 1,
    strikes: 1, order: [0, 0], runners: [], ghosts: [], covers: {}, tired: [0, 0], pending: [], attack: [], defence: [],
    pitch: null, hit: null, meter: null, chaser: null, want: null, kind: 0, aim: { x: 0, y: ZONE.mid },
    carry: 1.03 * (diamond.center / 118) ** 0.58 };
  const now = () => world.time, age = () => world.time - game.since, team = (n) => men.filter((m) => m.team === n);
  const field = game.field = createFielding(world, sport, game), { bases } = diamond;
  const running = game.running = createRunning(world, sport, game);
  const duel = game.duel = createPitching(world, sport, game);
  const box = (man) => ({ x: man.lefty ? 0.98 : -0.98, z: 0.32 });

  const phase = game.enter = (name) => {
    game.phase = name;
    game.since = world.time;
  };

  /** One side goes in to bat and the other takes the field. */
  function sides(side) {
    Object.assign(game, { offence: side, outs: 0, runners: [], ghosts: [], attack: team(side),
      defence: team(1 - side) });
    const turn = (game.inning - 1) % 3, rest = game.defence.filter((m) => m.slot !== turn);
    rest.sort((a, b) => a.skill.quick - b.skill.quick);
    game.pitcher = game.defence[turn];
    [game.infield, game.outfield] = rest;
    nextBatter();
    comeOut();
  }
  function nextBatter() {
    const due = game.attack[game.order[game.offence]++ % 3], on = running.on(due);
    if (on) {
      game.ghosts.push(on.at);
      game.runners = game.runners.filter((r) => r !== on);
    }
    Object.assign(game, { batter: due, balls: 1, strikes: 1 });
    settle();
  }
  /** Everybody to their places, with the ball on its way back to the mound. */
  function settle() {
    Object.assign(game, { pitch: null, hit: null, meter: null, chaser: null, want: null, covers: {}, taking: null,
      gone: false, pending: [], hold: rng.range(0.6, 1.8), aim: { x: 0, y: ZONE.mid } });
    for (const man of men) Object.assign(man, { throwing: null, missed: 0, held: 0 });
    for (const r of game.runners) Object.assign(r, { to: r.at, back: false, gained: 0, start: r.at });
    field.clear();
    ball.hidden = false;
    ball.to = null;
    sport.control(sport.human(game.offence) ? game.batter : game.pitcher);
    if (sport.second) {
      sport.control(game.batter);
      sport.control(game.pitcher);
    }
    phase('set');
  }
  const placeOf = (man) => {
    if (man === game.pitcher) return diamond.mound;
    if (man === game.infield) return { x: -0.16 * diamond.base, z: -1.3 * diamond.base };
    if (man === game.outfield) return { x: 0, z: -0.6 * diamond.center };
    if (man === game.batter) return box(man);
    const on = running.on(man);
    if (on) return bases[on.at];
    return man === game.catcher ? diamond.catcher : { x: -5.5, z: 1.5 };
  };
  /** When the sides change, everybody is nearly there by the time the picture comes back. */
  function comeOut() {
    pickCatcher();
    for (const man of men) {
      stop(man);
      const spot = placeOf(man);
      Object.assign(man.body, { x: spot.x + rng.range(-1, 1), z: spot.z + 2.5, y: 0, vx: 0, vz: 0 });
      man.f.yaw = man.face = Math.PI;
      Object.assign(man.f.prev, { x: man.body.x, z: man.body.z, yaw: Math.PI });
    }
    give(ball, game.pitcher);
    game.cut = true;
  }
  function pickCatcher() {
    const free = game.attack.filter((m) => m !== game.batter && !running.on(m));
    game.catcher = free.includes(game.catcher) ? game.catcher : free[0] ?? null;
  }

  /** The end of a play. `then` runs once everybody has had their moment. */
  const dead = game.dead = (wait, then) => {
    if (game.phase === 'dead') return;
    phase('dead');
    Object.assign(game, { wait, then, meter: null, taking: null });
    if (ball.to && ball.bag === undefined) ball.to = null;
  };
  game.party = (side, glad = DIAMOND.glad) => {
    team(side).forEach((m) => { m.party ||= rng.pick(glad); });
    team(1 - side).forEach((m) => { m.party ||= rng.pick(DIAMOND.sorry); });
  };
  function finish() {
    const [a, b] = [sport.score(0), sport.score(1)];
    sport.finish(a > b ? 0 : 1);
    phase('dead');
    game.wait = 99;
  }
  /** What comes after a play: the next batter, the other side or the end. */
  game.goOn = () => {
    const mine = sport.score(game.offence), theirs = sport.score(1 - game.offence), second = game.turns % 2 === 1;
    const late = game.inning >= INNINGS;
    if (late && second && mine > theirs) return finish();
    if (game.outs < 3) return nextBatter();
    if (late && mine !== theirs && (second || mine < theirs)) return finish();
    if (second && Math.abs(mine - theirs) >= MERCY) return finish();
    game.turns++;
    game.inning = 1 + (game.turns >> 1);
    sport.say(game.turns % 2 ? 'CHANGE SIDES' : `INNING ${game.inning}`, '', 1.6);
    return sides(1 - game.offence);
  };
  const plays = createPlays(world, sport, game);
  game.over = plays.over;
  game.keepGoing = settle;

  function gather(man, pace) {
    man.athlete.stance = 'stand';
    if (moody(man, now())) return steer(man, 0, 0, 0) ?? 9;
    if (game.phase === 'dead') {
      if (man.party && age() > 0.35) {
        feel(man, man.party, now());
        man.party = '';
      } else if (!man.party) afterwards(man, sport, DIAMOND, rng, now());
      return steer(man, 0, 0, 0) ?? 9;
    }
    man.party = '';
    const spot = placeOf(man), far = runTo(man, spot, man.top * pace);
    if (far > 0.5) man.face = yawOf(man.wishX, man.wishZ);
    else if (game.attack.includes(man) && !running.on(man)) man.face = Math.PI;
    else lookAt(man, spot === diamond.mound ? bases[0] : ball.holder === man ? bases[0] : diamond.mound);
    if (man === game.pitcher) man.face = far > 0.5 ? man.face : 0;
    return far;
  }
  /** Waiting for the pitch, each in his own way. */
  function wait(man) {
    const a = man.athlete;
    if (man === game.batter) {
      a.stance = 'bat';
      if (!busy(man) && !doing(man, 'signature:stance')) gesture(man, 'signature:stance', now(), { face: Math.PI });
      return;
    }
    if (man === game.catcher) a.stance = 'crouch';
    else if (man === game.pitcher) {
      a.stance = 'set';
      if (ball.holder === man && !doing(man, 'signStare')) gesture(man, 'signStare', now());
    } else if (running.on(man)) {
      if (!doing(man, 'leadOff')) gesture(man, 'leadOff', now());
    } else if (game.defence.includes(man)) {
      a.stance = 'field';
      fidget(man, DIAMOND.field, rng, 0.003, now());
    } else if (!man.athlete.move && rng.next() < 0.004) gesture(man, 'practiceSwing', now());
  }

  function set() {
    pickCatcher();
    let ready = true;
    for (const man of men) {
      const far = gather(man, age() > 1.2 ? 1 : 0.85);
      const key = man === game.pitcher || man === game.batter || running.on(man);
      if (far < 0.45) wait(man);
      else if (key) ready = false;
      if (man === game.batter && far < 0.45 && game.fresh && !busy(man)) play(man, 'tapPlate', now(), { rate: 1.5 });
      if (man === game.batter && far < 0.45) game.fresh = false;
    }
    const { pitcher, catcher } = game;
    if (ball.holder !== pitcher) {
      ready = false;
      if (!ball.to && !duel.back(catcher, pitcher) && age() > 1) give(ball, pitcher);
      if (!ball.to && ball.holder !== pitcher && age() > 3.5) give(ball, pitcher);
    } else if (!busy(pitcher) && rng.next() < 0.003) play(pitcher, rng.pick(DIAMOND.mound), now(), { rate: 1.3 });
    if ((ready || (age() > 6 && ball.holder === pitcher)) && !busy(pitcher)) phase('ready');
  }
  function ready() {
    for (const man of men) if (gather(man, 0.9) < 0.6) wait(man);
    const { pitcher } = game;
    if (sport.padOf(pitcher) || age() < game.hold) return;
    // Mostly at the edges of the zone, and further out when he is ahead.
    const kind = PITCHES[rng.next() < 0.42 ? 0 : 1 + Math.floor(rng.next() * 4)], ahead = game.strikes - game.balls;
    const wide = rng.next() < 0.26 + 0.09 * ahead ? 1.5 : 0.85, up = rng.next() < 0.5 ? -1 : 1;
    game.throwPitch(kind, { x: ZONE.half * wide * (rng.next() < 0.5 ? -1 : 1) * rng.range(0.3, 1),
      y: ZONE.mid + up * (ZONE.high - ZONE.low) * 0.42 * rng.range(0.2, wide) });
  }
  game.throwPitch = (kind, aim) => {
    duel.wind(game.pitcher, kind, aim);
    game.tired[game.pitcher.team] = Math.min(2.5, game.tired[game.pitcher.team] + 0.02);
    phase('pitch');
  };
  function pitching() {
    const { pitcher, pitch, batter } = game;
    for (const man of men) {
      steer(man, 0, 0, 0);
      if (man !== pitcher && man !== batter) wait(man);
    }
    if (!pitch.sent && crossed(pitcher, pitch.release)) duel.send(pitcher);
    if (!sport.padOf(batter)) duel.watch(batter);
  }

  game.before = (dt, held) => {
    if (held || (world.bout.phase !== 'fight' && game.phase !== 'dead')) {
      for (const man of men) {
        steer(man, 0, 0, 0);
        if (held) fidget(man, DIAMOND.field, rng, 0.012, now());
      }
      if (held) game.since = world.time;
      return;
    }
    if (game.phase === 'dead') {
      plays.rest();
      for (const man of men) if (!man.jog) gather(man, 0.5);
      if (age() > game.wait) game.then?.();
      return;
    }
    for (const man of men) {
      const pad = sport.padOf(man);
      if (pad) byHand(world, sport, game, man, pad);
    }
    if (game.phase === 'set') set();
    else if (game.phase === 'ready') ready();
    else if (game.phase === 'pitch') pitching();
    else plays.live(ordersOf(sport, game));
  };

  game.after = (dt) => {
    const sending = game.phase === 'pitch' && game.pitch.sent && !ball.holder;
    for (const man of men) {
      field.tick(man);
      if (game.phase === 'live' || game.phase === 'dead') diamond.contain(man.body);
      const a = man.athlete, b = man.body, bats = man === game.batter && /set|ready|pitch/.test(game.phase);
      const eye = ball.holder === man ? bases[0] : ball;
      a.look = clamp(wrapAngle(yawOf(eye.x - b.x, eye.z - b.z) - man.f.yaw) * 57.3, -62, 62);
      a.bat = bats || (man.team === game.offence && doing(man, 'signature:swing', 'bunt', 'dropBatRun', 'practiceSwing',
        'strikeoutSlam', 'helmetTap', 'takePitch', 'brushBack', 'hitByPitch'));
      a.mitt = man.team !== game.offence || man === game.catcher;
      const set = man === game.pitcher && game.phase !== 'live' && !man.clip;
      a.place = ball.holder !== man ? '' : set ? 'both' : 'L';
    }
    if (sending) {
      if (duel.fly(dt)) plays.atPlate();
    } else if (ball.holder) carryBall(ball);
    else if (game.phase !== 'pitch') field.fly(dt);
    if (game.phase === 'live') plays.judge();
  };

  Object.assign(game, createShow(sport, game));
  game.fresh = true;
  sides(rng.next() < 0.5 ? 0 : 1);
  return game;
}
