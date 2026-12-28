// Five a side: dribbling, passing, shooting, guarding, rebounds and what everybody makes of it.
import { HOOPS, SHOW } from '../../../sports/play/feelings.js';
import { busy } from '../../../sports/play/men.js';

const TRICKS = ['signature:handle', 'betweenLegs', 'behindBack', 'hesitation', 'inAndOut', 'spinMove'];
const FINISH = ['layup', 'reverseLayup', 'euroStep'];

export function court(s) {
  const { m, men, rng, ball } = s;
  const rim = (team) => ({ x: 0, y: (team ? 1 : -1) * (m.h - 0.44) });
  const guardOf = (man) => s.near(s.foes(man), man.at);

  function pass(man, to) {
    const { ahead, left } = man.seen(to.at), far = s.gap(man, to.at), { trip } = ball, foe = guardOf(man);
    const showy = rng.next() < 0.3;
    const name = showy && ahead < 0 ? 'behindBackPass' : showy && Math.abs(left) > Math.abs(ahead) ? 'noLookPass'
      : far > 7 ? 'overheadPass' : far > 5 && rng.next() < 0.25 ? 'lobPass' : s.gap(foe, man.at) < 1.5 ? 'bouncePass'
        : 'chestPass';
    if (!/^(no|beh)/.test(name)) man.gaze(to.at, s.now, 0.45);
    s.strike(man, name, Math.min(0.17, trip.f.time * 0.42), { rate: 1.5, hand: true });
  }

  function shoot(man) {
    const goal = rim(man.team), far = s.gap(man, goal), { trip } = ball, foe = guardOf(man), { time } = trip.f;
    const close = s.gap(foe, man.at), moving = man.speed > 2.5, away = moving && man.seen(goal).ahead < 0;
    man.gaze(goal, s.now, 0.9);
    for (const other of s.foes(man)) {
      if (busy(other) || s.gap(other, man.at) > 2.5) continue;
      other.gaze(man.at, s.now, 0.8);
      s.play(other, other === foe ? 'block' : 'contest', { from: 0.1, rate: 1.15 });
    }
    // Close in, the feet end up under the basket whatever the rules had in mind.
    const under = (room, by) => {
      const x = man.at.x - goal.x, y = man.at.y - goal.y, k = room / Math.max(0.01, Math.hypot(x, y));
      man.glide = { x: goal.x + x * k, y: goal.y + y * k, by: s.now + by };
    };
    if (far < 2.6 && moving) {
      const lead = s.strike(man, 'signature:dunk', time * 0.72, { rate: 1.45, hand: true, free: false });
      return under(0.5, lead * 0.9);
    }
    if (far < 3.4) {
      const lead = s.strike(man, rng.pick(FINISH), time * 0.55, { rate: 1.3, hand: true, free: false });
      return under(0.85, lead);
    }
    const name = far < 4.6 && moving ? 'floater' : close < 1.5 && far < 5 && !moving ? 'hookShot'
      : away || (close < 1.4 && rng.next() < 0.5) ? 'fadeaway' : 'signature:shot';
    return s.strike(man, name, Math.min(0.3, time * 0.32), { rate: 1.35, hand: true });
  }

  function launched({ f }) {
    const by = men.find((man) => /throw|shoot/.test(man.cue));
    if (f.kind === 'pass' && by) pass(by, s.man(f.to));
    else if (f.kind === 'shot' && by) shoot(by);
  }

  function inTheAir({ f }) {
    const eta = ball.left(s.lag), spot = { x: f.x, y: f.y };
    if (f.kind === 'pass' && f.to) {
      const to = s.man(f.to);
      to.gaze(ball.at, s.now, 0.2);
      s.receive(to, 'catchPass', eta);
    } else if (f.kind === 'rebound') {
      for (const team of [0, 1]) {
        const man = s.near(men, spot, (one) => one.team === team);
        if (s.gap(man, spot) < 2.6) s.receive(man, 'rebound', eta, { rate: 1.1, reach: true });
      }
    } else if (f.kind === 'shot' && eta > 0.35) {
      for (const man of men) if (!busy(man) && s.gap(man, spot) < 4.5) s.idle(man, 'boxOut');
    }
  }

  function dribble(man) {
    const a = man.athlete, waited = s.now - man.got;
    a.stance = 'dribble';
    man.slide = 1.6;
    man.look = rim(man.team);
    const rate = 1.9 + man.speed * 0.07;
    if (waited < 0.26 || s.dead) {
      a.place = 'both';
      Object.assign(man, { beat: 0, hand: 'R' });
    } else {
      a.place = 'bounce' + man.hand;
      man.beat += s.dt * rate;
    }
    Object.assign(a, { beat: man.beat, beatRate: rate });
    if (s.dead || waited < 0.5 || busy(man) || s.now < man.trickAt) return;
    const foe = guardOf(man);
    if (s.gap(foe, man.at) > 2.6) return;
    const { ball: track } = s.play(man, rng.pick(TRICKS), { rate: 1.1 });
    man.hand = /L$/.test(track.at(-1)?.[1] ?? '') ? 'L' : 'R';
    man.trickAt = s.now + 1.3 + rng.next() * 2;
    if (rng.next() < 0.07 && foe.speed < 5) s.play(foe, 'ankleBreak', { rate: 1.1 });
  }

  function whistle() {
    const lists = { glad: HOOPS.glad, sorry: HOOPS.sorry };
    s.cheer(lists, 0.65);
    const [scorer] = men.filter((man) => man === shooter);
    if (m.won === null || !scorer || scorer.team !== m.won) return;
    s.mood(scorer, /three/i.test(m.note) ? HOOPS.three : dunked ? HOOPS.dunk : HOOPS.near, 0.3, 0.1);
  }

  let shooter = null, dunked = false;
  function act() {
    const { holder } = s, { trip } = ball;
    if (ball.launched) {
      if (trip.f.kind === 'shot') shooter = men.find((man) => man.cue === 'shoot') ?? null;
      launched(trip);
      if (trip.f.kind === 'shot') dunked = shooter?.athlete.move === 'signature:dunk';
    } else if (trip) inTheAir(trip);
    if (s.whistle) whistle();
    for (const man of men) {
      const a = man.athlete, attack = man.team === m.side, mine = man === holder;
      a.place = '';
      if (mine) {
        dribble(man);
        if (man.cue === 'catch') s.took(man, /rebound/i.test(m.note) ? 'rebound' : 'catchPass');
        else if (s.gained === man && s.lost && !s.dead) s.play(man, 'stealPoke', { from: 0.15, rate: 1.2 });
        continue;
      }
      if (man.cue === 'reach') s.play(man, s.gap(man, ball.at) > 1.4 ? 'stealLunge' : 'stealPoke', { rate: 1.25 });
      a.stance = attack ? 'ready' : 'guard';
      if (s.dead) continue;
      // On the ball they slide to stay in front of it. Everybody else runs.
      man.slide = attack ? 1.8 : holder && s.gap(man, holder.at) < 3.6 ? 5 : 2;
      if (attack) s.fidget(man, ['callForBall', 'clapHands'], 0.16);
      else if (man.speed < 1) s.fidget(man, HOOPS.guard, 0.2);
    }
  }
  act.lists = { glad: HOOPS.glad, sorry: HOOPS.sorry, show: SHOW };
  return act;
}
