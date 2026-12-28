// A ball game in progress: six athletes, whoever is playing them, and the rules of one sport.
import { finishMode } from '../../core/bout.js';
import { award } from '../../modes/state.js';
import { createBaseball } from './baseball/game.js';
import { createBasketball } from './basketball/game.js';
import { createFootball } from './football/game.js';
import { createPad, readPad } from './buttons.js';
import { createFrame } from './frame.js';
import { createMan, separate, stop, tickMan } from './men.js';

const GAMES = { basketball: createBasketball, football: createFootball,
  baseball: createBaseball };
export const SKILL = [0.62, 0.82, 1]; // how much of their best the other team plays with, by difficulty

export function startSport(world, kind) {
  const { venue } = world.place, frame = createFrame(world, venue);
  for (const f of world.fighters) frame.enter(f);
  const men = world.fighters.map((f, i) => createMan(f, i, kind));
  const pads = [createPad(), createPad()], { mode } = world.bout;
  const sport = {
    kind, men, venue, frame, field: venue.field, controlled: [men[0], null], second: false, note: null, cheer: 0,
    get skill() { return SKILL[world.bout.level] ?? 1; },
    /** A line for the scoreboard, and for whoever is listening. */
    say(text, tone = '', time = 1.8) { sport.note = { text, tone, until: world.time + time }; },
    /** Something to hear: 'bounce', 'rim', 'swish', 'whistle', 'crack', 'thump', 'cheer'. */
    sound(name, at, loud = 1) {
      world.events.emit('sport', { name, loud, ...frame.out({ x: at.x, y: at.y || 1, z: at.z }) });
    },
    score: (team) => mode.scores[team] ?? 0,
    award(man, points) {
      award(world, man.f, points, true);
      sport.cheer = 1;
      sport.sound('cheer', man.body, points > 1 ? 1 : 0.7);
    },
    finish(team, reason) {
      sport.won = team;
      const points = (m) => mode.stats.get(m.f).score;
      const [best] = men.filter((m) => m.team === team).sort((a, b) => points(b) - points(a));
      const [ours, theirs] = [0, 1].map(sport.score);
      finishMode(world, best.f, `${reason ?? (team ? 'Beaten' : 'You win')} ${ours} – ${theirs}`);
    },
    /** The pad playing `man`, or null when the game plays him. */
    padOf: (man) => (sport.controlled[man.team] === man ? pads[man.team] : null),
    human: (team) => team === 0 || sport.second,
    control(man) { if (sport.human(man.team)) sport.controlled[man.team] = man; },
    /** Turns the field round under everybody, for a game where the sides attack opposite ends. */
    flip(ball) {
      frame.turnRound();
      for (const p of [ball, ...men.flatMap(({ body, f }) => [body, f.prev])]) {
        for (const key of ['x', 'z', 'vx', 'vz', 'px', 'pz']) if (p[key] !== undefined) p[key] = -p[key];
      }
      for (const man of men) {
        man.face += Math.PI;
        man.f.yaw += Math.PI;
        man.f.prev.yaw += Math.PI;
      }
    },
    tick(commands, held, dt) {
      const { time: now } = world;
      readPad(pads[0], commands[0], now);
      if (sport.second && commands[1]) readPad(pads[1], commands[1], now);
      if (sport.second && !sport.controlled[1]) sport.controlled[1] = men[1];
      sport.cheer = Math.max(0, sport.cheer - dt * 0.3);
      const { ball } = game;
      [ball.px, ball.py, ball.pz] = [ball.x, ball.y, ball.z];
      for (const { f } of men) frame.enter(f);
      game.before(dt, held);
      for (const man of men) tickMan(man, now, dt);
      separate(men);
      game.after(dt, held);
      for (const { f } of men) frame.leave(f);
    },
    leave() {
      for (const man of men) {
        stop(man);
        man.f.athlete = null;
      }
    },
  };
  const game = sport.game = GAMES[kind](world, sport);
  for (const { f } of men) frame.leave(f);
  return sport;
}
