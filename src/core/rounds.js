// What is being played: a match or practice, how hard, and where. Starts both, and knows when a choice needs a restart.
import { LEVELS } from '../config/bout.js';
import { recall, remember } from './storage.js';

const KEY = 'rustfang.round.v1';
const READY_BUDGET = 28; // milliseconds a frame spent finishing the other machines while the player waits

export function createRounds(match, arenas) {
  const saved = recall(KEY) ?? {};
  const rounds = {
    mode: saved.mode === 'practice' ? 'practice' : 'fight',
    level: Number.isInteger(saved.level) && LEVELS[saved.level] ? saved.level : 1,
    arena: arenas.current,
    fighter: match.player.def.id,
    /** Set while a match is waiting for the other machines to be put together. */
    waiting: false,
    get levelName() { return LEVELS[rounds.level]; },
    /** How many of the machines are ready, from 0 to 1. */
    get ready() { return match.cast.ready; },
    /** True when something chosen in the menu only takes effect in a new match. */
    get stale() {
      const { bout } = match.world;
      return Boolean(bout) && (bout.level !== rounds.level || rounds.arena !== arenas.current
        || (match.world.show && match.world.show.mode !== arenas.rules)
        || rounds.fighter !== match.player.def.id);
    },
    /** Steps through the three difficulties and practice, for the title. */
    nextMode(direction) {
      const at = rounds.mode === 'practice' ? LEVELS.length : rounds.level;
      const next = (at + direction + LEVELS.length + 1) % (LEVELS.length + 1);
      rounds.mode = next === LEVELS.length ? 'practice' : 'fight';
      if (next < LEVELS.length) rounds.level = next;
      keep();
    },
    nextLevel(direction) {
      rounds.level = (rounds.level + direction + LEVELS.length) % LEVELS.length;
      keep();
    },
    /** Builds machines while nothing else is going on. Returns true once every one of them is ready. */
    prepare(budget = 3) {
      if (match.cast.ready < 1) match.cast.prepare(rounds.waiting ? READY_BUDGET : budget);
      return match.cast.ready >= 1;
    },
    /** Starts a new match with everything as chosen. */
    async fight() {
      rounds.mode = 'fight';
      keep();
      await match.choose(rounds.fighter);
      arenas.current = rounds.arena;
      await match.fight(arenas.plan(rounds.arena), rounds.level);
    },
    /** Leaves the match and goes back to the dummies. */
    async practise() {
      rounds.mode = 'practice';
      keep();
      await match.choose(rounds.fighter);
      arenas.go(rounds.arena);
    },
  };

  function keep() {
    remember(KEY, { mode: rounds.mode, level: rounds.level });
  }
  return rounds;
}
