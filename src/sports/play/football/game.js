// Three on three football: four downs to make ten yards, six for a touchdown, one for the kick after and three from the
// field. Each side gets the ball so many times and then the better score wins.
import { clamp, wrapAngle, yawOf } from '../../../core/maths.js';
import { carryBall, createBall } from '../ball.js';
import { fidget, TURF } from '../feelings.js';
import { busy, gapTo, nearest, steer } from '../men.js';
import { createContact } from './contact.js';
import { createGrid, KICK, PLAYS } from './field.js';
import { byHand, switchMan } from './hands.js';
import { createHuddle } from './huddle.js';
import { createKicking } from './kicking.js';
import { createMinds } from './minds.js';
import { createPassing } from './passing.js';
import { createShow, DRIVES } from './show.js';

export function createFootball(world, sport) {
  const { men } = sport, { rng } = world, ball = createBall('football'), grid = createGrid(sport.field);
  const { yard } = grid;
  const game = { ball, grid, phase: 'line', since: world.time, offence: 0, down: null, number: 1, spot: 0, gain: 0,
    play: PLAYS[0], call: 0, attack: [], cover: [], aim: null, meter: null, loose: 0, gone: false, drives: [0, 0],
    lines: [], tags: [] };
  const now = () => world.time, age = () => world.time - game.since, team = (n) => men.filter((m) => m.team === n);
  const over = () => world.bout.phase !== 'fight';
  const pass = game.pass = createPassing(world, sport, game), think = createMinds(world, sport, game);
  const contact = game.contact = createContact(world, sport, game);
  const kicking = game.kicking = createKicking(world, sport, game);
  createHuddle(world, sport, game);

  function phase(name) {
    game.phase = name;
    game.since = world.time;
  }

  /** The other side gets the ball and the field turns round, so that it has a goal of its own to go for. */
  function possession(side) {
    if (side !== game.offence) sport.flip(ball);
    game.offence = side;
    [game.attack, game.cover] = [team(side), team(1 - side)];
  }
  function newDrive(side, z) {
    const [a, b] = game.drives, [us, them] = [sport.score(0), sport.score(1)];
    if (a >= DRIVES && b >= DRIVES && us !== them) return finish(us > them ? 0 : 1);
    const flipped = side !== game.offence;
    possession(side);
    game.drives[side]++;
    game.spot = grid.legal(flipped ? -z : z);
    game.number = 1;
    game.gain = Math.max(-grid.goal, game.spot - 10 * yard);
    ball.x = 0;
    lineUp();
    game.comeOut();
    return undefined;
  }
  function finish(side) {
    sport.finish(side);
    phase('dead');
    game.wait = 99;
  }

  /** Everybody to their places for the next play. The side with the ball may still change what that is. */
  function lineUp() {
    game.center = grid.lane(ball.x);
    game.showing = sport.human(game.offence);
    Object.assign(game, { aim: null, meter: null, loose: 0, gone: false, passed: false, sentAt: 0, snapped: 0 });
    for (const man of men) {
      Object.assign(man, { breaks: 0, throwing: null, handing: null, leg: 0, plan: '', thinkAt: 0, diving: 0,
        met: false, chipped: false, slowUntil: 0, reaching: null });
    }
    ball.hidden = false;
    Object.assign(ball, { holder: null, to: null, vx: 0, vy: 0, vz: 0, x: game.center, z: game.spot, y: 0.15 });
    const qb = game.attack[0];
    if (sport.human(game.offence)) sport.control(qb);
    const back = 1 - game.offence;
    if (sport.human(back)) sport.control(game.cover[1]);
    if (!sport.human(game.offence)) game.choose(think.call());
    else {
      game.call %= PLAYS.length;
      game.choose(PLAYS[game.call]);
    }
    phase('line');
  }
  /** One side likes what just happened and the other does not. */
  function moods(side, glad = TURF.glad, but = null) {
    for (const man of men) if (man !== but) man.party = rng.pick(man.team === side ? glad : TURF.sorry);
  }
  function award(man, points, text, party = '') {
    sport.award(man, points);
    sport.say(`${text} +${points}`, 'good', 2.4);
    man.party = party;
    moods(man.team, points > 3 ? TURF.score : TURF.glad, man);
  }
  /** The whistle. `then` starts whatever comes next, after everybody has had a moment. */
  function whistle(wait, then) {
    if (game.phase === 'dead') return;
    phase('dead');
    game.wait = wait;
    game.then = then;
    game.aim = null;
    game.loose = 0;
    sport.sound('whistle', ball, 0.8);
  }
  function touchdown(man) {
    award(man, 6, 'TOUCHDOWN!', 'signature:score');
    return whistle(4, () => {
      possession(man.team);
      game.spot = -grid.goal + 3 * yard;
      ball.x = 0;
      game.after6 = true;
      lineUp();
      game.choose(KICK);
    });
  }
  /** The side that just scored gives the ball away. */
  const kickedOff = (side) => {
    game.after6 = false;
    newDrive(1 - side, game.offence === 1 - side ? 70 * yard - grid.goal : grid.goal - 70 * yard);
  };
  game.kicked = (good, man) => {
    const extra = game.after6;
    if (good) award(man, extra ? 1 : 3, extra ? 'IT IS GOOD' : 'FIELD GOAL!', 'fistPumpMound');
    else {
      sport.say('NO GOOD', 'bad', 1.8);
      moods(1 - man.team);
    }
    return whistle(2.4, () => (good || extra ? kickedOff(man.team) : newDrive(1 - man.team, game.spot + 7 * yard)));
  };

  function nextDown(z) {
    if (z <= game.gain) {
      game.number = 1;
      game.spot = grid.legal(z);
      game.gain = Math.max(-grid.goal, game.spot - 10 * yard);
      return lineUp();
    }
    if (++game.number > 4) {
      sport.say('TURNOVER ON DOWNS', 'bad', 2);
      return newDrive(1 - game.offence, z);
    }
    game.spot = grid.legal(z);
    return lineUp();
  }
  /** Somebody has been stopped at `z`. */
  game.dead = (z, text = '') => {
    if (game.phase !== 'live') return;
    const holder = ball.holder ?? ball.last, side = holder?.team ?? game.offence, back = side === game.offence;
    if (back && z > grid.goal) {
      const [by] = game.cover;
      award(by, 2, 'SAFETY!', 'sackDance');
      return whistle(3, () => newDrive(1 - game.offence, grid.goal - 60 * yard));
    }
    const won = Math.round((game.spot - z) / yard);
    if (back) {
      const made = z <= game.gain;
      sport.say(made ? 'FIRST DOWN' : text || (won > 0 ? `+${won} YARD${won === 1 ? '' : 'S'}` : won < 0
        ? `LOSS OF ${-won}` : 'NO GAIN'), made ? 'good' : '', 1.6);
      // Whoever has just been pulled down lets a team mate do the pointing.
      const up = made && (holder?.down ? nearest(team(side), holder.body, (m) => !m.down) : holder);
      if (up) up.party = rng.pick(TURF.chains);
      return whistle(1.9, () => nextDown(z));
    }
    moods(side);
    return whistle(2.6, () => newDrive(side, z));
  };
  game.down = (run, tackler, z) => {
    const sack = run === game.attack[0] && !game.gone && z > game.spot;
    if (sack) {
      tackler.party = rng.pick(TURF.sack);
      sport.cheer = 0.8;
    }
    game.dead(z, sack ? 'SACK!' : '');
    // Time for him to get up and dance.
    if (sack) game.wait = Math.max(game.wait, 3.4);
  };
  game.incomplete = (text, { to, away, plan } = {}) => {
    if (game.phase !== 'live') return;
    sport.say(text, 'bad', 1.4);
    if (to && !away) {
      to.party = rng.pick(TURF.dropped);
      const by = plan?.swat ?? nearest(game.cover, to.body, (m) => !m.down);
      if (by && (plan?.swat || rng.next() < 0.4)) by.party = rng.pick(TURF.denied);
    }
    whistle(1.7, () => nextDown(game.spot));
  };
  game.caught = (man, aim, plan) => {
    game.gone = game.passed = true;
    man.breaks = 0;
    sport.control(man);
    if (plan.stolen) {
      sport.say('INTERCEPTED!', 'hot', 1.8);
      sport.cheer = 1;
      sport.sound('cheer', man.body, 0.8);
      const [near] = [...game.attack].sort((a, b) => gapTo(a, man.body) - gapTo(b, man.body));
      sport.control(near);
    } else if (aim.far > 26) sport.say('WHAT A THROW', 'hot', 1.1);
    if (plan.how === 'divingGrab') game.dead(man.body.z - 0.6);
  };

  function atLine() {
    let ready = true;
    for (const man of men) {
      const far = game.gather(man, age() > 1.5 ? 1.15 : 0.9) ?? 9;
      man.party = '';
      if (far > 0.5) ready = false;
      else if (!busy(man)) {
        man.athlete.stance = game.waiting(man);
        const own = man.team === game.offence, still = !game.play.kick && man !== game.attack[1];
        if (still) fidget(man, own ? TURF.offence : TURF.defence, rng, 0.012, now());
      }
    }
    if (game.phase === 'line') {
      if (!ready && age() < 5) return;
      phase('set');
    }
    if (game.play.kick) return kicking.before();
    const pad = sport.padOf(game.attack[0]);
    for (const man of game.cover) if (sport.padOf(man)?.down.flair) return switchMan(sport, game, man);
    if (pad ? pad.down.act && age() > 0.15 : age() > game.hold) {
      pass.snap();
      phase('live');
      game.hold = rng.range(0.7, 1.7);
    }
  }
  game.hold = 1.2;

  game.before = (dt, held) => {
    if (held || (over() && game.phase !== 'dead')) {
      for (const man of men) {
        steer(man, 0, 0, 0);
        if (held) fidget(man, TURF.wait, rng, 0.015, now());
      }
      if (held) game.since = world.time;
      return;
    }
    if (game.phase === 'dead') {
      for (const man of men) game.gather(man, 0.6);
      if (age() > game.wait) game.then?.();
      return;
    }
    const caller = sport.padOf(game.attack[0]);
    if ((game.phase === 'line' || game.phase === 'set') && !game.after6 && caller?.down.flair) game.nextCall();
    if (game.phase === 'line' || game.phase === 'set') return atLine();
    if (game.phase === 'kick') return kicking.during();
    for (const man of men) {
      const pad = sport.padOf(man);
      if (pad) byHand(world, sport, game, man, pad);
      else think(man);
    }
  };

  game.after = (dt) => {
    for (const man of men) {
      if (game.phase === 'live') {
        pass.tick(man);
        contact.tick(man);
      }
      grid.contain(man.body);
      const b = man.body, a = man.athlete, eye = ball.holder === man ? { x: b.x, z: -grid.end } : ball;
      a.look = clamp(wrapAngle(yawOf(eye.x - b.x, eye.z - b.z) - man.f.yaw) * 57.3, -58, 58);
      const passer = man === game.attack[0] && !game.gone && b.z > game.spot - 0.5;
      a.place = ball.holder !== man ? '' : passer ? 'both' : 'tuckR';
    }
    if (game.phase === 'kick') return kicking.fly(dt);
    if (!ball.holder) {
      if (game.phase === 'live' || game.phase === 'dead') pass.fly(dt);
      return undefined;
    }
    carryBall(ball);
    const { holder } = ball, { body: b } = holder;
    if (game.phase !== 'live') return undefined;
    if (holder.team === game.offence ? b.z - 0.35 < -grid.goal : b.z + 0.35 > grid.goal) {
      if (Math.abs(b.x) < grid.half) return touchdown(holder);
    }
    if (holder === game.attack[0] && b.z < game.spot - 0.6) game.gone = true;
    if (holder.diving && !holder.down && now() - holder.diving > 0.4) holder.diving = 0;
    const reach = holder.team === game.offence ? 0.7 : -0.7;
    if (holder.diving && now() - holder.diving > 0.32) return game.dead(b.z - reach);
    if (grid.out(b)) return game.dead(b.z, 'OUT OF BOUNDS');
    return undefined;
  };

  Object.assign(game, createShow(sport, game));

  possession(rng.next() < 0.5 ? 0 : 1);
  game.drives[game.offence]++;
  game.spot = 70 * yard - grid.goal;
  game.gain = game.spot - 10 * yard;
  lineUp();
  game.comeOut();
  return game;
}
