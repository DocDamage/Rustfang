// Baseball and softball: the duel at the plate, everything the field does with a batted ball, and the bases.
import { DIAMOND, SHOW } from '../../../sports/play/feelings.js';
import { busy, doing, gesture, play } from '../../../sports/play/men.js';

const LOADED = 0.12; // seconds of the swing that are over before the ball has to be judged

export function diamond(s) {
  const { m, men, rng, ball } = s, soft = m.kind === 'softball', home = { x: 0, y: 0 };
  const throwing = soft ? 'windmillPitch' : 'signature:pitch';
  let batter = null, fielders = [], running = [];

  const lead = (man) => man.clipFor(throwing).release;

  /** Feet where the swing brings the bat over the plate. A left-hander stands on the other side of it. */
  function stand(man) {
    const spot = man.sweet('signature:swing');
    man.want = { x: spot.x - man.p.x, y: spot.z - man.p.y };
  }

  function atThePlate(man) {
    const a = man.athlete, { trip } = ball;
    a.stance = 'bat';
    man.look = { x: 0, y: -18 };
    man.slide = 9;
    stand(man);
    if (man.cue === 'bunt') {
      s.strike(man, 'bunt', 0.12, { rate: 1.6, free: false });
      man.swung = true;
    } else if (man.cue === 'swing') {
      s.strike(man, 'signature:swing', 0.16, { rate: 1.9, free: false });
      man.swung = true;
    } else if (trip?.f.kind === 'pitch') {
      if (!man.swung && ball.left(s.lag) < 0.36) s.wind(man, 'signature:swing', LOADED, { free: false, rate: 0.7 });
    } else if (m.phase === 'windup') {
      man.swung = false;
      if (!busy(man)) gesture(man, soft && man.slot % 2 ? 'bucketStance' : 'signature:stance', s.now);
    }
  }

  function onTheMound(man) {
    const a = man.athlete, eta = m.due === null ? Infinity : m.due - m.time + s.lag, { trip } = ball;
    man.look = home;
    man.slide = 9;
    if (ball.launched && trip.f.kind === 'pitch') {
      return s.strike(man, throwing, Math.min(0.28, trip.f.time * 0.34), { rate: 1.4, hand: true, free: false });
    }
    if (m.phase !== 'windup') return undefined;
    a.stance = 'set';
    a.place = 'both';
    if (eta * 1.2 < lead(man)) {
      if (!doing(man, throwing)) s.play(man, throwing, { from: lead(man) - eta * 1.2, rate: 1.2, free: false });
    } else if (!busy(man)) gesture(man, soft ? 'presentBall' : 'comeSet', s.now);
    return undefined;
  }

  function behindThePlate(man) {
    const { trip } = ball;
    if (m.phase !== 'windup' && m.phase !== 'pitch') return;
    man.athlete.stance = 'crouch';
    man.look = { x: 0, y: -18 };
    man.slide = 9;
    if (trip?.f.kind === 'pitch') s.receive(man, 'framePitch', ball.left(s.lag), { free: false });
    else if (!busy(man)) gesture(man, 'catcherSigns', s.now);
    if (man.cue === 'catch') s.took(man, 'framePitch', { free: false });
  }

  /** Under a fly ball, or down for one on the ground. */
  function fielding(man) {
    const { trip } = ball, { target } = m, a = man.athlete;
    if (man.cue === 'catch') {
      const fly = trip === null && /fly out/i.test(m.note);
      if (!doing(man, 'flyCatch', 'wallRob', 'divingCatch', 'groundBall', 'backhand')) {
        s.took(man, fly ? 'flyCatch' : 'groundBall', { rate: 1.2 });
      }
      man.taking = 0;
    }
    if (man.p !== m.chaser || !target || s.dead) return;
    if (trip?.f.kind === 'hit') {
      const eta = ball.left(s.lag), short = s.gap(man, target) - 7.6 * eta;
      if (eta < 1) man.gaze(ball.at, s.now, 0.15);
      if (target.high <= 2 || short > 3.4) return;
      const name = short > 1.5 ? 'divingCatch' : target.distance > m.h - 4 ? 'wallRob'
        : rng.next() < 0.15 ? 'basketCatch'
        : 'flyCatch';
      if (eta < 0.85) s.receive(man, name, eta, { free: name !== 'divingCatch', reach: true });
    } else if (!trip && !m.owner && s.gap(man, m.ball) < 2.3 + man.speed * 0.14 && !busy(man)) {
      s.play(man, man.seen(m.ball).left < -0.8 ? 'backhand' : 'groundBall', { from: 0.12, rate: 1.3 });
      man.reach(m.ball, s.now, 0.22, 0.4);
    }
    if (m.owner === man.p) a.place = 'R';
  }

  function threw(man, { f }) {
    const far = s.gap(man, f), to = { x: f.x, y: f.y };
    man.gaze(to, s.now, 0.6);
    const name = man.slot === 1 ? 'catcherThrow' : far < 9 ? 'gloveFlip' : far < 20 ? 'sidearmThrow'
      : man.speed > 3 || far > 38 ? 'crowHop' : 'longThrow';
    s.strike(man, name, Math.min(0.22, f.time * 0.34), { rate: 1.6, hand: true });
  }

  function atTheBag({ f }) {
    const man = s.man(f.to), eta = ball.left(s.lag), { runner, bag } = f;
    man.gaze(ball.at, s.now, 0.2);
    s.receive(man, 'softballStretch', eta, { rate: 1.1, reach: true });
    // Whoever is about to be out, or not, goes in feet or hands first.
    const who = s.man(runner.p), rest = (bag - runner.progress) / (soft ? 0.4 : 0.325);
    if (bag >= 2 && rest > 0 && rest < 0.55 && !who.slid) {
      who.slid = true;
      s.play(who, rng.next() < 0.7 ? 'feetFirstSlide' : 'headFirstSlide', { rate: 1.2, free: false });
    }
  }

  function whistle() {
    const { note } = m;
    if (m.won === null) return;
    s.cheer(DIAMOND, 0.6);
    const pitcher = fielders[0];
    if (/^strikeout/i.test(note)) {
      s.mood(pitcher, DIAMOND.punch, 0.3, 0.1);
      if (batter) s.mood(batter, DIAMOND.whiff, 0.35, 0.1);
    } else if (/^home run/i.test(note) && batter) {
      s.mood(batter, ['signature:homer'], 0.1, 0.1);
      s.mood(pitcher, DIAMOND.sorry);
    } else if (/^walk/i.test(note) && batter) s.mood(batter, ['longWalk', 'flex', 'clapHands'], 0.2, 0.1);
    else if (/^out/i.test(note) && ball.landed?.f.runner) {
      s.mood(s.man(ball.landed.f.runner.p), DIAMOND.out, 0.3, 0.1);
    }
  }

  function start() {
    batter = s.man(m.batter);
    fielders = men.slice((1 - m.side) * 9, (1 - m.side) * 9 + 9);
    running = men.slice(m.side * 9, m.side * 9 + 9);
    for (const man of men) {
      Object.assign(man.athlete, { mitt: man.team !== m.side, bat: false, place: '', stance: 'stand' });
      Object.assign(man, { swung: false, slid: false, dropAt: Infinity });
    }
  }

  function act() {
    const { trip } = ball, duel = m.phase === 'windup' || m.phase === 'pitch';
    if (s.man(m.batter) !== batter || s.restart) start();
    if (ball.launched && trip.f.kind === 'hit') batter.dropAt = s.now + 0.5;
    batter.athlete.bat = duel || s.now < batter.dropAt;
    if (ball.launched && trip.f.kind === 'throw') threw(s.man(m.chaser), trip);
    else if (trip?.f.kind === 'throw') atTheBag(trip);
    if (s.whistle) {
      whistle();
      if (duel && !batter.swung) play(batter, 'takePitch', s.now, { from: 0.25 });
    }
    for (const man of fielders) {
      const a = man.athlete;
      a.stance = s.dead ? 'stand' : 'field';
      a.place = s.holder === man ? man === fielders[0] || busy(man) ? 'R' : 'L' : '';
      if (man === fielders[0]) onTheMound(man);
      else if (man === fielders[1]) behindThePlate(man);
      else if (m.phase === 'windup') {
        man.look = home;
        s.fidget(man, DIAMOND.field, 0.22);
      } else if (m.phase === 'pitch') {
        man.look = home;
        s.idle(man, 'fieldReady');
      }
      if (m.phase !== 'windup' && m.phase !== 'pitch') fielding(man);
    }
    for (const man of running) {
      if (!man.p.visible) continue;
      // A late swing cue must never pull a runner back to the plate after a hit.
      const swing = (man.cue === 'swing' || man.cue === 'bunt') && Math.hypot(man.p.x, man.p.y) < 2;
      if (man === batter && (duel || swing)) atThePlate(man);
      else if (duel) {
        man.athlete.stance = 'ready';
        man.look = home;
        s.idle(man, 'leadOff');
      } else if (!s.dead) man.athlete.stance = 'stand';
    }
  }
  act.lists = { glad: DIAMOND.glad, sorry: DIAMOND.sorry, show: [...DIAMOND.score, ...SHOW] };
  return act;
}
