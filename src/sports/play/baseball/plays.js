// What happens once the ball has crossed the plate: the count, outs, runs and when a play is finished.
import { give, letGo } from '../ball.js';
import { DIAMOND } from '../feelings.js';
import { busy, doing, gapTo, play, runTo, steer } from '../men.js';
import { yawOf } from '../../../core/maths.js';

const HITS = ['', 'SINGLE', 'DOUBLE', 'TRIPLE', 'INSIDE THE PARK!'];

export function createPlays(world, sport, game) {
  const { ball, diamond, running, field, duel } = game, { rng } = world, { bases } = diamond, now = () => world.time;

  function score(man, text = 'RUN SCORES') {
    sport.award(man, 1);
    sport.say(text, 'good', 1.6);
  }
  const flush = () => {
    for (const man of game.pending.splice(0)) score(man);
  };
  function out(r, text) {
    game.outs++;
    r.out = true;
    game.runners = game.runners.filter((o) => o !== r);
    if (r.at === 0) game.hit.batterOut = true;
    if (game.outs >= 3 && game.hit.batterOut) game.pending.length = 0;
    const { hit } = game, two = ++hit.outs > 1;
    sport.say(two ? 'DOUBLE PLAY!' : text, two ? 'hot' : 'bad', 1.5);
    sport.sound('whistle', r.man.body, 0.4);
    if (!busy(r.man)) steer(r.man, 0, 0, 0);
    r.man.party = rng.pick(DIAMOND.out);
  }

  /** Four balls or a bruise: whoever is in the way moves up one. */
  function walk(text) {
    sport.say(text, 'good', 1.6);
    let bag = 1;
    const taken = (n) => game.runners.some((r) => r.at === n) || game.ghosts.includes(n);
    while (bag < 4 && taken(bag)) bag++;
    for (let n = bag - 1; n > 0; n--) {
      const r = game.runners.find((o) => o.at === n);
      if (r) r.at = n + 1;
      else game.ghosts[game.ghosts.indexOf(n)] = n + 1;
    }
    for (const r of game.runners.filter((o) => o.at > 3)) score(r.man);
    for (const n of game.ghosts) if (n > 3) score(game.batter);
    game.runners = [...game.runners.filter((r) => r.at < 4), { man: game.batter, at: 1, to: 1 }];
    game.ghosts = game.ghosts.filter((n) => n < 4);
    game.dead(1.5, game.goOn);
  }
  function count(strike, text) {
    if (strike) game.strikes++;
    else game.balls++;
    const { batter } = game;
    if (game.strikes > 2) {
      game.outs++;
      sport.say(game.pitch.swing ? 'STRIKEOUT' : 'STRUCK OUT LOOKING', 'hot', 1.7);
      batter.party = rng.pick(DIAMOND.whiff);
      game.pitcher.party = rng.pick(DIAMOND.punch);
      return game.dead(2.1, game.goOn);
    }
    if (game.balls > 3) return walk('WALK');
    sport.say(text, strike ? 'bad' : '', 0.9);
    return game.dead(0.75, game.keepGoing);
  }

  /** Past the plate and into the catcher's glove, or on to the backstop. */
  function through() {
    const { catcher, pitch } = game;
    if (catcher && gapTo(catcher, diamond.catcher) < 1 && Math.abs(pitch.at.x) < 1.1) {
      if (!busy(catcher)) play(catcher, 'framePitch', now(), { from: 0.3 });
      give(ball, catcher);
      sport.sound('glove', ball, 0.8);
    } else letGo(ball, ball.vx * 0.4, 0, Math.min(9, ball.vz * 0.4));
    ball.bag = undefined;
  }

  const plays = {
    atPlate() {
      const { batter, pitch } = game, got = duel.meet(batter);
      if (got === 'hit') return begin(batter);
      through();
      if (got === 'body') {
        play(batter, 'hitByPitch', now());
        sport.sound('thump', batter.body, 0.8);
        return walk('HIT BY PITCH');
      }
      if (got === 'miss') return count(true, 'SWING AND A MISS');
      const strike = duel.strike(pitch.at);
      return count(strike, strike ? 'STRIKE' : 'BALL');
    },

    live(orders) {
      field.cover();
      for (const man of game.defence) if (!sport.padOf(man)) field.think(man);
      for (const r of [...game.runners]) running.think(r, orders);
      for (const man of game.attack) {
        if (running.on(man)) continue;
        man.athlete.stance = 'stand';
        if (busy(man)) continue;
        // Out of the way of a play at the plate.
        if (runTo(man, { x: man === game.batter ? -4 : -6.5, z: 3 + man.slot }, 3) > 0.5) {
          man.face = yawOf(man.wishX, man.wishZ);
        } else man.face = yawOf(ball.x - man.body.x, ball.z - man.body.z);
      }
    },
    /** While everybody gets their breath back, a home run is still being trotted out. */
    rest() {
      for (const man of game.attack) {
        if (!man.jog) continue;
        const spot = bases[man.jog];
        man.athlete.stance = 'stand';
        if (busy(man)) continue;
        if (runTo(man, spot, 5) < 1.2) man.jog = man.jog < 4 ? man.jog + 1 : 0;
        man.face = yawOf(man.wishX, man.wishZ);
      }
    },

    /** Fair or foul, safe or out, and whether it is over. */
    judge() {
      const { hit } = game, { holder } = ball;
      if (!hit || game.gone) return undefined;
      if (hit.air && ball.bounces > 0) {
        hit.air = false;
        if (!hit.caught && !diamond.fair(ball)) return foul();
        if (!hit.caught) running.down();
      }
      if (!hit.sure && !hit.caught) {
        const far = Math.hypot(ball.x, ball.z);
        if (holder || (!hit.air && far > diamond.base)) hit.sure = true;
        else if (!hit.air && far > 1 && !diamond.fair(ball)) return foul();
      }
      if (holder && holder.team !== game.offence) tags(holder);
      const [lead] = game.runners.filter((r) => r.man === game.batter);
      if (!lead || lead.at > 0) flush();
      if (lead && lead.at > (hit.shown ?? 0) && lead.at < 4 && !hit.error && !hit.air) {
        hit.shown = lead.at;
        sport.say(HITS[lead.at], 'good', 1.3);
      }
      const still = holder && !holder.throwing && game.runners.every((r) => running.safe(r) && !busy(r.man));
      hit.still = still ? hit.still ?? now() : null;
      if (game.outs >= 3) return end(1.5);
      if (hit.still && now() - hit.still > 0.45) return end(1);
      return now() - hit.at > 22 ? end(0.6) : undefined;
    },

    /** It cleared the fence. */
    over() {
      if (game.phase !== 'live') return;
      const { hit, batter } = game;
      if (!diamond.fair(ball)) return void foul();
      game.gone = true;
      if (!hit.air) {
        sport.say('GROUND RULE DOUBLE', 'good', 1.8);
        for (const r of game.runners) {
          r.at = r.to = Math.min(4, (r.start ?? 0) + 2);
          if (r.at === 4) score(r.man);
        }
        game.runners = game.runners.filter((r) => r.at < 4);
        ghosts(2);
        game.dead(2, game.goOn);
        return;
      }
      const text = ['', 'HOME RUN!', 'TWO RUN HOMER!', 'THREE RUN HOMER!', 'GRAND SLAM!'][
        Math.min(4, game.runners.length + game.ghosts.length)];
      for (const r of game.runners) {
        sport.award(r.man, 1);
        r.man.jog = Math.min(4, r.at + 1);
      }
      for (let i = 0; i < game.ghosts.length; i++) sport.award(batter, 1);
      Object.assign(game, { runners: [], ghosts: [] });
      sport.say(text, 'hot', 3);
      sport.sound('cheer', batter.body, 1.2);
      play(batter, 'signature:homer', now());
      game.party(batter.team, DIAMOND.score);
      batter.party = '';
      game.dead(5, () => {
        for (const man of game.attack) man.jog = 0;
        game.goOn();
      });
    },
  };

  function begin(batter) {
    const { hit } = game;
    Object.assign(hit, { air: true, outs: 0, sure: false, still: null });
    game.enter('live');
    ball.bag = null;
    field.predict();
    const first = field.path.list.find((p) => p.down) ?? field.path.list.at(-1);
    hit.grounder = Math.hypot(first.x, first.z) < diamond.base * 0.85 && hit.lift < 0.5;
    hit.falls = { x: first.x, z: first.z };
    for (const r of game.runners) r.start = r.at;
    running.start(batter);
    field.chase();
  }
  function foul() {
    if (game.strikes < 2) game.strikes++;
    game.runners = game.runners.filter((r) => r.man !== game.batter);
    for (const r of game.runners) r.to = r.at;
    sport.say('FOUL BALL', '', 1);
    game.dead(1.1, game.keepGoing);
  }

  function tags(holder) {
    for (const r of [...game.runners]) {
      if (r.to === r.at && !r.back && gapTo(r.man, bases[r.at]) < 1) continue;
      const bag = bases[r.to];
      if (running.forced(r) && gapTo(holder, bag) < 1.05) out(r, 'OUT!');
      else if (gapTo(holder, r.man.body) < 1.25 && gapTo(r.man, bag) > 0.7 && now() > (r.slip ?? 0)) {
        if (!busy(holder)) play(holder, 'applyTag', now(), { rate: 1.3, face: yawOf(r.man.body.x - holder.body.x,
          r.man.body.z - holder.body.z) });
        if (rng.next() < (doing(r.man, 'headFirstSlide', 'feetFirstSlide') ? 0.72 : 0.94)) out(r, 'TAGGED OUT!');
        else r.slip = now() + 0.8;
      }
    }
  }
  game.gathered = (man, fly, how) => {
    const { hit } = game;
    man.held = now();
    sport.control(man);
    if (!fly || !hit.air || hit.caught) return;
    Object.assign(hit, { air: false, caught: true, sure: true });
    const batter = running.on(game.batter);
    if (batter) out(batter, how === 'wallRob' ? 'ROBBED!' : how === 'divingCatch' ? 'WHAT A CATCH!' : 'CAUGHT');
    running.caught();
  };
  game.received = (man) => { man.held = now(); };
  game.home = (r) => {
    game.runners = game.runners.filter((o) => o !== r);
    if (!busy(r.man)) play(r.man, 'crossPlate', now());
    const batter = running.on(game.batter);
    if (game.outs === 2 && batter?.at === 0) game.pending.push(r.man);
    else score(r.man);
  };

  /** Nobody can see them, but they go as many bags as the batter did, unless somebody real is in the way. */
  function ghosts(far) {
    let front = 5;
    const next = [];
    for (const bag of game.ghosts.sort((a, b) => b - a)) {
      const ahead = game.runners.filter((r) => (r.start ?? 0) > bag).map((r) => r.at);
      const behind = game.runners.filter((r) => (r.start ?? 0) < bag).map((r) => r.at);
      let to = Math.min(bag + far, ...ahead.map((n) => n - 1), front - 1);
      to = Math.max(to, bag, ...behind.map((n) => n + 1));
      if (to > 3) score(game.batter);
      else {
        next.push(to);
        front = to;
      }
    }
    game.ghosts = next;
  }
  function end(wait) {
    const { hit } = game, batter = running.on(game.batter);
    if (game.outs < 3) {
      flush();
      ghosts(batter?.at ?? 0);
    }
    for (const r of game.runners) {
      if (r.to > r.at && gapTo(r.man, bases[r.to]) < 2) r.at = r.to;
      r.to = r.at;
    }
    game.runners = game.runners.filter((r) => r.at > 0 && r.at < 4);
    if (hit.outs > 1) game.party(1 - game.offence);
    game.dead(wait, game.goOn);
  }
  return plays;
}
