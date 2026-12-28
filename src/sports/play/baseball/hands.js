// A person's buttons at the plate, on the mound, on the bases and in the field.
import { clamp, yawOf } from '../../../core/maths.js';
import { gapTo, busy, lookAt, runTo, steer } from '../men.js';
import { PITCHES, ZONE } from './pitching.js';

/** What whoever is batting wants of the runners: 1 to go, -1 to stay and 0 to use their own heads. */
export function ordersOf(sport, game) {
  const pad = sport.padOf(game.batter);
  if (!pad || !sport.human(game.offence)) return 0;
  return pad.held.leap ? 1 : pad.held.guard ? -1 : 0;
}

export function byHand(world, sport, game, man, pad) {
  const { phase, duel } = game;
  if (man === game.pitcher && phase === 'ready') return onTheMound(game, pad);
  if (man === game.pitcher && phase === 'pitch') {
    if (game.meter && (pad.up.act || (!pad.held.act && man.clock > 0.45))) duel.timing(man);
    return undefined;
  }
  if (man === game.batter && phase === 'pitch') {
    if (pad.down.act) duel.swing(man, { x: pad.x, y: -pad.z });
    else if (pad.down.assist) duel.bunt(man);
    return undefined;
  }
  if (phase === 'live' && man.team !== game.offence) return inTheField(sport, game, man, pad);
  return undefined;
}

function onTheMound(game, pad) {
  const { aim } = game;
  // The stick is a hand on the target: let go of it and the target drifts back to the middle.
  aim.x += (clamp(pad.x, -1, 1) * ZONE.half * 1.7 - aim.x) * 0.16;
  aim.y += (ZONE.mid - clamp(pad.z, -1, 1) * 0.62 - aim.y) * 0.16;
  if (pad.down.flair) game.kind = (game.kind + 1) % PITCHES.length;
  if (pad.down.act) game.throwPitch(PITCHES[game.kind], aim);
}

/** The bag the stick points at as the field is seen from behind the plate; nothing means the best play there is. */
function bagFor(game, man, pad) {
  if (pad.push < 0.35) {
    const out = game.field.outAt(man), [lead] = [...game.runners].sort((a, b) => b.at - a.at);
    return out?.bag ?? (lead ? Math.min(4, lead.at + 1) % 4 : 1);
  }
  if (Math.abs(pad.x) > Math.abs(pad.z)) return pad.x > 0 ? 1 : 3;
  return pad.z < 0 ? 2 : 0;
}

function inTheField(sport, game, man, pad) {
  const { ball, field, chaser } = game, mine = ball.holder === man;
  man.athlete.stance = 'field';
  if (busy(man)) return;
  const pace = man.top * (pad.run ? 1.14 : 1);
  if (mine) {
    if (pad.down.act) return field.throwTo(man, bagFor(game, man, pad));
    if (pad.down.assist) return field.throwTo(man, 0);
  }
  if (pad.push > 0.2) {
    steer(man, pad.x, pad.z, pace * pad.push);
    man.face = yawOf(pad.x, pad.z);
  } else if (man === chaser && !ball.holder && !ball.to) {
    // Left alone he gets there by himself.
    if (runTo(man, field.meet(man), man.top * 1.02) > 0.8) man.face = yawOf(man.wishX, man.wishZ);
    else lookAt(man, ball);
  } else if (ball.to === man || (!mine && !ball.holder)) {
    const bag = Object.keys(game.covers).find((key) => game.covers[key] === man);
    if (bag !== undefined) runTo(man, game.diamond.bases[bag], pace);
    lookAt(man, ball);
  } else {
    steer(man, 0, 0, 0);
    lookAt(man, ball);
  }
  if (!mine) field.reach(man, pad.held.leap);
  if (pad.down.flair && !mine) {
    const [next] = game.defence.filter((m) => m !== man && !m.down).sort((a, b) => gapTo(a, ball) - gapTo(b, ball));
    if (next) {
      sport.control(next);
      game.chaser = next;
    }
  }
}

export function promptsFor(sport, game, man) {
  const { phase, ball } = game;
  if (man.team === game.offence) {
    if (phase === 'live') return [['leap', 'Send the runners (hold)'], ['guard', 'Hold them (hold)']];
    return [['act', 'Swing'], ['move', 'Pull, push, lift or chop it'], ['assist', 'Bunt']];
  }
  if (phase === 'live') {
    if (ball.holder === man) return [['act', 'Throw to a base'], ['move', 'Which base'], ['assist', 'Throw home']];
    return [['move', 'Run'], ['run', 'Sprint'], ['leap', 'Dive for it (hold)'], ['flair', 'Switch player']];
  }
  return [['move', 'Aim'], ['act', 'Pitch: hold, let go at the mark'], ['flair', PITCHES[game.kind].name]];
}
