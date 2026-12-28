// Eleven a side: carrying the ball, passes, shots, tackles, the goalkeepers and penalties.
import { travelOf } from '../../../sports/animate.js';
import { SHOW } from '../../../sports/play/feelings.js';
import { busy, doing } from '../../../sports/play/men.js';

const GLAD = ['doubleFistPump', 'fistPump', 'highFive', 'raiseRoof', 'jumpSpin', 'fistsHigh', 'cupEar', 'clapHands',
  'chestBump', 'pointToSky'];
const SCORER = ['goalKneeSlide', 'airplane', 'cornerDance'];
const SORRY = ['handsOnHead', 'handsOnHips', 'headShake', 'handsOnKnees', 'dejected', 'kickGround', 'throwHands',
  'faceWipe', 'headInHands'];
const WAIT = ['bounceOnToes', 'jumpInPlace', 'shakeOut', 'clapHands', 'callForBall', 'pointForBall'];
const KEEP = ['clapHands', 'pointForBall', 'talkCoach', 'bounceOnToes', 'wipeHands'];

export function pitch(s) {
  const { m, men, rng, ball } = s;
  for (const man of men) man.keeper = man.slot === 10;
  const goal = (team) => ({ x: 0, y: (team ? 1 : -1) * m.h });
  let shooter = null;

  function kick(man, { f }) {
    const far = Math.hypot(f.x - man.at.x, f.y - man.at.y), { time } = f, to = { x: f.x, y: f.y };
    man.gaze(to, s.now, 0.6);
    if (f.kind === 'penalty') {
      shooter = man;
      const lead = s.strike(man, 'penaltyKick', 0.3, { rate: 1.2, free: false, early: 0.3 }), { x, y } = behind(man, 0);
      man.glide = { x: man.p.x + x, y: man.p.y + y, by: s.now + lead };
      return lead;
    }
    if (man.keeper) return s.strike(man, 'punt', Math.min(0.3, time * 0.4), { rate: 1.5, hand: true });
    if (f.kind === 'shot') {
      shooter = man;
      return s.strike(man, 'instepDrive', Math.min(0.2, time * 0.3), { rate: 1.4, early: 0.6 });
    }
    const name = far > 20 ? 'instepDrive' : far > 13 && rng.next() < 0.4 ? 'chipBall' : 'insidePass';
    return s.strike(man, name, Math.min(0.16, time * 0.36), { rate: 1.4, early: 0.6 });
  }

  /** The keeper on the end of it goes for the ball in time to meet it, the right way or not. */
  function save({ f }) {
    const man = s.man(m.teams[1 - m.side][10]), eta = ball.left(s.lag), wide = f.x - man.at.x;
    const dive = man.p.dive ?? 0, way = f.kind === 'penalty' && !m.side ? dive : wide;
    man.look = ball.at;
    man.slide = 6;
    man.gaze(ball.at, s.now, 0.3);
    if (Math.abs(way) < 0.9) {
      if (s.receive(man, 'keeperCatch', eta, { rate: 1.2 })) man.saved = true;
    } else if (!busy(man) && eta < 0.42) {
      // Everybody has one better side, and a dive goes to either.
      const left = way * (man.team ? 1 : -1) > 0;
      man.athlete.lefty = !left;
      s.play(man, 'keeperDive', { free: false, rate: 1.15, from: Math.max(0, 0.52 - eta * 1.15) });
    }
  }

  function tackled(man, from) {
    if (man.speed > 5.5) s.play(man, 'slideTackle', { from: 0.36, rate: 1.7, free: false });
    else s.play(man, 'insidePass', { from: 0.3, rate: 1.4 });
    if (from && rng.next() < 0.5 && from.speed > 3) s.play(from, 'tripped', { from: 0.2, rate: 1.3, free: false });
  }

  function keeping(man) {
    const a = man.athlete, mine = s.holder === man;
    a.stance = mine ? 'stand' : 'guard';
    a.place = mine ? 'both' : '';
    man.slide = 4.5;
    if (!busy(man)) a.lefty = man.lefty;
    if (mine) man.look = { x: 0, y: goal(man.team).y };
    else if (Math.abs(ball.at.y - man.at.y) < 32) s.idle(man, 'keeperReady');
    else s.fidget(man, KEEP, 0.25);
  }

  function act() {
    const { trip } = ball, { holder } = s, penalty = m.phase === 'penalty';
    if (ball.launched) {
      const by = men.find((man) => man.cue === 'kick');
      if (by) kick(by, trip);
    }
    if (trip && /shot|penalty/.test(trip.f.kind)) save(trip);
    if (s.whistle) {
      s.cheer({ glad: GLAD, sorry: SORRY }, 0.75);
      if (/^goal!/i.test(m.note) && shooter?.team === m.won) s.mood(shooter, SCORER, 0.1, 0.1);
    }
    for (const man of men) {
      const a = man.athlete, mine = man === holder;
      a.place = '';
      if (man.keeper) keeping(man);
      else {
        a.stance = penalty && !mine ? 'hips' : 'stand';
        man.slide = mine ? 0.8 : 2.4;
        if (mine) man.look = goal(man.team);
      }
      if (s.dead) continue;
      if (man.cue === 'reach') s.play(man, 'slideTackle', { rate: 1.45, free: false });
      else if (mine && s.gained === man && s.lost && s.lost.team !== man.team) tackled(man, s.lost);
      else if (mine && man.cue === 'catch' && man.keeper && !man.saved) s.took(man, 'keeperCatch');
      if (mine && penalty) runUp(man);
      else if (mine && !man.keeper) skills(man);
      else if (!man.keeper) s.fidget(man, WAIT, 0.14);
      if (!trip) man.saved = false;
    }
  }

  /** Where his feet belong so that the boot meets the ball after `far` more metres. */
  function behind(man, far) {
    const spot = man.sweet('penaltyKick'), way = man.team ? -1 : 1;
    return { x: spot.x * way, y: (spot.z + far) * way };
  }

  function runUp(man) {
    const eta = m.due === null ? Infinity : m.due - m.time + s.lag, clip = man.clipFor('penaltyKick');
    const kicking = doing(man, 'penaltyKick'), far = travelOf(clip, 1.08).ahead;
    man.look = goal(man.team);
    man.want = behind(man, m.due === null ? 1 : far - (kicking ? travelOf(clip, man.clock).ahead : 0));
    if (eta < 1.08) {
      if (!kicking) s.play(man, 'penaltyKick', { from: 1.08 - eta, free: false });
    } else s.idle(man, 'penaltyWait');
  }

  function skills(man) {
    if (busy(man) || s.now < man.trickAt || man.speed > 3.2) return;
    const foe = s.near(s.foes(man), man.at);
    if (s.gap(foe, man.at) > 3.4) return;
    s.play(man, 'stepover', { rate: 1.2 });
    man.trickAt = s.now + 2 + rng.next() * 3;
  }
  act.lists = { glad: GLAD, sorry: SORRY, show: [...SCORER, ...SHOW] };
  return act;
}
