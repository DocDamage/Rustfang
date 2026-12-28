// Getting to a batted ball, coming up with it and throwing it where it hurts.
import { clamp01, yawOf } from '../../../core/maths.js';
import { give, home, launch, letGo, tickBall } from '../ball.js';
import { busy, crossed, doing, gapTo, lookAt, play, runTo, speedOf, steer } from '../men.js';

export const AIR = { drag: 0.0046, grass: 0.62 };
const STEP = 1 / 30, { hypot, max, min } = Math;
/** How long before the ball arrives each way of taking it has to begin, and how far to the side it reaches. */
const LEAD = { flyCatch: 0.8, basketCatch: 0.8, divingCatch: 0.42, wallRob: 0.6, groundBall: 0.38, backhand: 0.4,
  divingStop: 0.36, bareHand: 0.34 };

export function createFielding(world, sport, game) {
  const { ball, diamond } = game, { rng } = world, { bases } = diamond, now = () => world.time;
  const arm = (man) => 27 + 11 * man.skill.arm, pace = (man) => man.top * wide;
  const wide = 1.12 + 0.22 * clamp01((diamond.base - 18) / 9); // three of them have a whole field to look after
  let path = null;

  /** Plays the flight ahead of time: a spot every thirtieth of a second. */
  function predict() {
    const copy = { ...ball }, list = [];
    let landed = copy.bounces, over = false;
    for (let i = 0; i < 330; i++) {
      const floor = sport.frame.floor(copy.x, copy.z);
      if (tickBall(copy, STEP / 2, { ...AIR, floor }) + tickBall(copy, STEP / 2, { ...AIR, floor })) landed++;
      if (!over && diamond.bounce(copy, floor) === 'over') over = true;
      list.push({ x: copy.x, y: copy.y - floor, z: copy.z, down: landed > 0, over });
      if (over && landed) break;
      if (i > 30 && hypot(copy.vx, copy.vz) < 0.4 && copy.y - floor < 0.1) break;
    }
    path = { from: now(), list };
  }
  const spotAt = (wait) => path.list[min(path.list.length - 1, max(0, Math.round((now() - path.from + wait) / STEP)))];

  /** Where a man can get to the ball first, and how long that takes. */
  function meet(man) {
    if (!path) return { time: gapTo(man, ball) / pace(man), x: ball.x, z: ball.z };
    const skip = max(0, Math.round((now() - path.from) / STEP)), slow = busy(man) ? 0.5 : 0.12;
    for (let i = skip; i < path.list.length; i++) {
      const p = path.list[i], time = (i - skip) * STEP;
      if (p.y < 2.5 && !p.over && gapTo(man, p) < pace(man) * max(0, time - slow) + 0.7) return { ...p, time };
    }
    const end = path.list.at(-1);
    return { ...end, time: max((path.list.length - skip) * STEP, gapTo(man, end) / pace(man)) };
  }

  const field = {
    get path() { return path; },
    predict, meet, spotAt,
    /** Somebody has to go and get it. */
    chase() {
      predict();
      let least = Infinity;
      for (const man of game.defence) {
        if (man.down && doing(man, 'getUp', 'getUpBack')) continue;
        const { time } = meet(man);
        if (time < least) [least, game.chaser] = [time, man];
      }
      sport.control(game.chaser);
    },
    clear() { path = null; },

    /** Seconds until the ball could be waiting at a bag. */
    soonest(bag) {
      const to = bases[bag], { holder } = ball;
      const throwing = (from, man, wait) => {
        const far = hypot(from.x - to.x, from.z - to.z);
        return wait + min(far / pace(man), 0.55 + far / arm(man));
      };
      if (holder) return throwing(holder.body, holder, 0);
      if (ball.to) return max(0, ball.arrive - now()) + (ball.bag === bag ? 0 : throwing(ball.to.body, ball.to, 0.3));
      if (!game.chaser) return 9;
      const at = meet(game.chaser);
      return throwing(at, game.chaser, at.time + 0.25);
    },

    /** Who stands on which bag: the free man closest to the one that matters most, then the next. */
    cover() {
      const busyMan = ball.holder ?? game.chaser, free = game.defence.filter((m) => m !== busyMan && m !== ball.to);
      const wanted = [...new Set([game.want, ...game.runners.filter((r) => r.to !== r.at || r.back)
        .sort((a, b) => b.to - a.to).map((r) => r.to % 4), 1, 2])].filter((bag) => bag !== null && bag !== undefined);
      game.covers = {};
      if (ball.to && ball.bag !== null) game.covers[ball.bag % 4] = ball.to;
      for (const bag of wanted) {
        if (!free.length || game.covers[bag]) continue;
        free.sort((a, b) => gapTo(a, bases[bag]) - gapTo(b, bases[bag]));
        game.covers[bag] = free.shift();
      }
    },

    /** The out that can still be had, best first. Returns { bag, spare } or null. */
    outAt(man) {
      let best = null;
      for (const r of game.runners) {
        if (r.to === r.at && !r.back) continue;
        const bag = r.to % 4, theirs = game.running.timeTo(r, r.to), far = gapTo(man, bases[bag]);
        const mate = game.covers[bag], late = mate ? max(0, gapTo(mate, bases[bag]) - 1) / pace(mate) : 9;
        const run = far / pace(man), throwIt = max(0.5 + far / arm(man), late);
        const spare = theirs - min(run, throwIt) - (game.running.forced(r) ? 0 : 0.25);
        const worth = min(spare, 1) + (r.to === 4 ? 0.5 : 0) + (game.running.forced(r) ? 0.2 : 0) + r.to * 0.05;
        if (spare > -0.12 && (!best || worth > best.worth)) best = { bag, worth, spare, run: run < throwIt };
      }
      return best;
    },

    throwTo(man, bag) {
      if (busy(man) || ball.holder !== man) return;
      const mate = game.covers[bag % 4], to = bases[bag], far = gapTo(man, to);
      if (!mate || mate === man) return;
      const name = far > 34 ? 'crowHop' : far > 17 ? 'longThrow' : 'sidearmThrow';
      play(man, name, now(), { rate: far > 34 ? 1.35 : 1.25, face: yawOf(to.x - man.body.x, to.z - man.body.z) });
      man.throwing = { bag: bag % 4, mate };
    },
    release(man) {
      const { bag, mate } = man.throwing, to = bases[bag], far = gapTo(man, to), time = max(0.2, far / arm(man));
      man.throwing = null;
      launch(ball, { x: man.body.x, y: man.height * 0.85, z: man.body.z }, { ...to, y: 1.3 }, time);
      Object.assign(ball, { to: mate, bag, last: man, arrive: now() + time });
      const odds = 0.012 + max(0, far - 18) * 0.0022 * (1.3 - man.skill.arm);
      ball.wild = rng.next() < odds * (sport.padOf(man) ? 0.6 : 1.5 - 0.5 * sport.skill);
      sport.control(mate);
      sport.sound('grunt', man.body, 0.35);
    },

    /** Looks for a way to take the ball from where he is and how it is coming. `eager` leaves his feet for it. */
    reach(man, eager = false) {
      if (busy(man) || ball.holder || ball.to || !path || now() < (man.missed ?? 0)) return;
      const { vx, vz } = man.body;
      for (const wait of [0.36, 0.42, 0.6, 0.8]) {
        const p = spotAt(wait), x = p.x - man.body.x - vx * wait * 0.5, z = p.z - man.body.z - vz * wait * 0.5;
        const far = hypot(x, z), low = p.y < 0.75, fly = !p.down;
        const wall = diamond.nearestSide(p.x, p.z).far < 1.6;
        let how = '';
        if (wait === 0.8 && fly && p.y > 1 && p.y < 2.3 && far < 1.5) {
          how = rng.next() < 0.14 ? 'basketCatch' : 'flyCatch';
        } else if (wait === 0.6 && wall && p.y > 2.2 && p.y < 3.7 && far < 2) how = 'wallRob';
        else if (wait === 0.42 && fly && p.y < 2.2 && far < 3.2 && (far > 1.1 || low) && eager) how = 'divingCatch';
        else if (wait === 0.36 && p.y < 2.2 && far < 1.3) {
          const slow = hypot(ball.vx, ball.vz) < 4;
          how = slow && speedOf(man) > 3 ? 'bareHand' : p.y > 0.9 ? 'flyCatch' : sideOf(man, p) < -0.7 ? 'backhand'
            : 'groundBall';
        } else if (wait === 0.36 && low && far < 2.4 && eager && hypot(ball.vx, ball.vz) > 7) how = 'divingStop';
        if (how) return take(man, how, p, wait, far);
      }
    },
  };
  const sideOf = (man, p) => (p.x - man.body.x) * Math.cos(man.f.yaw) - (p.z - man.body.z) * Math.sin(man.f.yaw);

  function take(man, how, p, wait, far) {
    const lead = LEAD[how], dive = /diving|wall/.test(how), hands = 0.93 + 0.06 * man.skill.hands;
    const sure = (dive ? 0.62 + 0.2 * man.skill.hands : hands) - (hypot(ball.vx, ball.vz) > 26 ? 0.1 : 0);
    const face = how === 'divingCatch' || far > 1 && dive ? yawOf(p.x - man.body.x, p.z - man.body.z)
      : yawOf(-ball.vx, -ball.vz);
    play(man, how, now(), { from: max(0, lead - wait), face, by: lead, to: { x: p.x - Math.sin(face) * 0.3,
      z: p.z - Math.cos(face) * 0.3 } });
    game.taking = { man, at: now() + wait, good: rng.next() < sure, fly: !p.down, how };
  }

  /** The ball gets to the hands that went for it. */
  function settle() {
    const { man, good, fly, how, at } = game.taking;
    if (now() < at) return;
    game.taking = null;
    if (good && gapTo(man, ball) < 2.2) {
      give(ball, man);
      path = null;
      sport.sound('glove', ball, 0.9);
      game.gathered(man, fly, how);
      return;
    }
    man.missed = now() + 0.4;
    if (gapTo(man, ball) > 1.4) return;
    letGo(ball, ball.vx * -0.12 + rng.range(-1.5, 1.5), 1.6, ball.vz * -0.12 + rng.range(-1.5, 1.5));
    ball.bounces = 1;
    if (!game.hit.error && !/diving|wall/.test(how)) {
      game.hit.error = true;
      sport.say('ERROR', 'bad', 1.2);
    }
    sport.sound('thump', ball, 0.4);
    field.chase();
  }

  field.fly = (dt) => {
    if (ball.to) home(ball, bases[ball.bag] ?? ball.to.body, 1.3, now());
    for (let i = 0; i < 2; i++) {
      const floor = sport.frame.floor(ball.x, ball.z), high = ball.vy;
      if (tickBall(ball, dt / 2, { ...AIR, floor }) && -high > 1.5) sport.sound('bounce', ball, 0.25);
      if (ball.to || game.gone) continue;
      const wall = diamond.bounce(ball, floor);
      if (wall === 'over') game.over();
      else if (wall) sport.sound('thump', ball, 0.6);
    }
    if (game.taking) settle();
    if (!ball.to || now() < ball.arrive) return;
    const { to } = ball;
    ball.to = null;
    if (gapTo(to, ball) < 2 && !ball.wild && !to.down) {
      give(ball, to);
      ball.bag = null;
      sport.sound('glove', ball, 0.8);
      game.received?.(to);
      return;
    }
    // It got away.
    if (ball.wild && game.phase === 'live') sport.say('IT GOT AWAY', 'hot', 1.2);
    ball.wild = false;
    ball.bag = null;
    if (game.phase === 'live') field.chase();
  };

  field.tick = (man) => {
    if (man.throwing && man.clip?.release && ball.holder === man && crossed(man, man.clip.release)) field.release(man);
  };

  /** What the computer does with a man in the field. */
  field.think = (man) => {
    man.athlete.stance = 'field';
    if (busy(man)) return;
    if (ball.holder === man) {
      const out = field.outAt(man);
      if (out && !out.run) return field.throwTo(man, out.bag);
      if (out) return void runTo(man, bases[out.bag], pace(man)) ?? (man.face = yawOf(man.wishX, man.wishZ));
      const lead = game.runners.filter((r) => r.at < 4).sort((a, b) => b.at - a.at)[0];
      const bag = lead ? min(4, lead.at + 1) % 4 : null, deep = hypot(man.body.x, man.body.z) > diamond.base * 1.7;
      if (lead && deep && game.covers[bag] && now() - (man.held ?? 0) > 0.2) return field.throwTo(man, bag);
      steer(man, 0, 0, 0);
      return lead ? lookAt(man, lead.man.body) : undefined;
    }
    if (game.chaser === man && !ball.holder && !ball.to) {
      const at = meet(man);
      if (runTo(man, at, pace(man)) > 0.8 || speedOf(man) > 2) man.face = yawOf(man.wishX, man.wishZ);
      else lookAt(man, ball);
      return field.reach(man, rng.next() < 0.3 + 0.5 * clamp01(sport.skill - 0.4));
    }
    const bag = Object.keys(game.covers).find((key) => game.covers[key] === man);
    if (bag === undefined) return steer(man, 0, 0, 0);
    if (runTo(man, bases[bag], pace(man)) > 1.2) man.face = yawOf(man.wishX, man.wishZ);
    else lookAt(man, ball);
    return undefined;
  };
  return field;
}
