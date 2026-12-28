// Football, eleven a side: the line and the snap, blocks, throws, catches, runs, tackles, kicks and the dances after.
import { TURF } from '../../../sports/play/feelings.js';
import { busy, doing } from '../../../sports/play/men.js';

const DOWN = ['tackledBack', 'flippedOver'], TRIPPED = ['tackledFront'];
const EVADE = ['signature:juke', 'spinTackle', 'stiffArm', 'hurdle', 'truckStick', 'deadLeg'];
const PASSING = 1; // stand-in for "the quarterback still has it"

export function gridiron(s) {
  const { m, men, rng, ball } = s;
  const side = (team, n) => men[team * 11 + n];
  const ahead = (man) => ({ x: man.at.x, y: man.at.y + (man.team ? 9 : -9) });
  const lineman = (man) => (man.team === m.side ? man.slot >= 1 && man.slot <= 5 : man.slot >= 1 && man.slot <= 4);
  let snapped = 0, stage = 0, phase = '';

  function throwIt(man, { f }) {
    const to = s.man(f.to), far = Math.hypot(f.x - man.at.x, f.y - man.at.y);
    man.gaze({ x: f.x, y: f.y }, s.now, 0.6);
    const foe = s.near(s.foes(man), man.at), rushed = s.gap(foe, man.at) < 2;
    const name = far < 6 ? 'shovelPass' : man.speed > 4.5 ? 'throwOnRun' : rushed || far < 14 ? 'quickSlant'
      : 'signature:pass';
    s.strike(man, name, Math.min(0.24, f.time * 0.36), { rate: 1.35, hand: true });
    if (rushed) s.play(foe, 'swatPass', { from: 0.1 });
    to.wants = true;
  }

  function kickIt(man, { f }) {
    man.gaze({ x: f.x, y: f.y }, s.now, 1.4);
    if (f.kind === 'punt') s.strike(man, 'punt', 0.55, { rate: 1.15, hand: true, free: false });
    else s.strike(man, 'placeKick', 0.6, { rate: 1.1, free: false, early: 0.4 });
  }

  function downfield({ f }) {
    const eta = ball.left(s.lag), spot = { x: f.x, y: f.y };
    if (!f.to) return;
    const man = s.man(f.to), foe = s.near(s.foes(man), spot), tight = s.gap(foe, spot) < 1.8;
    const late = s.gap(man, spot) - 9 * eta;
    if (eta < 0.8) man.gaze(ball.at, s.now, 0.15);
    if (eta < 0.6) {
      man.how ??= late > 0.9 && late < 2.4 ? 'divingGrab' : tight ? 'highPointCatch' : rng.next() < 0.2 ? 'oneHandCatch'
        : 'catchStride';
      s.receive(man, man.how, eta, { free: man.how !== 'divingGrab', reach: true });
    }
    if (tight && eta < 0.32 && !busy(foe)) s.play(foe, 'swatPass', { from: Math.max(0, 0.32 - eta) });
  }

  /** The man with the ball and whoever brought him down, in the way they came together. */
  function tackle(man, by) {
    const { ahead: front } = man.seen(by.at), big = rng.next() < 0.22;
    by.gaze(man.at, s.now, 0.5);
    s.play(by, big ? 'bigHit' : s.gap(by, man.at) > 1.5 ? 'diveTackle' : 'wrapTackle', { from: 0.18, rate: 1.15,
      free: false });
    s.play(man, front > 0 ? rng.pick(DOWN) : rng.pick(TRIPPED), { from: 0.06, rate: 1.1, free: false });
  }

  function whistle() {
    const { note } = m, runner = s.holder;
    const sack = /sack/i.test(note), out = /incomplete/i.test(note), chains = /^first/i.test(note);
    if (/touchdown/i.test(note)) {
      s.cheer(TURF, 0.8);
      if (runner) s.mood(runner, ['signature:score', 'signature:score', ...TURF.score], 0.25, 0.1);
    } else if (chains) {
      for (const man of men) if (man.team === m.side && rng.next() < 0.3) s.mood(man, TURF.chains);
    } else if (sack || out) {
      for (const man of men) {
        if (man.team !== m.side && s.gap(man, ball.at) < 9 && rng.next() < 0.6) {
          s.mood(man, sack ? TURF.sack : TURF.denied, 0.25);
        }
      }
      if (out && ball.landed?.f.to) s.mood(s.man(ball.landed.f.to), TURF.dropped, 0.1, 0.1);
    } else if (m.won !== null && !/punt/i.test(note)) s.cheer(TURF, 0.5);
  }

  /** Everybody in place until the snap. The ball lies under the centre's hand, whoever the rules say has it. */
  function lineUp() {
    const centre = side(m.side, 3), back = side(m.side, 0);
    const kicking = m.down === 4 && m.due !== null;
    s.holder = centre;
    for (const man of men) {
      const a = man.athlete, attack = man.team === m.side;
      man.look = ahead(man);
      a.place = man === centre ? 'R' : '';
      if (man === centre) a.stance = 'three';
      else if (lineman(man)) {
        a.stance = 'three';
        s.idle(man, 'threePoint');
      } else if (man === back) {
        a.stance = 'ready';
        if (!kicking) s.fidget(man, ['callAudible', 'clapLine', 'scanDefense'], 0.35);
      } else {
        a.stance = attack ? 'stand' : 'guard';
        if (attack) s.idle(man, man.slot >= 6 && man.slot <= 9 ? 'twoPoint' : 'handsOnKnees');
        s.fidget(man, attack ? TURF.offence : TURF.defence, 0.2);
      }
    }
  }

  function snap() {
    const centre = side(m.side, 3), back = side(m.side, 0);
    [snapped, stage] = [s.now, PASSING];
    s.play(centre, 'snapBall', { from: 0.1, rate: 1.2 });
    s.play(back, 'shotgunCatch', { rate: 1.1 });
    for (const man of men) {
      man.how = null;
      if (man.team === m.side && man.slot >= 6 && man.slot <= 9 && rng.next() < 0.6) {
        s.play(man, 'swimRelease', { rate: 1.2 });
      }
    }
  }

  function carrier(man) {
    const a = man.athlete, back = man.slot === 0 && stage === PASSING;
    man.look = ahead(man);
    if (back) {
      a.stance = 'hips';
      a.place = 'both';
      man.slide = 5;
      if (s.now - snapped > 0.55) s.idle(man, 'pocketReady');
      return;
    }
    a.stance = 'stand';
    a.place = man.lefty ? 'tuckL' : 'tuckR';
    man.slide = 0.8;
    if (busy(man) || s.now < man.trickAt || s.now - man.got < 0.35) return;
    const foe = s.near(s.foes(man), man.at), { ahead: front, left } = man.seen(foe.at);
    if (s.gap(foe, man.at) > 3 || front < -0.6) return;
    s.play(man, front > 1.4 && Math.abs(left) < 0.7 && rng.next() < 0.5 ? 'hurdle' : rng.pick(EVADE), { rate: 1.1 });
    man.trickAt = s.now + 1 + rng.next() * 1.4;
  }

  function trenches(man) {
    const attack = man.team === m.side, foe = s.near(s.foes(man), man.at, lineman);
    man.look = foe && s.gap(foe, man.at) < 4 ? foe.at : ahead(man);
    man.slide = 4.6;
    man.athlete.stance = 'guard';
    if (!foe || s.gap(foe, man.at) > 1.7 || busy(man)) return;
    if (attack) s.play(man, rng.pick(['driveBlock', 'driveBlock', 'pancake']), { from: 0.15, rate: 0.9 });
    else s.play(man, rng.pick(['bullRush', 'rushSwim']), { from: 0.15, rate: 0.9 });
  }

  function live(man) {
    const a = man.athlete, attack = man.team === m.side;
    a.place = '';
    a.stance = 'stand';
    if (man === s.holder) return carrier(man);
    if (lineman(man) && s.now - snapped < 4 && stage === PASSING) return trenches(man);
    man.slide = attack ? 1 : 2.6;
    if (!attack) {
      a.stance = 'guard';
      if (man.cue === 'reach' && !busy(man)) s.play(man, 'diveTackle', { from: 0.1, free: false });
    }
    return undefined;
  }

  function act() {
    const { trip } = ball;
    if (m.phase === 'live' && phase === 'snap' && !ball.launched) snap();
    phase = m.phase;
    if (ball.launched) {
      const by = men.find((man) => /throw|kick/.test(man.cue));
      stage = 0;
      if (by) (by.cue === 'throw' ? throwIt : kickIt)(by, trip);
    } else if (trip?.f.kind === 'pass') downfield(trip);
    if (m.phase === 'snap' && !s.dead) return lineUp();
    if (s.whistle) {
      const down = men.find((man) => man.cue === 'fall'), by = men.find((man) => man.cue === 'reach');
      if (down && by) tackle(down, by);
      whistle();
    }
    if (s.gained && s.lost && !trip && !s.dead && s.gained.slot === 10) {
      stage = 0;
      s.lost.gaze(s.gained.at, s.now, 0.4);
      s.play(s.lost, 'handOff', { from: 0.3, rate: 1.2 });
      s.play(s.gained, 'takeHandoff', { from: 0.12 });
    }
    for (const man of men) {
      if (man.cue === 'catch') {
        const stolen = man.team !== m.side;
        if (stolen || !doing(man, man.how ?? '')) s.took(man, stolen ? 'interception' : 'catchStride');
      }
      if (!s.dead) live(man);
      else man.athlete.place = man === s.holder && !busy(man) ? 'tuckR' : man.athlete.place;
    }
    return undefined;
  }
  act.lists = { glad: TURF.glad, sorry: TURF.sorry, show: TURF.score };
  return act;
}
