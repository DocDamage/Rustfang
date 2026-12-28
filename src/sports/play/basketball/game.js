// Three on three at one hoop. Ones and twos, first to the goal; a ball won from the other side goes back past the arc.
import { clamp, clamp01, wrapAngle, yawOf } from '../../../core/maths.js';
import { carryBall, createBall, give, launch, letGo } from '../ball.js';
import { afterwards, feel, fidget, HOOPS, moody } from '../feelings.js';
import { busy, doing, gapTo, lookAt, nearest, play, runTo, speedOf, steer, stop } from '../men.js';
import { createCourt, fromRim, HOOP as rim } from './court.js';
import { createFlight } from './flight.js';
import { byHand } from './hands.js';
import { createMinds } from './minds.js';
import { createMoves } from './moves.js';

const CLOCK = 14;

export function createBasketball(world, sport) {
  const { men } = sport, { rng } = world, ball = createBall('basketball');
  const court = createCourt(sport.field);
  const game = { ball, phase: 'tip', since: world.time, offence: 0, clear: true, clock: CLOCK, shot: null, meter: null,
    court, line: null };
  const moves = game.moves = createMoves(world, sport, game), think = createMinds(world, sport, game);
  const goal = world.bout.mode.rules.goal, over = () => world.bout.phase !== 'fight';
  const age = () => world.time - game.since, team = (n) => men.filter((m) => m.team === n);

  function phase(name) {
    game.phase = name;
    game.since = world.time;
  }
  /** Everybody to where a restart needs them. `spots` are for the side with the ball, and theirs stand inside them. */
  function places(attack) {
    for (const man of men) {
      const at = court.spots[man.slot], inside = man.team === attack ? 0 : 1.5, far = fromRim(at);
      man.spot = { x: at.x + ((rim.x - at.x) / far) * inside, z: at.z + ((rim.z - at.z) / far) * inside };
      Object.assign(man, { plan: '', thinkAt: 0, posting: false, passTo: null, reachAt: 0, firm: false });
    }
  }
  for (const man of men) {
    const side = man.team ? -1 : 1, out = man.slot ? 2.6 : 0.62, turn = man.slot === 1 ? 0.6 : 2.3;
    const x = man.slot ? Math.cos(turn) * out * 1.3 : 0, z = side * (man.slot ? Math.sin(turn) * out : out);
    Object.assign(man.body, { x, y: 0, z, vx: 0, vz: 0 });
    man.f.yaw = man.face = yawOf(-x, -z);
    man.f.prev.x = x;
    man.f.prev.z = z;
    man.f.prev.yaw = man.f.yaw;
  }
  Object.assign(ball, { x: 0, y: 1.2, z: 0 });

  function possession(side, clear) {
    game.offence = side;
    game.clear = clear;
    game.clock = CLOCK;
    if (ball.holder) sport.control(ball.holder);
    const against = nearest(team(1 - side), ball, (m) => !m.down);
    if (against) sport.control(against);
  }
  function catchIt(man) {
    const { last } = ball, passed = ball.to === man, live = game.phase === 'live';
    give(ball, man);
    game.shot = null;
    man.hand = 'R';
    if (!busy(man)) {
      play(man, passed ? 'catchPass' : 'rebound', world.time, { from: passed ? 0.16 : 0.42, free: passed });
    }
    sport.sound('catch', man.body, 0.4);
    if (!live) return;
    if (man.team !== game.offence) {
      if (last && last.team !== man.team && passed === false && last.team === game.offence) game.stolen = true;
      possession(man.team, false);
      if (court.beyond(man.body)) game.clear = true;
      else if (sport.padOf(man)) sport.say('TAKE IT BACK', '', 1.4);
    } else {
      sport.control(man);
      if (game.rebounded) game.clock = Math.max(game.clock, 9);
    }
    game.rebounded = false;
  }

  /** The ball is dead and `side` starts again from the top. */
  function restart(side, wait = 2.3) {
    game.next = side;
    game.wait = wait;
    game.shot = game.meter = null;
    phase('dead');
    places(side);
  }
  function turnover(side, text) {
    sport.sound('whistle', ball, 1);
    sport.say(text, 'bad');
    if (ball.holder) letGo(ball, 0, 1.4, 1);
    restart(side, 1.7);
  }
  function basket() {
    const { by, points, kind, foul } = game.shot ?? {};
    if (!by || game.phase === 'dead') return;
    sport.sound('swish', rim, 1);
    sport.award(by, points);
    const name = kind === 'dunk' ? by.athlete.title ?? 'SLAM DUNK' : points > 1 ? 'FROM DOWNTOWN' : 'BUCKET';
    sport.say(foul ? 'AND ONE!' : `${name} +${points}`, 'good', 2);
    const mates = team(by.team).filter((m) => m !== by);
    mates.forEach((m, i) => { m.party = i ? rng.pick(HOOPS.glad) : 'pointToPasser'; });
    // Half the time it is his own celebration, and half the time it says something about the shot.
    by.party = rng.next() < 0.5 ? 'signature:hoop'
      : rng.pick(kind === 'dunk' ? HOOPS.dunk : points > 1 ? HOOPS.three : HOOPS.near);
    team(1 - by.team).forEach((m) => { m.party = rng.pick(HOOPS.sorry); });
    if (sport.score(by.team) >= goal) {
      sport.finish(by.team);
      return restart(1 - by.team, 99);
    }
    if (foul) freeThrow(by);
    else restart(1 - by.team);
  }
  function freeThrow(man) {
    sport.sound('whistle', man.body, 1);
    game.line = man;
    game.shot = game.meter = null;
    phase('foul');
    places(man.team);
    man.spot = { x: 0, z: rim.z + 4.35 };
    men.filter((m) => m !== man).forEach((m, i) => {
      m.spot = { x: (i % 2 ? 1 : -1) * 2.75, z: rim.z + 0.9 + (i >> 1) * 1.15 };
    });
  }

  /** Between plays: celebrate or sulk, then jog to where the next one starts. */
  function gather(man, wait) {
    man.athlete.stance = 'stand';
    if (man.party && !moody(man, world.time) && age() > 0.35) {
      feel(man, man.party, world.time);
      man.party = '';
    }
    if (over() && !man.party) afterwards(man, sport, HOOPS, rng, world.time);
    if (moody(man, world.time) || over()) return steer(man, 0, 0, 0);
    if (runTo(man, man.spot, man.top * 0.62) < 0.4) {
      lookAt(man, ball.holder ? ball.holder.body : rim);
      if (wait > 1.2) fidget(man, HOOPS.wait, rng, 0.008, world.time);
    } else man.face = yawOf(man.wishX, man.wishZ);
  }

  function tipOff() {
    const [a, b] = men;
    for (const man of men) {
      man.athlete.stance = man.slot ? 'ready' : 'guard';
      steer(man, 0, 0, 0);
      if (man.slot) lookAt(man, ball);
    }
    if (!game.tossed) {
      game.tossed = true;
      letGo(ball, 0, 7.6, 0);
      sport.sound('whistle', ball, 0.8);
    }
    for (const man of [a, b]) {
      const pad = sport.padOf(man);
      if (pad ? pad.down.act || pad.down.leap : age() > man.jumpAt) man.jumped ??= age();
      if (doing(man, 'tipOff') || (man.jumped === undefined && age() < 0.98)) continue;
      if (!busy(man) && age() < 1.3) play(man, 'tipOff', world.time);
    }
    if (age() < 1.12 || ball.to) return;
    const worth = (m) => m.reach + m.hop * 0.5 - Math.abs((m.jumped ?? 1.2) - 0.86) * 1.3 + rng.next() * 0.25;
    const won = worth(a) > worth(b) ? a : b, to = rng.pick(team(won.team).filter((m) => m !== won));
    launch(ball, { x: 0, y: 2.9, z: 0 }, { x: to.body.x, y: 1.3, z: to.body.z }, 0.6);
    Object.assign(ball, { to, last: won, arrive: world.time + 0.6, tried: new Set(men) });
    game.offence = won.team;
    phase('live');
    possession(won.team, true);
    sport.control(to);
  }
  men[0].jumpAt = 0.75 + rng.next() * 0.2;
  men[1].jumpAt = 0.98 - 0.2 * sport.skill * rng.next();

  game.before = (dt, held) => {
    if (held || (over() && game.phase !== 'dead')) {
      for (const man of men) {
        steer(man, 0, 0, 0);
        if (held && man.slot) fidget(man, HOOPS.wait, rng, 0.02, world.time);
      }
      if (held) game.since = world.time;
      return;
    }
    if (game.phase === 'tip') return tipOff();
    if (game.phase === 'dead' || game.phase === 'foul') {
      for (const man of men) gather(man, game.wait);
      if (game.phase === 'foul') return lineShot();
      if (age() > game.wait) phase('check');
      return;
    }
    if (game.phase === 'check') {
      const point = team(game.next).find((m) => m.slot === 0);
      for (const man of men) if (gapTo(man, man.spot) > 0.4) gather(man, 0); else steer(man, 0, 0, 0);
      if (ball.holder !== point && !ball.to) {
        const from = team(1 - game.next).find((m) => m.slot === 0).body;
        launch(ball, { x: from.x, y: 1.3, z: from.z }, { x: point.body.x, y: 1.3, z: point.body.z }, 0.5);
        Object.assign(ball, { to: point, last: null, arrive: world.time + 0.5, tried: new Set(men) });
      }
      if (ball.holder === point && age() > 1) {
        phase('live');
        possession(game.next, true);
      }
      return;
    }
    game.clock -= ball.holder || ball.to ? dt : 0;
    if (game.clock <= 0 && !game.shot) return turnover(1 - game.offence, 'SHOT CLOCK');
    for (const man of men) {
      const pad = sport.padOf(man);
      if (pad) byHand(world, sport, game, man, pad);
      else think(man);
    }
  };

  function lineShot() {
    const man = game.line, pad = sport.padOf(man);
    if (age() < 1.6) return;
    if (!doing(man, 'freeThrow')) {
      if (game.shot) return;
      if (ball.holder !== man) give(ball, man);
      sport.control(man);
      const face = yawOf(rim.x - man.body.x, rim.z - man.body.z);
      const { release } = play(man, 'freeThrow', world.time, { face });
      game.shot = { by: man, points: 1, kind: 'line', q: null, touched: false };
      if (pad) game.meter = { man, ideal: release - 0.05, length: release + 0.1, from: release - 0.8 };
    } else if (pad?.down.act && man.clock > 1.3) moves.timing(man);
  }

  game.after = (dt) => {
    for (const man of men) {
      moves.tick(man);
      const { body: b, athlete: a } = man;
      court.contain(b);
      const eye = ball.holder === man ? rim : ball;
      a.look = clamp(wrapAngle(yawOf(eye.x - b.x, eye.z - b.z) - man.f.yaw) * 57.3, -58, 58);
      a.place = ball.holder !== man ? '' : game.phase === 'live' ? 'bounce' + man.hand : 'both';
      if (a.place.startsWith('bounce')) {
        const was = a.beat;
        a.beatRate = 1.75 + speedOf(man) * 0.13;
        a.beat += dt * a.beatRate;
        a.beatAt = world.time;
        if (!busy(man) && Math.floor(was + 0.5) !== Math.floor(a.beat + 0.5)) sport.sound('dribble', b, 0.6);
      }
    }
    if (ball.holder) {
      carryBall(ball);
      const { holder } = ball;
      if (game.phase !== 'live' || over()) return;
      if (!game.clear && court.beyond(holder.body)) {
        game.clear = true;
        if (sport.padOf(holder)) sport.say('CLEAR – GO', 'good', 0.8);
      }
      if (court.outside(holder.body) && !doing(holder, 'signature:shot', 'fadeaway')) {
        turnover(1 - holder.team, 'OUT OF BOUNDS');
      }
      return;
    }
    fly(dt);
  };

  const fly = createFlight(world, sport, game, { catchIt, basket, turnover, phase, over });

  /** What the scoreboard shows, and where the camera looks. */
  game.board = () => ({ clock: game.phase === 'live' ? Math.max(0, Math.ceil(game.clock)) : null, goal,
    tag: !game.clear && game.phase === 'live' ? 'TAKE IT BACK' : '', ball: game.offence });
  game.camera = () => {
    const x = ball.x * 0.42, z = clamp(ball.z * 0.5 + 0.4, -2, 2.6);
    return { x: x * 0.9, y: 6.4, z: z + 9.9, lookX: x * 0.75, lookY: 1.5, lookZ: z - 1.5, fov: 46 };
  };
  game.prompts = (man) => (ball.holder === man
    ? [['move', 'Move'], ['run', 'Sprint'], ['act', 'Shoot (hold, let go at the top)'], ['assist', 'Pass'],
      ['flair', 'Dribble move'], ['leap', 'Pump fake'], ['guard', 'Post up'], ['extra', 'Call a screen']]
    : man.team === game.offence ? [['move', 'Move'], ['assist', 'Call for it'], ['extra', 'Set a screen']]
      : [['move', 'Move'], ['act', 'Jump: block or rebound'], ['assist', 'Steal'], ['flair', 'Switch player'],
        ['guard', 'Stay in front (hold)'], ['extra', 'Take a charge']]);
  return game;
}
