// A person's buttons on the football field.
import { yawOf } from '../../../core/maths.js';
import { heldFor } from '../buttons.js';
import { aheadOf, busy, doing, gapTo, gesture, lookAt, play, runTo, speedOf, steer } from '../men.js';

const LONG = 0.26; // seconds a throw is held before it is floated
const first = (man) => man.name.replace(/^(The|Dr|Mr|Mrs|Miss|Sister|Father|Judge) /, '').split(' ')[0];

const passing = (game, man) => game.phase === 'live' && man === game.attack[0] && !game.gone && !game.play.run;

export function byHand(world, sport, game, man, pad) {
  const { ball, contact, aim } = game, now = world.time, a = man.athlete, mine = ball.holder === man;
  a.stance = mine && passing(game, man) ? 'hips' : mine || man.team === game.offence ? 'stand' : 'guard';
  if (busy(man)) return;
  steer(man, pad.x, pad.z, man.top * (pad.run ? 1 : 0.78) * pad.push);
  if (pad.push > 0.15) man.face = yawOf(pad.x, pad.z);
  if (mine && passing(game, man)) return quarterback(game, man, pad, now);
  if (mine) {
    a.stance = 'stand';
    const way = aheadOf(man, { x: man.body.x + pad.x, z: man.body.z + pad.z });
    if (pad.down.flair) contact.evade(man, way.ahead, way.left);
    else if (pad.down.leap) contact.hurdle(man);
    else if (pad.down.act) contact.stiffArm(man);
    else if (pad.down.assist) contact.truck(man);
    else if (pad.down.guard) contact.dive(man);
    else if (pad.down.show && speedOf(man) > 3) play(man, 'highStep', now, { free: true });
    return;
  }
  if (man.team === game.offence) {
    // Left alone, whoever the throw is for goes to where it comes down.
    if (aim?.to === man && pad.push < 0.3) {
      if (runTo(man, aim) > 0.5) man.face = yawOf(man.wishX, man.wishZ);
      else lookAt(man, ball);
    } else if (!aim && pad.push < 0.15 && man.route?.length && !game.gone) game.follow(man);
    if (game.gone && ball.holder && pad.down.act) {
      const [foe] = [...game.cover].sort((p, q) => gapTo(man, p.body) - gapTo(man, q.body));
      if (gapTo(man, foe.body) < 2) contact.block(man, foe);
    }
    if (pad.down.show) gesture(man, 'callForBall', now);
    return;
  }
  if (pad.held.guard || pad.push < 0.15) lookAt(man, ball);
  if (pad.held.guard) steer(man, pad.x, pad.z, man.top * 0.7 * pad.push);
  if (pad.down.flair) return switchMan(sport, game, man);
  const near = ball.holder ? gapTo(man, ball.holder.body) : 9;
  if (ball.holder && (pad.down.act || pad.down.guard)) contact.tackle(man, pad.run);
  else if (pad.down.assist && near < 2) contact.strip(man);
  else if (aim && (pad.down.leap || pad.down.assist) && Math.hypot(aim.x - man.body.x, aim.z - man.body.z) > 2.2) {
    play(man, 'swatPass', now);
  } else if (!aim && pad.down.leap && near > 1.5 && near < 4) play(man, 'swatPass', now);
  else if (pad.down.extra && near > 2) {
    const rival = game.attack[man.slot];
    if (gapTo(man, rival.body) < 1.6 && !doing(rival, 'swimRelease')) {
      play(man, 'jamReceiver', now);
      rival.slowUntil = now + 0.6;
    }
  }
  return undefined;
}

/** A tap throws on a line and holding on floats it. Each receiver has a button of his own. */
function quarterback(game, man, pad, now) {
  const { pass, contact, attack } = game;
  if (pad.push < 0.15) man.face = Math.PI;
  else if (!pad.run) man.face = Math.PI + Math.max(-0.7, Math.min(0.7, -pad.x * 0.7));
  if (now - game.snapped < 0.45) return;
  for (const [name, to] of [['act', attack[1]], ['assist', attack[2]]]) {
    const ready = (pad.since[name] ?? 0) > game.snapped + 0.05;
    if (ready && (pad.up[name] || heldFor(pad, name, now) > LONG)) {
      const lob = heldFor(pad, name, now) > LONG;
      pad.since[name] = 0;
      return pass.throwTo(man, to, lob);
    }
  }
  if (pad.down.flair) play(man, 'passFake', now);
  else if (pad.down.extra) pass.throwAway(man);
  else if (pad.down.guard) contact.dive(man);
  return undefined;
}

export function switchMan(sport, game, man) {
  const mark = game.aim ?? game.ball.holder?.body ?? game.ball;
  const [next] = sport.men.filter((m) => m.team === man.team && m !== man && !m.down)
    .sort((p, q) => gapTo(p, mark) - gapTo(q, mark));
  if (next) sport.control(next);
}

export function promptsFor(sport, game, man) {
  const own = man.team === game.offence, { attack, ball, play: call } = game;
  game.tags = [];
  if (game.phase === 'line' || game.phase === 'set' || game.phase === 'kick') {
    if (!own) return [['flair', 'Switch player']];
    const kick = [['act', 'Kick: hold, let go at the mark']];
    if (call.kick) return game.after6 ? kick : [...kick, ['flair', 'Another play']];
    return [['act', `Snap: ${call.name}`], ['flair', 'Another play']];
  }
  if (ball.holder === man && passing(game, man)) {
    game.tags = [[attack[1], 'act'], [attack[2], 'assist']];
    return [['act', `Throw to ${first(attack[1])} (hold: lob)`], ['assist', `Throw to ${first(attack[2])}`],
      ['flair', 'Pump fake'], ['run', 'Sprint'], ['extra', 'Throw it away'], ['guard', 'Slide']];
  }
  if (ball.holder === man) {
    return [['run', 'Sprint'], ['flair', 'Juke or spin'], ['leap', 'Hurdle'], ['act', 'Stiff arm'],
      ['assist', 'Run them over'], ['guard', 'Dive']];
  }
  if (own) {
    return [['move', game.aim?.to === man ? 'Go and get it' : 'Run'], ['leap', 'Go up for it (hold)'],
      ['act', 'Block']];
  }
  return [['run', 'Sprint'], ['act', 'Tackle'], ['assist', 'Strip or swat'], ['leap', 'Go for the pick (hold)'],
    ['flair', 'Switch player'], ['guard', 'Backpedal'], ['extra', 'Jam']];
}
