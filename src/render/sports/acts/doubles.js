// Tennis and pickleball, two a side: the serve, the strokes from either side of the body, volleys, smashes and moods.
import { SHOW } from '../../../sports/play/feelings.js';
import { busy, doing } from '../../../sports/play/men.js';

const HAPPY = ['fistPump', 'highFive', 'lowFive', 'clapHands', 'doubleFistPump', 'pointToSky'];
const SAD = ['headShake', 'handsOnHips', 'handsOnKnees', 'throwHands', 'shrugIt', 'faceWipe'];
const KITS = {
  tennis: { kit: 'racquet', stance: 'court', ready: 'tennisReady', wait: 'bounceServe', high: 1.95,
    serve: ['tennisServe', 'kickServe', 'sliceServe'], fore: ['forehand', 'forehand', 'insideOutForehand'],
    back: ['twoHandBackhand', 'twoHandBackhand', 'backhandSlice'], foreVolley: ['forehandVolley'],
    backVolley: ['backhandVolley'], smash: 'overheadSmash', lob: 'lobShot', soft: 'dropShot',
    glad: ['acePump', 'acePump', ...HAPPY], sorry: ['racquetSulk', 'stringCheck', ...SAD], over: 'netShake' },
  pickleball: { kit: 'paddle', stance: 'kitchen', ready: 'paddleReady', wait: 'pickleServeWait', high: 1.6,
    serve: ['pickleServe'], fore: ['dink', 'thirdShotDrop'], back: ['backhandDink'],
    foreVolley: ['pickleVolley', 'resetBlock'], backVolley: ['pickleVolley', 'backhandDink'], smash: 'pickleSmash',
    lob: 'thirdShotDrop', soft: 'dink',
    glad: ['paddleTap', 'paddleTap', ...HAPPY], sorry: ['paddleSlump', ...SAD], over: 'paddleTap' },
};
const LOAD = 0.12; // seconds from the loaded swing to the ball

export function doubles(s) {
  const { m, men, rng, ball } = s, kit = KITS[m.kind];
  for (const man of men) man.athlete.racquet = kit.kit;
  let phase = '';
  const hitAt = (man, name) => man.clipFor(name).hits[0];
  const net = (man) => ({ x: man.at.x * 0.6 + ball.at.x * 0.4, y: man.team ? 12 : -12 });

  /** Is the ball on the side he holds the racquet, where his path will cross it? */
  function onStrong(man, { f }) {
    const time = f.vy ? (man.at.y - m.ball.y) / f.vy : 0, x = m.ball.x + f.vx * Math.max(0, Math.min(0.6, time));
    return (x - man.at.x) * (man.team ? -1 : 1) * (man.lefty ? -1 : 1) > -0.15;
  }

  /** Turns and takes the racquet back while the ball is still coming. */
  function prepare(man, trip) {
    const { f } = trip, near = s.gap(man, m.ball), eta = (near - 1.1) / Math.max(4, Math.hypot(f.vx, f.vy));
    if (eta > 0.62 || busy(man) || man.shot === trip.n) return;
    if (Math.sign(f.vy) !== (man.team ? 1 : -1)) return;
    const strong = onStrong(man, trip), bounced = f.kind === 'bounce', close = Math.abs(man.at.y) < m.h * 0.45;
    const name = rng.pick(strong ? bounced || !close ? kit.fore : kit.foreVolley
      : bounced || !close ? kit.back : kit.backVolley);
    s.wind(man, name, hitAt(man, name) - LOAD * 1.3, { rate: 1.5 });
    Object.assign(man, { shot: trip.n, stroke: name, strong });
  }

  function hit(man, trip) {
    const { f, before } = trip, { z } = f.from, serve = !before || phase === 'serve';
    man.gaze(net(man), s.now, 0.5);
    if (serve) {
      const name = man.serve ?? kit.serve[0];
      return s.strike(man, name, Math.min(0.3, f.time * 0.34), { rate: 1.25, free: false });
    }
    const strong = onStrong(man, { f: before.f }), lob = trip.vz > (m.kind === 'tennis' ? 7.4 : 7.2);
    const wound = doing(man, man.stroke) && man.athlete.until !== undefined;
    let name = wound && man.strong === strong ? man.stroke : rng.pick(strong ? kit.fore : kit.back);
    if (z > kit.high) name = kit.smash;
    else if (lob && strong) name = kit.lob;
    return s.strike(man, name, Math.min(LOAD + 0.03, f.time * 0.3), { rate: 1.3 });
  }

  function serving(man) {
    const a = man.athlete, eta = m.due === null ? Infinity : m.due - m.time + s.lag;
    man.serve ??= rng.pick(kit.serve);
    a.stance = 'server';
    a.place = 'L';
    man.look = net(man);
    man.slide = 9;
    const time = hitAt(man, man.serve);
    if (eta <= time) {
      if (!doing(man, man.serve)) s.play(man, man.serve, { from: time - eta, free: false });
    } else s.idle(man, kit.wait);
  }

  function act() {
    const { trip } = ball;
    if (ball.launched && trip.f.kind === 'rally') {
      const by = men.find((man) => man.cue === 'swing');
      if (by) {
        hit(by, trip);
        by.serve = null;
        for (const foe of s.foes(by)) if (!busy(foe) && foe.speed < 3 && rng.next() < 0.6) {
          s.play(foe, 'splitStep', { rate: 1.2 });
        }
      }
    }
    phase = m.phase;
    if (s.whistle) {
      s.cheer(kit, 0.85);
      if (m.final) for (const man of men) if (rng.next() < 0.5) s.mood(man, [kit.over], 1.6, 0.6);
    }
    for (const man of men) {
      const a = man.athlete;
      a.stance = s.dead ? 'courtside' : kit.stance;
      a.place = '';
      man.look = net(man);
      // They face the net and shuffle, and only turn and run for what is far away.
      man.slide = m.kind === 'tennis' ? 5.4 : 6;
      if (s.dead) continue;
      if (m.phase === 'serve' && s.holder === man) {
        serving(man);
        continue;
      }
      if (trip && man.team === m.side && (man.p === m.receiver || man.p === m.user)) prepare(man, trip);
      if (busy(man) && man.athlete.until !== undefined) {
        man.gaze(net(man), s.now, 0.2);
        // It went past, or to somebody else.
        if (!trip || man.team !== m.side || Math.sign(m.ball.y - man.at.y) === (man.team ? 1 : -1)
          && s.gap(man, m.ball) > 2.4) man.athlete.until = undefined;
      } else if (!busy(man)) s.idle(man, kit.ready);
    }
  }
  act.lists = { glad: kit.glad, sorry: kit.sorry, show: [...kit.glad, ...SHOW] };
  return act;
}
